use std::time::Duration;

use protocol::{ClientMsg, ServerMsg};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;
use tokio::sync::mpsc;

use crate::room::{ServerState, SharedState};

// Assemble the modular web cartridges into a single self-contained HTML page
// so both HTTP play and `/download/Queue.html` work with zero extra network requests.
static INDEX_HTML: std::sync::LazyLock<String> = std::sync::LazyLock::new(|| {
    include_str!("../../../web/index.html")
        .replace("/* DOUDIZHU_CSS */", include_str!("../../../web/doudizhu.css"))
        .replace("/* DUEL_CSS */", include_str!("../../../web/duel.css"))
        .replace("/* HALL_CSS */", include_str!("../../../web/hall.css"))
        .replace("/* FIREPOWER_CSS */", include_str!("../../../web/firepower.css"))
        .replace("/* VFX_JS */", include_str!("../../../web/vfx.js"))
        .replace("/* DOUDIZHU_JS */", include_str!("../../../web/doudizhu.js"))
        .replace("/* DUEL_ART */ null", include_str!("../../../web/duel-art.json"))
        .replace("/* DUEL_JS */", include_str!("../../../web/duel.js"))
        .replace("/* HALL_JS */", include_str!("../../../web/hall.js"))
});
const MANIFEST_JSON: &str = include_str!("../../../web/manifest.webmanifest");
const SW_JS: &str = include_str!("../../../web/sw.js");
const ICON_SVG: &str = include_str!("../../../web/icon.svg");
const HD2D_HALL_JS: &[u8] = include_bytes!("../../../web/hd2d-hall.js");
const FONT_UNIFONT16: &[u8] = include_bytes!("../../../web/unifont16.woff2");
const FONT_FUSION12: &[u8] = include_bytes!("../../../web/fusion12.woff2");

