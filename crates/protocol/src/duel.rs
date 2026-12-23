use crate::LogEntry;
use serde::{Deserialize, Serialize};

pub const ROUND_LIMIT: u8 = 30;

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum Hero {
    Sword,
    Assassin,
    Knight,
    Traveler,
}

impl Hero {
    pub const ALL: [Self; 4] = [Self::Sword, Self::Assassin, Self::Knight, Self::Traveler];

    pub fn cap(self) -> u8 {
        if self == Self::Assassin {
            4
        } else {
            3
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::Sword => "剑客",
            Self::Assassin => "刺客",
            Self::Knight => "骑士",
            Self::Traveler => "时间旅者",
        }
    }

    pub fn passive(self) -> &'static str {
        match self {
            Self::Sword => "剑意 · 命中两次回 1 能",
            Self::Assassin => "背刺 · 重击破防打 6 点",
            Self::Knight => "坚守 · 格挡普攻回 1 能",
            Self::Traveler => "共鸣 · 同招两次回 1 能",
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum Move {
    Charge,
    Strike,
    Guard,
    Heavy,
}

impl Move {
    pub const ALL: [Self; 4] = [Self::Charge, Self::Strike, Self::Guard, Self::Heavy];

    pub fn cost(self) -> u8 {
        match self {
            Self::Strike => 1,
            Self::Heavy => 3,
            _ => 0,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::Charge => "储能",
            Self::Strike => "普攻",
            Self::Guard => "防御",
            Self::Heavy => "重击",
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Fighter {
    pub device_id: String,
    pub name: String,
    pub online: bool,
    pub hero: Option<Hero>,
    pub hp: u8,
    pub energy: u8,
    pub progress: u8,
    pub locked: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Clash {
    pub round: u8,
    pub moves: [Move; 2],
    pub damage: [u8; 2], // dealt, indexed by attacker
    pub passive: [bool; 2],
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DuelView {
    pub match_id: u32,
    pub practice: bool,
    pub players: [Fighter; 2],
    pub round: u8, // 0 = blind draft
    pub own_move: Option<Move>,
    pub last: Option<Clash>,
    pub result: Option<String>,
    pub log: Vec<LogEntry>,
}
