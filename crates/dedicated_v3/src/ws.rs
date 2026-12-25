//! Minimal zero-dependency RFC 6455 WebSocket + HTTP /health handler for Dedicated Server v3.
//! Supports BOTH Text (`0x1`) and Binary (`0x2`) WebSocket frames + `TCP_NODELAY`.

use std::time::{Duration, SystemTime, UNIX_EPOCH};

use server_core::{ConnId, Packet};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;
use tokio::sync::mpsc;

use crate::ServerEvent;

pub fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

pub async fn handle_connection(
    mut stream: TcpStream,
    conn_id: ConnId,
    event_tx: mpsc::UnboundedSender<ServerEvent>,
) -> Result<(), String> {
    let _ = stream.set_nodelay(true);

    let mut header_buf = Vec::with_capacity(2048);
    let mut tmp = [0u8; 1024];

    let header_end = loop {
        let n = tokio::time::timeout(Duration::from_secs(10), stream.read(&mut tmp))
            .await
            .map_err(|_| "http header timeout".to_string())?
            .map_err(|e| format!("http read err: {e}"))?;
        if n == 0 {
            return Ok(());
        }
        header_buf.extend_from_slice(&tmp[..n]);
        if let Some(pos) = header_buf.windows(4).position(|w| w == b"\r\n\r\n") {
            break pos;
        }
        if header_buf.len() > 8192 {
            return Ok(());
        }
    };

    let header_str = String::from_utf8_lossy(&header_buf[..header_end]);
    let mut lines = header_str.split("\r\n");
    let req_line = lines.next().unwrap_or("");
    let path = req_line
        .split_whitespace()
        .nth(1)
        .unwrap_or("/")
        .split('?')
        .next()
        .unwrap_or("/");

    let mut upgrade_ws = false;
    let mut ws_key = String::new();
    for line in lines {
        if let Some((k, v)) = line.split_once(':') {
            let kl = k.trim().to_ascii_lowercase();
            let vt = v.trim();
            if kl == "upgrade" && vt.eq_ignore_ascii_case("websocket") {
                upgrade_ws = true;
            } else if kl == "sec-websocket-key" {
                ws_key = vt.to_string();
            }
        }
    }

    if path == "/health" && !upgrade_ws {
        let body = br#"{"ok":true,"service":"pixel-tavern-dedicated-v3","protocol":"ws-binary-20hz"}"#;
        let resp = format!(
            "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
            body.len()
        );
        let _ = stream.write_all(resp.as_bytes()).await;
        let _ = stream.write_all(body).await;
        return Ok(());
    }

    if !upgrade_ws || ws_key.is_empty() {
        let resp = "HTTP/1.1 426 Upgrade Required\r\nContent-Length: 16\r\nConnection: close\r\n\r\nWebSocket Needed";
        let _ = stream.write_all(resp.as_bytes()).await;
        return Ok(());
    }

    let accept = ws_accept_key(&ws_key);
    let handshake = format!(
        "HTTP/1.1 101 Switching Protocols\r\n\
         Upgrade: websocket\r\n\
         Connection: Upgrade\r\n\
         Sec-WebSocket-Accept: {accept}\r\n\r\n"
    );
    stream
        .write_all(handshake.as_bytes())
        .await
        .map_err(|e| format!("ws handshake err: {e}"))?;

    let leftover = header_buf[header_end + 4..].to_vec();
    let (out_tx, mut out_rx) = mpsc::unbounded_channel::<Option<Packet>>();
    let (ctrl_tx, mut ctrl_rx) = mpsc::unbounded_channel::<(u8, Vec<u8>)>();

    if event_tx
        .send(ServerEvent::Connect {
            conn_id,
            tx: out_tx,
            now_ms: now_ms(),
        })
        .is_err()
    {
        return Ok(());
    }

    let (mut reader, mut writer) = stream.into_split();

    let writer_task = tokio::spawn(async move {
        loop {
            tokio::select! {
                maybe_pkt = out_rx.recv() => {
                    match maybe_pkt {
                        Some(Some(Packet::Binary(b))) => {
                            if write_ws_frame(&mut writer, 0x2, &b).await.is_err() { break; }
                        }
                        Some(Some(Packet::Text(t))) => {
                            if write_ws_frame(&mut writer, 0x1, t.as_bytes()).await.is_err() { break; }
                        }
                        Some(None) | None => {
                            // Brief flush window so clients (Godot/browsers) read final Error frames before Close!
                            tokio::time::sleep(Duration::from_millis(60)).await;
                            let _ = write_ws_frame(&mut writer, 0x8, &1008u16.to_be_bytes()).await;
                            break;
                        }
                    }
                }
                maybe_ctrl = ctrl_rx.recv() => {
                    let Some((op, payload)) = maybe_ctrl else { break; };
                    if write_ws_frame(&mut writer, op, &payload).await.is_err() { break; }
                    if op == 0x8 { break; }
                }
            }
        }
    });

    let mut rbuf = leftover;
    let mut frag_buf: Vec<u8> = Vec::new();
    let mut frag_op: u8 = 0;
    let mut read_tmp = [0u8; 2048];

    loop {
        let frame_opt = match try_decode_ws_frame(&mut rbuf) {
            Ok(v) => v,
            Err(_) => break,
        };
        let frame = match frame_opt {
            Some(f) => f,
            None => {
                let n = match tokio::time::timeout(Duration::from_secs(30), reader.read(&mut read_tmp)).await {
                    Ok(Ok(n)) if n > 0 => n,
                    _ => break,
                };
                rbuf.extend_from_slice(&read_tmp[..n]);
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
            0xA => {}
            0x1 | 0x2 => {
                if frame.fin {
                    let pkt = if frame.opcode == 0x2 {
                        Packet::Binary(frame.payload)
                    } else {
                        match String::from_utf8(frame.payload) {
                            Ok(s) => Packet::Text(s),
                            Err(_) => continue,
                        }
                    };
                    let _ = event_tx.send(ServerEvent::Packet {
                        conn_id,
                        packet: pkt,
                        now_ms: now_ms(),
                    });
                } else {
                    frag_op = frame.opcode;
                    frag_buf.clear();
                    frag_buf.extend_from_slice(&frame.payload);
                }
            }
            0x0 => {
                frag_buf.extend_from_slice(&frame.payload);
                if frag_buf.len() > 32 * 1024 {
                    break;
                }
                if frame.fin {
                    let data = std::mem::take(&mut frag_buf);
                    let pkt = if frag_op == 0x2 {
                        Packet::Binary(data)
                    } else {
                        match String::from_utf8(data) {
                            Ok(s) => Packet::Text(s),
                            Err(_) => continue,
                        }
                    };
                    let _ = event_tx.send(ServerEvent::Packet {
                        conn_id,
                        packet: pkt,
                        now_ms: now_ms(),
                    });
                }
            }
            _ => {}
        }
    }

    let _ = event_tx.send(ServerEvent::Disconnect {
        conn_id,
        now_ms: now_ms(),
    });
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
    let mut len = (b1 & 0x7F) as usize;
    let mut idx = 2usize;

    if len == 126 {
        if buf.len() < 4 {
            return Ok(None);
        }
        len = u16::from_be_bytes([buf[2], buf[3]]) as usize;
        idx = 4;
    } else if len == 127 {
        if buf.len() < 10 {
            return Ok(None);
        }
        len = u64::from_be_bytes([
            buf[2], buf[3], buf[4], buf[5], buf[6], buf[7], buf[8], buf[9],
        ]) as usize;
        idx = 10;
    }

    if len > 32 * 1024 {
        return Err("frame too large".into());
    }
    let mask_len = if masked { 4 } else { 0 };
    if buf.len() < idx + mask_len + len {
        return Ok(None);
    }

    let mask_key = if masked {
        [buf[idx], buf[idx + 1], buf[idx + 2], buf[idx + 3]]
    } else {
        [0; 4]
    };
    idx += mask_len;

    let mut payload = buf[idx..idx + len].to_vec();
    if masked {
        for (i, byte) in payload.iter_mut().enumerate() {
            *byte ^= mask_key[i % 4];
        }
    }
    buf.drain(0..idx + len);
    Ok(Some(WsFrame {
        fin,
        opcode,
        payload,
    }))
}

async fn write_ws_frame<W: AsyncWriteExt + Unpin>(
    w: &mut W,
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
    tokio::time::timeout(Duration::from_secs(5), async {
        w.write_all(&header).await?;
        if !payload.is_empty() {
            w.write_all(payload).await?;
        }
        w.flush().await
    })
    .await
    .map_err(|_| std::io::Error::new(std::io::ErrorKind::TimedOut, "ws write timeout"))?
}

fn ws_accept_key(key: &str) -> String {
    let mut input = key.as_bytes().to_vec();
    input.extend_from_slice(b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
    let digest = sha1(&input);
    base64_encode(&digest)
}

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

    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 80];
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
                0..=19 => ((b & c) | ((!b) & d), 0x5A827999),
                20..=39 => (b ^ c ^ d, 0x6ED9EBA1),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1BBCDC),
                _ => (b ^ c ^ d, 0xCA62C1D6),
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
    for (i, val) in [h0, h1, h2, h3, h4].iter().enumerate() {
        out[i * 4..i * 4 + 4].copy_from_slice(&val.to_be_bytes());
    }
    out
}

fn base64_encode(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity((input.len() + 2) / 3 * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 0x3F) as usize] as char);
        out.push(TABLE[((n >> 12) & 0x3F) as usize] as char);
        if chunk.len() > 1 {
            out.push(TABLE[((n >> 6) & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(TABLE[(n & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}