pub async fn handle_http_or_ws(mut stream: TcpStream, state: SharedState) -> Result<(), String> {
    let mut header_buf = Vec::with_capacity(2048);
    let mut tmp = [0u8; 1024];

    // Read HTTP request headers (bounded to 8 KiB)
    let header_end = loop {
        let n = tokio::time::timeout(Duration::from_secs(10), stream.read(&mut tmp))
            .await
            .map_err(|_| "http header timeout".to_string())?
            .map_err(|e| format!("http read err: {e}"))?;
        if n == 0 {
            return Ok(());
        }
        header_buf.extend_from_slice(&tmp[..n]);
        if let Some(pos) = find_header_end(&header_buf) {
            break pos;
        }
        if header_buf.len() > 8192 {
            let _ = write_http_response(&mut stream, "431 Request Header Fields Too Large", "text/plain", b"Headers too large", &[]).await;
            return Ok(());
        }
    };

    let header_str = String::from_utf8_lossy(&header_buf[..header_end]);
    let mut lines = header_str.split("\r\n");
    let req_line = lines.next().unwrap_or("");
    let mut parts = req_line.split_whitespace();
    let method = parts.next().unwrap_or("GET");
    let raw_path = parts.next().unwrap_or("/");
    let path = raw_path.split('?').next().unwrap_or("/");

    let mut host = String::new();
    let mut upgrade_ws = false;
    let mut ws_key = String::new();

    for line in lines {
        if let Some((k, v)) = line.split_once(':') {
            let k_low = k.trim().to_ascii_lowercase();
            let v_trim = v.trim();
            match k_low.as_str() {
                "host" => host = v_trim.to_string(),
                "upgrade" if v_trim.eq_ignore_ascii_case("websocket") => upgrade_ws = true,
                "sec-websocket-key" => ws_key = v_trim.to_string(),
                _ => {}
            }
        }
    }

    if upgrade_ws && !ws_key.is_empty() && (path == "/ws" || path == "/") {
        let accept = ws_accept_key(&ws_key);
        let resp = format!(
            "HTTP/1.1 101 Switching Protocols\r\n\
             Upgrade: websocket\r\n\
             Connection: Upgrade\r\n\
             Sec-WebSocket-Accept: {accept}\r\n\r\n"
        );
        stream
            .write_all(resp.as_bytes())
            .await
            .map_err(|e| format!("ws handshake write err: {e}"))?;
        let leftover = header_buf[header_end + 4..].to_vec();
        return handle_ws_session(stream, leftover, state).await;
    }

    if method == "OPTIONS" {
        let _ = write_http_response(
            &mut stream,
            "204 No Content",
            "text/plain",
            b"",
            &[("Access-Control-Allow-Origin", "*")],
        )
        .await;
        return Ok(());
    }

    let head_only = method == "HEAD";
    match path {
        "/" | "/index.html" => {
            let body = if head_only { b"".as_slice() } else { INDEX_HTML.as_bytes() };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "text/html; charset=utf-8",
                body,
                &[("Cache-Control", "no-cache")],
            )
            .await;
        }
        "/download/Queue.html" => {
            let safe_host = host.replace(['"', '\'', '<', '>', '\\', '\r', '\n'], "");
            let inject = format!("<script>window.__QUEUE_DEFAULT_HOST__=\"{safe_host}\";</script></head>");
            let mut customized = INDEX_HTML.replacen("</head>", &inject, 1);
            if !safe_host.is_empty() {
                customized = customized
                    .replace("src=\"/hd2d-hall.js\"", &format!("src=\"http://{safe_host}/hd2d-hall.js\""))
                    .replace("url('/font/unifont16.woff2')", &format!("url('http://{safe_host}/font/unifont16.woff2')"))
                    .replace("url('/font/fusion12.woff2')", &format!("url('http://{safe_host}/font/fusion12.woff2')"));
            }
            let body = if head_only { b"".as_slice() } else { customized.as_bytes() };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "text/html; charset=utf-8",
                body,
                &[
                    ("Content-Disposition", "attachment; filename=\"Queue.html\""),
                    ("Cache-Control", "no-store"),
                ],
            )
            .await;
        }
        "/manifest.webmanifest" => {
            let body = if head_only { b"".as_slice() } else { MANIFEST_JSON.as_bytes() };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "application/manifest+json; charset=utf-8",
                body,
                &[("Cache-Control", "no-cache")],
            )
            .await;
        }
        "/hd2d-hall.js" => {
            let body = if head_only { b"".as_slice() } else { HD2D_HALL_JS };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "application/javascript; charset=utf-8",
                body,
                &[
                    ("Cache-Control", "no-cache"),
                    ("Access-Control-Allow-Origin", "*"),
                ],
            )
            .await;
        }
        "/sw.js" => {
            let body = if head_only { b"".as_slice() } else { SW_JS.as_bytes() };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "application/javascript; charset=utf-8",
                body,
                &[("Cache-Control", "no-cache")],
            )
            .await;
        }
        "/icon.svg" | "/favicon.ico" => {
            let body = if head_only { b"".as_slice() } else { ICON_SVG.as_bytes() };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "image/svg+xml; charset=utf-8",
                body,
                &[("Cache-Control", "public, max-age=86400")],
            )
            .await;
        }
        "/font/unifont16.woff2" => {
            let body = if head_only { b"".as_slice() } else { FONT_UNIFONT16 };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "font/woff2",
                body,
                &[
                    ("Cache-Control", "public, max-age=31536000, immutable"),
                    ("Access-Control-Allow-Origin", "*"),
                ],
            )
            .await;
        }
        "/font/fusion12.woff2" => {
            let body = if head_only { b"".as_slice() } else { FONT_FUSION12 };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "font/woff2",
                body,
                &[
                    ("Cache-Control", "public, max-age=31536000, immutable"),
                    ("Access-Control-Allow-Origin", "*"),
                ],
            )
            .await;
        }
        "/health" => {
            let body = if head_only { b"".as_slice() } else { br#"{"ok":true,"service":"queue"}"# };
            let _ = write_http_response(
                &mut stream,
                "200 OK",
                "application/json; charset=utf-8",
                body,
                &[("Access-Control-Allow-Origin", "*")],
            )
            .await;
        }
        _ => {
            let _ = write_http_response(
                &mut stream,
                "404 Not Found",
                "text/plain; charset=utf-8",
                b"Not Found",
                &[],
            )
            .await;
        }
    }

    Ok(())
}

