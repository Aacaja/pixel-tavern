use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use protocol::{AVATAR_COUNT, LeaderboardEntry, PlayerRecord, PlayerStats, StatDelta};
use serde::{Deserialize, Serialize};

#[derive(Debug, Default, Serialize, Deserialize)]
struct StoreFile {
    players: HashMap<String, PlayerRecord>,
}

/// Ultra-lightweight persistent storage backed by an atomic JSON file.
/// Zero C dependencies, tiny binary footprint, safe against container restarts.
pub struct Storage {
    path: PathBuf,
    data: StoreFile,
}

impl Storage {
    pub fn open(data_dir: impl AsRef<Path>) -> Self {
        let dir = data_dir.as_ref();
        let _ = fs::create_dir_all(dir);
        let path = dir.join("tavern_stats.json");
        let data = match fs::read_to_string(&path) {
            Ok(raw) => serde_json::from_str::<StoreFile>(&raw).unwrap_or_default(),
            Err(_) => StoreFile::default(),
        };
        Self { path, data }
    }

    pub fn upsert_profile(&mut self, device_id: &str, name: &str, avatar: u8) -> PlayerRecord {
        let clean_name = sanitize_name(name);
        let clean_avatar = avatar % AVATAR_COUNT;
        let rec = self
            .data
            .players
            .entry(device_id.to_string())
            .or_insert_with(|| PlayerRecord {
                device_id: device_id.to_string(),
                name: clean_name.clone(),
                avatar: clean_avatar,
                stats: PlayerStats::default(),
            });
        rec.name = clean_name;
        rec.avatar = clean_avatar;
        let cloned = rec.clone();
        self.save();
        cloned
    }

    pub fn get(&self, device_id: &str) -> Option<&PlayerRecord> {
        self.data.players.get(device_id)
    }

    pub fn apply_deltas(&mut self, deltas: &[StatDelta]) {
        if deltas.is_empty() {
            return;
        }
        for delta in deltas {
            if let Some(rec) = self.data.players.get_mut(&delta.device_id) {
                delta.apply_to(&mut rec.stats);
            }
        }
        self.save();
    }

    pub fn leaderboard(&self, limit: usize) -> Vec<LeaderboardEntry> {
        let mut entries: Vec<LeaderboardEntry> = self
            .data
            .players
            .values()
            .map(|r| LeaderboardEntry {
                device_id: r.device_id.clone(),
                name: r.name.clone(),
                avatar: r.avatar,
                title: r.stats.title().to_string(),
                stats: r.stats.clone(),
            })
            .collect();

        entries.sort_by(|a, b| {
            b.stats
                .wins
                .cmp(&a.stats.wins)
                .then_with(|| b.stats.win_rate_pct().cmp(&a.stats.win_rate_pct()))
                .then_with(|| b.stats.games_played.cmp(&a.stats.games_played))
                .then_with(|| a.name.cmp(&b.name))
        });
        entries.truncate(limit);
        entries
    }

    fn save(&self) {
        let tmp_path = self.path.with_extension("json.tmp");
        if let Ok(json) = serde_json::to_string_pretty(&self.data) {
            if fs::write(&tmp_path, json).is_ok() {
                let _ = fs::rename(&tmp_path, &self.path);
            }
        }
    }
}

pub fn sanitize_name(raw: &str) -> String {
    let trimmed = raw.trim();
    let filtered: String = trimmed
        .chars()
        .filter(|c| !c.is_control())
        .take(12)
        .collect();
    if filtered.is_empty() {
        "神秘赌徒".to_string()
    } else {
        filtered
    }
}
