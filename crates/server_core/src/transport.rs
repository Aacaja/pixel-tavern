//! Abstract INetworkTransport contract (Spec Section 6.2 & QA Redline #5).
//! Zero Tokio / socket / rendering dependencies inside `server_core` so Stage 1
//! (Dedicated Server) and Stage 2 (In-Process Listen Server) share 100% identical logic.

pub type ConnId = u64;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Packet {
    Binary(Vec<u8>),
    Text(String),
}

pub trait NetworkTransport {
    fn send_to_client(&mut self, conn_id: ConnId, packet: Packet);

    fn broadcast(&mut self, targets: &[ConnId], packet: Packet) {
        for &cid in targets {
            self.send_to_client(cid, packet.clone());
        }
    }

    fn close_client(&mut self, conn_id: ConnId, reason: &str);
}

/// In-memory loopback transport used for deterministic unit tests and Stage 2 host-client loopback.
#[derive(Debug, Default)]
pub struct LoopbackTransport {
    pub sent: Vec<(ConnId, Packet)>,
    pub closed: Vec<(ConnId, String)>,
}

impl LoopbackTransport {
    pub fn drain_for(&mut self, conn_id: ConnId) -> Vec<Packet> {
        let mut out = Vec::new();
        let mut keep = Vec::new();
        for (cid, pkt) in self.sent.drain(..) {
            if cid == conn_id {
                out.push(pkt);
            } else {
                keep.push((cid, pkt));
            }
        }
        self.sent = keep;
        out
    }

    pub fn clear(&mut self) {
        self.sent.clear();
        self.closed.clear();
    }
}

impl NetworkTransport for LoopbackTransport {
    fn send_to_client(&mut self, conn_id: ConnId, packet: Packet) {
        self.sent.push((conn_id, packet));
    }

    fn close_client(&mut self, conn_id: ConnId, reason: &str) {
        self.closed.push((conn_id, reason.to_string()));
    }
}