async fn write_http_response(
    stream: &mut TcpStream,
    status: &str,
    content_type: &str,
    body: &[u8],
    extra_headers: &[(&str, &str)],
) -> std::io::Result<()> {
    let mut head = format!(
        "HTTP/1.1 {status}\r\n\
         Content-Type: {content_type}\r\n\
         Content-Length: {}\r\n\
         Connection: close\r\n",
        body.len()
    );
    for (k, v) in extra_headers {
        head.push_str(k);
        head.push_str(": ");
        head.push_str(v);
        head.push_str("\r\n");
    }
    head.push_str("\r\n");
    stream.write_all(head.as_bytes()).await?;
    if !body.is_empty() {
        stream.write_all(body).await?;
    }
    stream.flush().await
}

fn find_header_end(buf: &[u8]) -> Option<usize> {
    buf.windows(4).position(|w| w == b"\r\n\r\n")
}

async fn handle_ws_session(
    stream: TcpStream,
    leftover: Vec<u8>,
    state: SharedState,
) -> Result<(), String> {
    let (mut reader, mut writer) = stream.into_split();
    let (tx, mut rx) = mpsc::unbounded_channel::<ServerMsg>();
    let (ctrl_tx, mut ctrl_rx) = mpsc::unbounded_channel::<(u8, Vec<u8>)>();

    let writer_task = tokio::spawn(async move {
        loop {
            tokio::select! {
                maybe_msg = rx.recv() => {
                    let Some(msg) = maybe_msg else { break; };
                    if let Ok(text) = serde_json::to_string(&msg) {
                        if tokio::time::timeout(
                            Duration::from_secs(10),
                            write_ws_frame(&mut writer, 0x1, text.as_bytes()),
                        )
                        .await
                        .map_or(true, |r| r.is_err())
                        {
                            break;
                        }
                    }
                }
                maybe_ctrl = ctrl_rx.recv() => {
                    let Some((opcode, payload)) = maybe_ctrl else { break; };
                    if tokio::time::timeout(
                        Duration::from_secs(10),
                        write_ws_frame(&mut writer, opcode, &payload),
                    )
                    .await
                    .map_or(true, |r| r.is_err())
                    {
                        break;
                    }
                    if opcode == 0x8 {
                        break;
                    }
                }
            }
        }
    });

    let conn_id = {
        let mut guard = state.lock().await;
        guard.alloc_conn_id()
    };

    let mut authed: Option<(String, String)> = None;
    let mut rbuf = leftover;
    let mut frag_buf: Vec<u8> = Vec::new();
    let mut tmp = [0u8; 2048];

    loop {
        let frame_opt = try_decode_ws_frame(&mut rbuf)?;
        let frame = match frame_opt {
            Some(f) => f,
            None => {
                let n = match tokio::time::timeout(Duration::from_secs(60), reader.read(&mut tmp)).await {
                    Ok(Ok(n)) if n > 0 => n,
                    _ => break,
                };
                rbuf.extend_from_slice(&tmp[..n]);
                if rbuf.len() > 64 * 1024 {
                    break;
                }
                continue;
            }
        };

        match frame.opcode {
            0x8 => {
                let _ = ctrl_tx.send((0x8, Vec::new()));
                break;
            }
            0x9 => {
                let _ = ctrl_tx.send((0xA, frame.payload));
            }
            0xA => {} // Pong
            0x1 | 0x0 => {
                if frame.opcode == 0x1 {
                    frag_buf.clear();
                }
                if frag_buf.len() + frame.payload.len() > 32 * 1024 {
                    break;
                }
                frag_buf.extend_from_slice(&frame.payload);
                if frame.fin {
                    let Ok(text) = std::str::from_utf8(&frag_buf) else {
                        frag_buf.clear();
                        continue;
                    };
                    if let Ok(msg) = serde_json::from_str::<ClientMsg>(text) {
                        if let ClientMsg::Hello {
                            device_id,
                            name,
                            avatar,
                            room_id,
                        } = msg
                        {
                            if !device_id.trim().is_empty() {
                                let mut guard = state.lock().await;
                                let room_key = guard.handle_hello(
                                    conn_id,
                                    device_id.clone(),
                                    name,
                                    avatar,
                                    room_id,
                                    tx.clone(),
                                );
                                authed = Some((room_key, device_id));
                            }
                        } else if let Some((room_key, device_id)) = &authed {
                            let mut guard = state.lock().await;
                            ServerState::handle_message(&state, &mut guard, room_key, device_id, msg);
                        }
                    }
                    frag_buf.clear();
                }
            }
            _ => {}
        }
    }

    if let Some((room_key, device_id)) = authed {
        let mut guard = state.lock().await;
        ServerState::handle_disconnect(&state, &mut guard, &room_key, &device_id, conn_id);
    }

    drop(tx);
    drop(ctrl_tx);
    let _ = writer_task.await;
    Ok(())
}

