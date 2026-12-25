//! Compact Binary Fixed-Point State Protocol (Spec Section 6.4).
//! Designed for 10 players @ 20Hz on home broadband (~124 bytes/frame -> ~2.48 KB/s per client!).

pub const MSG_C2S_INPUT: u8 = 0x01;
pub const MSG_S2C_WORLD_SNAPSHOT: u8 = 0x02;
pub const MSG_PING: u8 = 0x03;
pub const MSG_PONG: u8 = 0x04;

pub const FLAG_ONLINE: u16 = 1 << 0;
pub const FLAG_MVP: u16 = 1 << 1;
pub const FLAG_HIT_FLASH: u16 = 1 << 2;
pub const FLAG_ELIMINATED: u16 = 1 << 3;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ClientInputPacket {
    pub pos_x_fp: i16,
    pub pos_y_fp: i16,
    pub pos_z_fp: i16,
    pub facing_dir: u8,
    pub anim_state: u8,
    pub held_item_id: u8,
    pub client_seq: u16,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PlayerStatePacket {
    pub slot: u8,
    pub pos_x_fp: i16,
    pub pos_y_fp: i16,
    pub pos_z_fp: i16,
    pub facing_dir: u8,
    pub anim_state: u8,
    pub held_item_id: u8,
    pub flags: u16,
}

#[inline]
pub fn to_fixed_pos(meters: f32) -> i16 {
    if !meters.is_finite() {
        return 0;
    }
    (meters * 100.0).round().clamp(-32000.0, 32000.0) as i16
}

#[inline]
pub fn from_fixed_pos(fp: i16) -> f32 {
    (fp as f32) * 0.01
}

pub fn encode_c2s_input(p: &ClientInputPacket) -> Vec<u8> {
    let mut out = Vec::with_capacity(12);
    out.push(MSG_C2S_INPUT);
    out.extend_from_slice(&p.pos_x_fp.to_le_bytes());
    out.extend_from_slice(&p.pos_y_fp.to_le_bytes());
    out.extend_from_slice(&p.pos_z_fp.to_le_bytes());
    out.push(p.facing_dir);
    out.push(p.anim_state);
    out.push(p.held_item_id);
    out.extend_from_slice(&p.client_seq.to_le_bytes());
    out
}

pub fn decode_c2s_input(bytes: &[u8]) -> Option<ClientInputPacket> {
    if bytes.len() < 12 || bytes[0] != MSG_C2S_INPUT {
        return None;
    }
    Some(ClientInputPacket {
        pos_x_fp: i16::from_le_bytes([bytes[1], bytes[2]]),
        pos_y_fp: i16::from_le_bytes([bytes[3], bytes[4]]),
        pos_z_fp: i16::from_le_bytes([bytes[5], bytes[6]]),
        facing_dir: bytes[7],
        anim_state: bytes[8],
        held_item_id: bytes[9],
        client_seq: u16::from_le_bytes([bytes[10], bytes[11]]),
    })
}

pub fn encode_s2c_snapshot(seq_tick: u16, players: &[PlayerStatePacket]) -> Vec<u8> {
    let count = players.len().min(10);
    let mut out = Vec::with_capacity(4 + count * 12);
    out.push(MSG_S2C_WORLD_SNAPSHOT);
    out.extend_from_slice(&seq_tick.to_le_bytes());
    out.push(count as u8);
    for p in players.iter().take(count) {
        out.push(p.slot);
        out.extend_from_slice(&p.pos_x_fp.to_le_bytes());
        out.extend_from_slice(&p.pos_y_fp.to_le_bytes());
        out.extend_from_slice(&p.pos_z_fp.to_le_bytes());
        out.push(p.facing_dir);
        out.push(p.anim_state);
        out.push(p.held_item_id);
        out.extend_from_slice(&p.flags.to_le_bytes());
    }
    out
}

pub fn decode_s2c_snapshot(bytes: &[u8]) -> Option<(u16, Vec<PlayerStatePacket>)> {
    if bytes.len() < 4 || bytes[0] != MSG_S2C_WORLD_SNAPSHOT {
        return None;
    }
    let seq_tick = u16::from_le_bytes([bytes[1], bytes[2]]);
    let count = bytes[3] as usize;
    if bytes.len() < 4 + count * 12 {
        return None;
    }
    let mut out = Vec::with_capacity(count);
    for i in 0..count {
        let o = 4 + i * 12;
        out.push(PlayerStatePacket {
            slot: bytes[o],
            pos_x_fp: i16::from_le_bytes([bytes[o + 1], bytes[o + 2]]),
            pos_y_fp: i16::from_le_bytes([bytes[o + 3], bytes[o + 4]]),
            pos_z_fp: i16::from_le_bytes([bytes[o + 5], bytes[o + 6]]),
            facing_dir: bytes[o + 7],
            anim_state: bytes[o + 8],
            held_item_id: bytes[o + 9],
            flags: u16::from_le_bytes([bytes[o + 10], bytes[o + 11]]),
        });
    }
    Some((seq_tick, out))
}

pub fn encode_ping_pong(msg_type: u8, client_ts_ms: u64) -> Vec<u8> {
    let mut out = Vec::with_capacity(9);
    out.push(msg_type);
    out.extend_from_slice(&client_ts_ms.to_le_bytes());
    out
}

pub fn decode_ping_pong(bytes: &[u8]) -> Option<(u8, u64)> {
    if bytes.len() < 9 || (bytes[0] != MSG_PING && bytes[0] != MSG_PONG) {
        return None;
    }
    let mut ts = [0u8; 8];
    ts.copy_from_slice(&bytes[1..9]);
    Some((bytes[0], u64::from_le_bytes(ts)))
}
