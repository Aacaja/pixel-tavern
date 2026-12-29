//! The web client and authoritative server read the same card IDs, sizes and rarity gates.
use protocol::FpItem;
use rand::{rngs::StdRng, seq::SliceRandom, Rng, SeedableRng};
use serde::Deserialize;
use std::{collections::BTreeMap, sync::OnceLock};

#[derive(Debug, Deserialize)]
pub struct Card {
    pub source: String,
    pub min: u8,
    pub max: u8,
    pub day: u8,
    pub size: u8,
    pub price: u16,
}

pub fn pool() -> &'static BTreeMap<String, Card> {
    static POOL: OnceLock<BTreeMap<String, Card>> = OnceLock::new();
    POOL.get_or_init(|| {
        serde_json::from_str(include_str!("../../../../protocol/src/firepower_pool.json"))
            .expect("invalid Firepower catalog")
    })
}
pub fn width(item: &FpItem) -> u8 {
    size(&item.code)
        .saturating_sub(u8::from(item.compact))
        .max(1)
}
pub fn size(code: &str) -> u8 {
    pool().get(code).map_or(1, |c| c.size)
}
#[cfg(test)]
pub fn ceiling(day: u8) -> u8 {
    match day {
        0 | 1 => 0,
        2 | 3 => 1,
        4..=6 => 2,
        _ => 3,
    }
}
pub fn capacity(day: u8) -> u8 {
    match day {
        0 | 1 => 4,
        2 | 3 => 6,
        4 | 5 => 8,
        _ => 10,
    }
}
pub fn quality(day: u8, rng: &mut StdRng) -> u8 {
    let odds = [
        [100, 0, 0, 0],
        [85, 15, 0, 0],
        [65, 35, 0, 0],
        [50, 45, 5, 0],
        [35, 55, 10, 0],
        [25, 55, 20, 0],
        [15, 50, 33, 2],
        [10, 40, 45, 5],
        [5, 30, 55, 10],
        [0, 20, 65, 15],
        [0, 10, 65, 25],
        [0, 5, 55, 40],
    ];
    let mut roll = rng.gen_range(0..100);
    for (i, p) in odds[usize::from(day - 1)].into_iter().enumerate() {
        if roll < p {
            return i as u8;
        }
        roll -= p;
    }
    unreachable!()
}
pub fn price(code: &str, rank: u8) -> u16 {
    let card = &pool()[code];
    match card.source.as_str() {
        // A three-slot pivot must fit one late payday (plus a sale for diamond).
        "建筑" => match (card.size, rank) {
            (2, 2) => 14,
            (3, 2) => 18,
            (2, 3) => 22,
            (3, 3) => 28,
            _ => (2u16 << rank) * u16::from(card.size),
        },
        "战利品" => card.price + u16::from(rank),
        "商人" => [3, 6, 10, 14][rank as usize],
        _ => 0,
    }
}
pub fn gun(code: &str) -> bool {
    matches!(
        code,
        "B01"
            | "B02"
            | "B03"
            | "B04"
            | "B06"
            | "B07"
            | "B10"
            | "B14"
            | "B32"
            | "B36"
            | "B40"
            | "B52"
            | "B53"
            | "B54"
            | "B55"
            | "B65"
            | "B69"
            | "B70"
            | "B71"
            | "B72"
            | "B76"
            | "B77"
            | "B79"
            | "B84"
            | "B86"
            | "B89"
            | "B90"
            | "B97"
            | "B98"
            | "B103"
    )
}
pub fn weapon(code: &str) -> bool {
    gun(code) || matches!(code, "B08" | "B09" | "B37" | "B39" | "B43" | "B101")
}
pub fn accepts(b: &FpItem, code: &str) -> bool {
    let id = b.code.as_str();
    if !id.starts_with('B') || (code.starts_with('J') && b.loot.len() >= 3) || b.enchant == code {
        return false;
    }
    let cd = timed(id);
    match code {
        "E01" | "E02" | "E03" | "E06" | "E07" | "E09" | "E12" | "E13" | "E14" | "E15" => true,
        "J10" => gun(id),
        "J01" | "J09" => weapon(id),
        "J03" => true,
        "J02" => cd && id != "B69",
        "J04" => matches!(id, "B12" | "B28" | "B30" | "B72" | "B81" | "B95") || b.enchant == "E01",
        "J05" => matches!(id, "B32" | "B33" | "B74" | "B88" | "B96") || b.enchant == "E02",
        "J06" => matches!(id, "B16" | "B18" | "B22") || b.enchant == "E09",
        "J07" => matches!(id, "B17" | "B68"),
        "J08" => matches!(
            id,
            "B03" | "B04" | "B08" | "B11" | "B33" | "B35" | "B37" | "B55" | "B98"
        ),
        "J11" => matches!(id, "B38" | "B75"),
        "J13" => matches!(id, "B06" | "B52"),
        "J14" => matches!(id, "B11" | "B15") || b.enchant == "E07",
        "J15" => matches!(id, "B13" | "B76" | "B36" | "B102" | "B103") || b.enchant == "E06",
        "J16" => id == "B14",
        _ => false,
    }
}