struct WsFrame {
    fin: bool,
    opcode: u8,
    payload: Vec<u8>,
}

fn try_decode_ws_frame(buf: &mut Vec<u8>) -> Result<Option<WsFrame>, String> {
    if buf.len() < 2 {
        return Ok(None);
    }
    let b0 = buf[0];
    let b1 = buf[1];
    let fin = (b0 & 0x80) != 0;
    let opcode = b0 & 0x0F;
    let masked = (b1 & 0x80) != 0;
    let len_code = (b1 & 0x7F) as usize;

    let mut pos = 2usize;
    let payload_len = if len_code < 126 {
        len_code
    } else if len_code == 126 {
        if buf.len() < pos + 2 {
            return Ok(None);
        }
        let v = u16::from_be_bytes([buf[pos], buf[pos + 1]]) as usize;
        pos += 2;
        v
    } else {
        if buf.len() < pos + 8 {
            return Ok(None);
        }
        let v = u64::from_be_bytes([
            buf[pos],
            buf[pos + 1],
            buf[pos + 2],
            buf[pos + 3],
            buf[pos + 4],
            buf[pos + 5],
            buf[pos + 6],
            buf[pos + 7],
        ]);
        if v > 32 * 1024 {
            return Err("ws frame too large".to_string());
        }
        pos += 8;
        v as usize
    };

    if payload_len > 32 * 1024 {
        return Err("ws payload too large".to_string());
    }

    let mask = if masked {
        if buf.len() < pos + 4 {
            return Ok(None);
        }
        let m = [buf[pos], buf[pos + 1], buf[pos + 2], buf[pos + 3]];
        pos += 4;
        Some(m)
    } else {
        None
    };

    if buf.len() < pos + payload_len {
        return Ok(None);
    }

    let mut payload = buf[pos..pos + payload_len].to_vec();
    if let Some(m) = mask {
        for (i, byte) in payload.iter_mut().enumerate() {
            *byte ^= m[i & 3];
        }
    }
    buf.drain(..pos + payload_len);
    Ok(Some(WsFrame { fin, opcode, payload }))
}

async fn write_ws_frame<W: AsyncWriteExt + Unpin>(
    writer: &mut W,
    opcode: u8,
    payload: &[u8],
) -> std::io::Result<()> {
    let mut header = Vec::with_capacity(10);
    header.push(0x80 | (opcode & 0x0F));
    let len = payload.len();
    if len < 126 {
        header.push(len as u8);
    } else if len <= 65535 {
        header.push(126);
        header.extend_from_slice(&(len as u16).to_be_bytes());
    } else {
        header.push(127);
        header.extend_from_slice(&(len as u64).to_be_bytes());
    }
    writer.write_all(&header).await?;
    if !payload.is_empty() {
        writer.write_all(payload).await?;
    }
    writer.flush().await
}

