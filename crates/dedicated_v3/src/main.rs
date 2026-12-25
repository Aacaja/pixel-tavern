//! Stage 1 Home Dedicated Server Binary (`pixel-tavern-dedicated`).
//! Thin Tokio WebSocket adapter wrapping zero-IO `server_core::ServerCore`.
//! All configuration is externalized via environment variables for containerized deployment.

mod ws;

use std::collections::HashMap;
use std::env;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Duration;

use server_core::{ConnId, NetworkTransport, Packet, ServerConfig, ServerCore};
use tokio::net::TcpListener;
use tokio::sync::mpsc;

pub enum ServerEvent {
    Connect {
        conn_id: ConnId,
        tx: mpsc::UnboundedSender<Option<Packet>>,
        now_ms: u64,
    },
    Packet {
        conn_id: ConnId,
        packet: Packet,
        now_ms: u64,
    },
    Disconnect {
        conn_id: ConnId,
        now_ms: u64,
    },
}

/// Thin Tokio WebSocket implementation of `server_core::NetworkTransport`.
struct TokioWsTransport {
    clients: HashMap<ConnId, mpsc::UnboundedSender<Option<Packet>>>,
}

impl TokioWsTransport {
    fn new() -> Self {
        Self {
            clients: HashMap::new(),
        }
    }

    fn register(&mut self, conn_id: ConnId, tx: mpsc::UnboundedSender<Option<Packet>>) {
        self.clients.insert(conn_id, tx);
    }

    fn unregister(&mut self, conn_id: ConnId) {
        self.clients.remove(&conn_id);
    }
}

impl NetworkTransport for TokioWsTransport {
    fn send_to_client(&mut self, conn_id: ConnId, packet: Packet) {
        if let Some(tx) = self.clients.get(&conn_id) {
            let _ = tx.send(Some(packet));
        }
    }

    fn close_client(&mut self, conn_id: ConnId, _reason: &str) {
        if let Some(tx) = self.clients.remove(&conn_id) {
            let _ = tx.send(None);
        }
    }
}

fn env_u64(key: &str, default: u64) -> u64 {
    env::var(key)
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(default)
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let bind_addr = env::var("BIND_ADDR").unwrap_or_else(|_| "0.0.0.0:7778".to_string());
    let auth_key = env::var("SERVER_AUTH_KEY")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let cfg = ServerConfig {
        max_rooms: env_u64("MAX_ROOMS", 32) as usize,
        max_connections: env_u64("MAX_CONNECTIONS", 128) as usize,
        room_gc_secs: env_u64("ROOM_GC_SECS", 60),
        heartbeat_timeout_secs: env_u64("HEARTBEAT_TIMEOUT_SECS", 15),
        auth_key,
        tick_hz: 20,
    };

    let listener = TcpListener::bind(&bind_addr)
        .await
        .expect("failed to bind dedicated server listener");

    eprintln!(
        "[pixel-tavern-dedicated v3] listening on {bind_addr} (20Hz binary sync, max_rooms={}, max_conns={}, room_gc={}s, hb={}s, auth_key={})",
        cfg.max_rooms,
        cfg.max_connections,
        cfg.room_gc_secs,
        cfg.heartbeat_timeout_secs,
        if cfg.auth_key.is_some() { "ENABLED" } else { "OPEN" }
    );

    let (event_tx, mut event_rx) = mpsc::unbounded_channel::<ServerEvent>();
    let next_conn = AtomicU64::new(1);

    // Core simulation & 20Hz authoritative tick task
    let sim_task = tokio::spawn(async move {
        let mut core = ServerCore::new(cfg);
        core.set_minigame_factory(Box::new(|game_id: &str| {
            server_core::create_minigame(game_id, ws::now_ms())
        }));
        let mut transport = TokioWsTransport::new();
        let mut ticker = tokio::time::interval(Duration::from_millis(50)); // 20Hz Fixed Tick
        ticker.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);

        loop {
            tokio::select! {
                maybe_ev = event_rx.recv() => {
                    let Some(ev) = maybe_ev else { break; };
                    match ev {
                        ServerEvent::Connect { conn_id, tx, now_ms } => {
                            transport.register(conn_id, tx);
                            if !core.on_connect(conn_id, now_ms, &mut transport) {
                                transport.unregister(conn_id);
                            }
                        }
                        ServerEvent::Packet { conn_id, packet, now_ms } => {
                            core.on_packet(conn_id, packet, now_ms, &mut transport);
                        }
                        ServerEvent::Disconnect { conn_id, now_ms } => {
                            core.on_disconnect(conn_id, now_ms, &mut transport);
                            transport.unregister(conn_id);
                        }
                    }
                }
                _ = ticker.tick() => {
                    core.tick(ws::now_ms(), 0.05, &mut transport);
                }
            }
        }
    });

    loop {
        tokio::select! {
            res = listener.accept() => {
                if let Ok((stream, _peer)) = res {
                    let cid = next_conn.fetch_add(1, Ordering::Relaxed);
                    let tx = event_tx.clone();
                    tokio::spawn(async move {
                        let _ = ws::handle_connection(stream, cid, tx).await;
                    });
                }
            }
            _ = tokio::signal::ctrl_c() => {
                eprintln!("[pixel-tavern-dedicated v3] shutting down cleanly.");
                break;
            }
        }
    }

    drop(event_tx);
    let _ = sim_task.await;
}