// Per-player HP. Swarms and bosses have different time windows at the wall.
pub fn level_hp(day: u8, players: usize, level: u8) -> [i32; 9] {
    let normal = [0, 22, 26, 32, 36, 39, 48, 75, 96, 167, 235, 310, 360];
    let mut hp = [34, 132, 62, 75, 88, 1250, 5000, 14500, 60000];
    for base in &mut hp[..5] {
        *base = (*base * normal[day as usize] + 50) / 100;
    }
    for value in &mut hp {
        *value = (*value * 5 * players as i32 * (100 + 3 * i32::from(level.min(10))) + 50) / 100;
    }
    hp
}

pub fn encounter(day: u8, seed: u64, level: u8) -> [u8; 9] {
    let mut counts = wave(day, seed, level >= 5);
    if level >= 3 && counts[0] > 0 {
        counts[0] += if level >= 8 { 3 } else { 1 };
    }
    if level >= 10 {
        for n in &mut counts[5..] {
            *n *= 2;
        }
    }
    counts
}

// One seed per campaign. Only small substitutions are allowed so the HP budget
// stays within 5% and the pre-battle preview exactly matches tonight's wave.
pub fn wave(day: u8, seed: u64, advanced: bool) -> [u8; 9] {
    let mut counts = match day {
        1 => [7, 0, 0, 0, 0, 0, 0, 0, 0],
        2 => [7, 1, 0, 0, 1, 0, 0, 0, 0],
        3 => [7, 1, 1, 1, 1, 0, 0, 0, 0],
        4 => [0, 0, 0, 0, 0, 1, 0, 0, 0],
        5 => [9, 2, 1, 1, 1, 0, 0, 0, 0],
        6 => [11, 2, 1, 1, 2, 0, 0, 0, 0],
        7 => [0, 0, 0, 0, 0, 0, 1, 0, 0],
        8 => [14, 3, 2, 2, 2, 0, 0, 0, 0],
        9 => [18, 3, 2, 2, 3, 0, 0, 0, 0],
        10 if advanced => [0, 2, 1, 1, 2, 0, 0, 1, 0],
        10 => [0, 0, 0, 0, 0, 0, 0, 1, 0],
        11 => [26, 5, 3, 3, 4, 0, 0, 0, 0],
        12 if advanced => [0, 3, 2, 2, 5, 0, 0, 0, 1],
        12 => [0, 0, 0, 0, 0, 0, 0, 0, 1],
        _ => [0; 9],
    };
    if counts[0] > 0 && counts[2] > 0 {
        let mut rng = StdRng::seed_from_u64(seed ^ u64::from(day));
        // Swapping a worker and a shield for two rams costs 10 HP before scaling.
        if counts[1] > 1 && rng.gen_bool(0.5) {
            counts[0] -= 1;
            counts[1] -= 1;
            counts[4] += 2;
        }
        if counts[2] > 1 {
            let (from, to) = if rng.gen_bool(0.5) { (2, 3) } else { (3, 2) };
            counts[from] -= 1;
            counts[to] += 1;
        }
    }
    counts
}
pub fn elite(day: u8, seed: u64) -> Option<u8> {
    let mut kinds = [0, 2, 3, 4];
    kinds.shuffle(&mut StdRng::seed_from_u64(seed));
    match day {
        3 => Some(kinds[0]),
        6 => Some(kinds[1]),
        9 => Some(kinds[2]),
        _ => None,
    }
}
pub fn timed(id: &str) -> bool {
    gun(id)
        || matches!(
            id,
            "B11"
                | "B12"
                | "B13"
                | "B15"
                | "B18"
                | "B22"
                | "B28"
                | "B30"
                | "B31"
                | "B33"
                | "B38"
                | "B68"
                | "B74"
                | "B75"
                | "B81"
                | "B88"
                | "B95"
                | "B96"
                | "B100"
                | "B102"
        )
}
pub fn alternate(day: u8, seed: u64) -> bool {
    matches!(day, 4 | 7 | 10 | 12) && (seed >> day) & 1 != 0
}

pub fn armor(day: u8, seed: u64) -> [i32; 9] {
    let mut values = ARMOR;
    if alternate(day, seed) {
        values[5..].copy_from_slice(&[10, 25, 30, 20]);
    }
    values
}

pub fn available(code: &str, day: u8) -> bool {
    day < 12 || !matches!(code, "B63" | "B64" | "B66" | "B67")
}

pub const ARMOR: [i32; 9] = [0, 25, 0, 5, 10, 15, 60, 20, 35];