fn ws_accept_key(client_key: &str) -> String {
    let mut input = Vec::with_capacity(client_key.len() + 36);
    input.extend_from_slice(client_key.as_bytes());
    input.extend_from_slice(b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
    let digest = sha1(&input);
    base64_encode(&digest)
}

/// Minimal pure-Rust FIPS 180-4 SHA-1 (zero external crate dependencies).
fn sha1(data: &[u8]) -> [u8; 20] {
    let mut h0: u32 = 0x67452301;
    let mut h1: u32 = 0xEFCDAB89;
    let mut h2: u32 = 0x98BADCFE;
    let mut h3: u32 = 0x10325476;
    let mut h4: u32 = 0xC3D2E1F0;

    let bit_len = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    let mut w = [0u32; 80];
    for chunk in msg.chunks_exact(64) {
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                chunk[i * 4],
                chunk[i * 4 + 1],
                chunk[i * 4 + 2],
                chunk[i * 4 + 3],
            ]);
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }
        let (mut a, mut b, mut c, mut d, mut e) = (h0, h1, h2, h3, h4);
        for (i, &wi) in w.iter().enumerate() {
            let (f, k) = match i {
                0..=19 => ((b & c) | ((!b) & d), 0x5A827999u32),
                20..=39 => (b ^ c ^ d, 0x6ED9EBA1u32),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1BBCDCu32),
                _ => (b ^ c ^ d, 0xCA62C1D6u32),
            };
            let temp = a
                .rotate_left(5)
                .wrapping_add(f)
                .wrapping_add(e)
                .wrapping_add(k)
                .wrapping_add(wi);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = temp;
        }
        h0 = h0.wrapping_add(a);
        h1 = h1.wrapping_add(b);
        h2 = h2.wrapping_add(c);
        h3 = h3.wrapping_add(d);
        h4 = h4.wrapping_add(e);
    }

    let mut out = [0u8; 20];
    out[0..4].copy_from_slice(&h0.to_be_bytes());
    out[4..8].copy_from_slice(&h1.to_be_bytes());
    out[8..12].copy_from_slice(&h2.to_be_bytes());
    out[12..16].copy_from_slice(&h3.to_be_bytes());
    out[16..20].copy_from_slice(&h4.to_be_bytes());
    out
}

fn base64_encode(bytes: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for chunk in bytes.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 63) as usize] as char);
        out.push(TABLE[((n >> 12) & 63) as usize] as char);
        out.push(if chunk.len() > 1 { TABLE[((n >> 6) & 63) as usize] as char } else { '=' });
        out.push(if chunk.len() > 2 { TABLE[(n & 63) as usize] as char } else { '=' });
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rfc6455_websocket_accept_vector() {
        assert_eq!(
            ws_accept_key("dGhlIHNhbXBsZSBub25jZQ=="),
            "s3pPLMBiTxaQ9kYGzzhZRbK+xOo="
        );
    }

    #[test]
    fn decode_masked_ws_text_frame() {
        // FIN=1, text opcode=1, MASK=1, len=5, mask=[1,2,3,4], payload="hello"
        let mask = [1u8, 2, 3, 4];
        let mut raw = vec![0x81, 0x85, 1, 2, 3, 4];
        for (i, &b) in b"hello".iter().enumerate() {
            raw.push(b ^ mask[i & 3]);
        }
        let frame = try_decode_ws_frame(&mut raw).unwrap().unwrap();
        assert!(frame.fin);
        assert_eq!(frame.opcode, 1);
        assert_eq!(frame.payload, b"hello");
        assert!(raw.is_empty());
    }
}
