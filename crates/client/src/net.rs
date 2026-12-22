use std::io::{BufRead, BufReader, Write};
use std::net::TcpStream;
use std::sync::mpsc::{self, Receiver, Sender};
use std::thread;
use std::time::{Duration, Instant};

use protocol::{ClientMsg, ServerMsg};
use winit::event_loop::EventLoopProxy;

#[derive(Debug, Clone)]
pub enum NetStatus {
    Disconnected,
    Connecting,
    Connected,
    Error(String),
}

#[derive(Debug)]
pub enum AppEvent {
    NetStatus(NetStatus),
    ServerMsg(ServerMsg),
}

enum NetCmd {
    Connect {
        addr: String,
        hello: ClientMsg,
    },
    Send(ClientMsg),
}

pub struct NetClient {
    cmd_tx: Sender<NetCmd>,
}

impl NetClient {
    pub fn spawn(proxy: EventLoopProxy<AppEvent>) -> Self {
        let (cmd_tx, cmd_rx) = mpsc::channel::<NetCmd>();
        thread::spawn(move || net_worker(cmd_rx, proxy));
        Self { cmd_tx }
    }

    pub fn connect(&self, addr: String, hello: ClientMsg) {
        let _ = self.cmd_tx.send(NetCmd::Connect { addr, hello });
    }

    pub fn send(&self, msg: ClientMsg) {
        let _ = self.cmd_tx.send(NetCmd::Send(msg));
    }
}

fn net_worker(cmd_rx: Receiver<NetCmd>, proxy: EventLoopProxy<AppEvent>) {
    let mut target: Option<(String, ClientMsg)> = None;

    loop {
        // Wait until we have a connection target.
        let (addr, hello) = match &target {
            Some(pair) => pair.clone(),
            None => match cmd_rx.recv() {
                Ok(NetCmd::Connect { addr, hello }) => {
                    target = Some((addr.clone(), hello.clone()));
                    (addr, hello)
                }
                Ok(NetCmd::Send(_)) => continue,
                Err(_) => return,
            },
        };

        let _ = proxy.send_event(AppEvent::NetStatus(NetStatus::Connecting));
        let stream = match TcpStream::connect(&addr) {
            Ok(s) => s,
            Err(err) => {
                let _ = proxy.send_event(AppEvent::NetStatus(NetStatus::Error(format!(
                    "连接失败: {err}"
                ))));
                // Wait 2s before retry, unless a new Connect command arrives sooner.
                let wait_until = Instant::now() + Duration::from_secs(2);
                while Instant::now() < wait_until {
                    match cmd_rx.recv_timeout(Duration::from_millis(120)) {
                        Ok(NetCmd::Connect { addr, hello }) => {
                            target = Some((addr, hello));
                            break;
                        }
                        Ok(NetCmd::Send(_)) => {}
                        Err(mpsc::RecvTimeoutError::Timeout) => {}
                        Err(mpsc::RecvTimeoutError::Disconnected) => return,
                    }
                }
                continue;
            }
        };

        let _ = stream.set_nodelay(true);
        let Ok(read_stream) = stream.try_clone() else {
            continue;
        };
        let mut write_stream = stream;

        if !write_json_line(&mut write_stream, &hello) {
            continue;
        }
        let _ = proxy.send_event(AppEvent::NetStatus(NetStatus::Connected));

        // Spawn reader thread so main worker handles writes & 15s keepalive pings cleanly.
        let (dead_tx, dead_rx) = mpsc::channel::<()>();
        let proxy_reader = proxy.clone();
        thread::spawn(move || {
            let mut reader = BufReader::new(read_stream);
            let mut line = String::new();
            loop {
                line.clear();
                match reader.read_line(&mut line) {
                    Ok(0) | Err(_) => break,
                    Ok(_) => {
                        if let Ok(msg) = serde_json::from_str::<ServerMsg>(line.trim()) {
                            let _ = proxy_reader.send_event(AppEvent::ServerMsg(msg));
                        }
                    }
                }
            }
            let _ = dead_tx.send(());
        });

        let mut last_ping = Instant::now();
        let mut reconnect_now = false;

        loop {
            if dead_rx.try_recv().is_ok() {
                break;
            }
            if last_ping.elapsed() >= Duration::from_secs(15) {
                last_ping = Instant::now();
                if !write_json_line(&mut write_stream, &ClientMsg::Ping) {
                    break;
                }
            }
            match cmd_rx.recv_timeout(Duration::from_millis(1000)) {
                Ok(NetCmd::Connect { addr, hello }) => {
                    target = Some((addr, hello));
                    reconnect_now = true;
                    break;
                }
                Ok(NetCmd::Send(msg)) => {
                    if !write_json_line(&mut write_stream, &msg) {
                        break;
                    }
                }
                Err(mpsc::RecvTimeoutError::Timeout) => {}
                Err(mpsc::RecvTimeoutError::Disconnected) => return,
            }
        }

        let _ = write_stream.shutdown(std::net::Shutdown::Both);
        if !reconnect_now {
            let _ = proxy.send_event(AppEvent::NetStatus(NetStatus::Disconnected));
            thread::sleep(Duration::from_millis(1200));
        }
    }
}

fn write_json_line(stream: &mut TcpStream, msg: &ClientMsg) -> bool {
    let Ok(mut s) = serde_json::to_string(msg) else {
        return false;
    };
    s.push('\n');
    stream.write_all(s.as_bytes()).is_ok()
}
