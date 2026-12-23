mod games;
mod http_ws;
mod room;
mod storage;

use std::env;
use std::sync::Arc;
use std::time::Duration;

use protocol::{ClientMsg, ServerMsg};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};
use tokio::sync::{mpsc, Mutex};

use crate::room::{ServerState, SharedState};
use crate::storage::Storage;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    // The Windows play shortcut serves the game only to the local machine.
    let play = cfg!(windows) && env::args_os().any(|arg| arg == "--play");
    let bind_addr = if play {
        "127.0.0.1:7777".to_string()
    } else {
        env::var("BIND_ADDR").unwrap_or_else(|_| "0.0.0.0:7777".to_string())
    };
    let data_dir = env::var("DATA_DIR").unwrap_or_else(|_| "./data".to_string());
    let cleanup_grace_secs: u64 = env::var("CLEANUP_GRACE_SECS")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(10);

    let storage = Storage::open(&data_dir);
    let state: SharedState = Arc::new(Mutex::new(ServerState::new(storage, cleanup_grace_secs)));

    let listener = TcpListener::bind(&bind_addr)
        .await
        .expect("failed to bind TCP listener");

    eprintln!(
        "Pixel Tavern Server listening on {bind_addr} (data={data_dir}, all-offline-cleanup={cleanup_grace_secs}s)"
    );

    if play {
        eprintln!("Open http://127.0.0.1:7777/  |  Ctrl+C to stop the game.");
        #[cfg(windows)]
        if let Err(e) = std::process::Command::new("cmd.exe")
            .args(["/D", "/C", "start", "", "http://127.0.0.1:7777/"])
            .status()
        {
            eprintln!("Browser launch failed: {e}");
        }
    }

    loop {
        tokio::select! {
            res = listener.accept() => {
                match res {
                    Ok((stream, peer)) => {
                        let _ = stream.set_nodelay(true);
                        let state_clone = Arc::clone(&state);
                        tokio::spawn(async move {
                            if let Err(err) = handle_connection(stream, state_clone).await {
                                eprintln!("[conn:{peer}] closed: {err}");
                            }
                        });
                    }
                    Err(err) => {
                        eprintln!("accept error: {err}");
                    }
                }
            }
            _ = tokio::signal::ctrl_c() => {
                eprintln!("Pixel Tavern Server shutting down.");
                break;
            }
        }
    }
}

async fn handle_connection(stream: TcpStream, state: SharedState) -> Result<(), String> {
    // Auto-detect HTTP / WebSocket vs legacy raw TCP JSON on the exact same port 7777!
    let mut peek = [0u8; 4];
    let n = tokio::time::timeout(Duration::from_secs(10), stream.peek(&mut peek))
        .await
        .map_err(|_| "initial peek timeout".to_string())?
        .map_err(|e| format!("peek err: {e}"))?;
    if n == 0 {
        return Ok(());
    }
    if peek.starts_with(b"GET ") || peek.starts_with(b"HEAD") || peek.starts_with(b"OPTI") {
        return http_ws::handle_http_or_ws(stream, state).await;
    }

    let (reader, mut writer) = stream.into_split();
    let mut lines = BufReader::new(reader).lines();

    let (tx, mut rx) = mpsc::unbounded_channel::<ServerMsg>();

    // Writer task serializes ServerMsg as newline-delimited JSON.
    let writer_task = tokio::spawn(async move {
        while let Some(msg) = rx.recv().await {
            if let Ok(mut line) = serde_json::to_string(&msg) {
                line.push('\n');
                if writer.write_all(line.as_bytes()).await.is_err() {
                    break;
                }
            }
        }
    });

    let conn_id = {
        let mut guard = state.lock().await;
        guard.alloc_conn_id()
    };

    let mut authed: Option<(String, String)> = None; // (room_key, device_id)

    // Idle read timeout = 60s; clients send lightweight Ping every 15s so dead sockets
    // (e.g. PC sleep / hard close) are detected cleanly without turning into turn timers.
    loop {
        let line_res = tokio::time::timeout(Duration::from_secs(60), lines.next_line()).await;
        let line = match line_res {
            Ok(Ok(Some(l))) => l,
            Ok(Ok(None)) => break, // clean EOF
            Ok(Err(_)) => break,   // socket error
            Err(_) => break,       // missed keepalive pings -> dead connection
        };

        if line.len() > 16 * 1024 {
            break;
        }
        let Ok(msg) = serde_json::from_str::<ClientMsg>(&line) else {
            continue;
        };

        if let ClientMsg::Hello {
            device_id,
            name,
            avatar,
            room_id,
        } = msg
        {
            if device_id.trim().is_empty() {
                continue;
            }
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
        } else if let Some((room_key, device_id)) = &authed {
            let mut guard = state.lock().await;
            ServerState::handle_message(&state, &mut guard, room_key, device_id, msg);
        }
    }

    if let Some((room_key, device_id)) = authed {
        let mut guard = state.lock().await;
        ServerState::handle_disconnect(&state, &mut guard, &room_key, &device_id, conn_id);
    }

    drop(tx);
    let _ = writer_task.await;
    Ok(())
}
