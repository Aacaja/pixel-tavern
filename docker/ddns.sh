#!/bin/sh
set -eu

: "${CF_API_TOKEN:?CF_API_TOKEN is required}"
: "${CF_ZONE_ID:?CF_ZONE_ID is required}"
: "${CF_RECORD_NAME:?CF_RECORD_NAME is required}"

CF_TTL="${CF_TTL:-60}"
CF_DDNS_INTERVAL="${CF_DDNS_INTERVAL:-300}"
CF_RECORD_ID="${CF_RECORD_ID:-}"

log() {
    printf '[%s] [DDNS] %s\n' "$(date -u '+%Y-%m-%d %H:%M:%S UTC')" "$*"
}

is_valid_public_ipv4() {
    ip="$1"
    echo "$ip" | grep -Eq '^([0-9]{1,3}\.){3}[0-9]{1,3}$' || return 1
    case "$ip" in
        10.*|127.*|192.168.*|169.254.*|198.18.*|198.19.*|100.6[4-9].*|100.[7-9][0-9].*|100.1[01][0-9].*|100.12[0-7].*|0.*)
            return 1
            ;;
        172.1[6-9].*|172.2[0-9].*|172.3[0-1].*)
            return 1
            ;;
    esac
    return 0
}

get_public_ipv4() {
    for url in \
        "https://4.ipw.cn" \
        "https://myip.ipip.net/s" \
        "https://ip.3322.net" \
        "https://api.ipify.org"
    do
        ip=$(env -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u http_proxy -u https_proxy -u all_proxy \
            curl -4 -fsS --max-time 8 "$url" 2>/dev/null | tr -d '[:space:]' || true)
        if is_valid_public_ipv4 "$ip"; then
            printf '%s' "$ip"
            return 0
        fi
    done
    return 1
}

sync_a_record() {
    current_ip=$(get_public_ipv4 || true)
    if [ -z "$current_ip" ]; then
        log "WARN: Failed to detect public IPv4; will retry in ${CF_DDNS_INTERVAL}s."
        return 0
    fi

    if [ -n "$CF_RECORD_ID" ]; then
        resp=$(curl -fsS --max-time 15 \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json" \
            "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records/${CF_RECORD_ID}" 2>/dev/null || true)
        dns_ip=$(printf '%s' "$resp" | jq -r '.result.content // empty' 2>/dev/null || true)
        dns_proxied=$(printf '%s' "$resp" | jq -r '.result.proxied | tostring' 2>/dev/null || true)
    else
        resp=$(curl -fsS --max-time 15 \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json" \
            "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records?type=A&name=${CF_RECORD_NAME}" 2>/dev/null || true)
        CF_RECORD_ID=$(printf '%s' "$resp" | jq -r '.result[0].id // empty' 2>/dev/null || true)
        dns_ip=$(printf '%s' "$resp" | jq -r '.result[0].content // empty' 2>/dev/null || true)
        dns_proxied=$(printf '%s' "$resp" | jq -r '.result[0].proxied | tostring' 2>/dev/null || true)
    fi

    if [ "$current_ip" = "$dns_ip" ] && [ "$dns_proxied" = "false" ]; then
        log "OK: ${CF_RECORD_NAME} (A) -> ${current_ip} (DNS only)."
        return 0
    fi

    payload=$(jq -n \
        --arg name "$CF_RECORD_NAME" \
        --arg ip "$current_ip" \
        --argjson ttl "$CF_TTL" \
        '{type: "A", name: $name, content: $ip, ttl: $ttl, proxied: false, comment: "Pixel Tavern Server (DDNS)"}')

    if [ -n "$CF_RECORD_ID" ]; then
        update_resp=$(curl -fsS --max-time 15 -X PATCH \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json" \
            --data "$payload" \
            "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records/${CF_RECORD_ID}" 2>/dev/null || true)
    else
        update_resp=$(curl -fsS --max-time 15 -X POST \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json" \
            --data "$payload" \
            "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records" 2>/dev/null || true)
        CF_RECORD_ID=$(printf '%s' "$update_resp" | jq -r '.result.id // empty' 2>/dev/null || true)
    fi

    ok=$(printf '%s' "$update_resp" | jq -r '.success // false' 2>/dev/null || echo "false")
    if [ "$ok" = "true" ]; then
        log "UPDATED: ${CF_RECORD_NAME} (A) -> ${current_ip} (was: ${dns_ip:-none}, proxied=false, ttl=${CF_TTL})"
    else
        log "ERROR: Failed to update ${CF_RECORD_NAME}: ${update_resp}"
    fi
}

log "Starting Cloudflare DDNS for ${CF_RECORD_NAME} (A), interval: ${CF_DDNS_INTERVAL}s"
while true; do
    sync_a_record
    sleep "${CF_DDNS_INTERVAL}"
done
