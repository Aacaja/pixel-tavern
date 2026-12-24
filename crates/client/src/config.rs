use std::env;
use std::fs;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};

pub const DEFAULT_SERVER: &str = match option_env!("PIXEL_TAVERN_SERVER") {
    Some(s) if !s.is_empty() => s,
    _ => "127.0.0.1:7777",
};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LocalConfig {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub server_addr: String,
    pub room_id: String,
    pub muted: bool,
    pub configured: bool,
}

impl LocalConfig {
    pub fn load() -> Self {
        let path = config_path();
        if let Ok(raw) = fs::read_to_string(&path) {
            if let Ok(mut cfg) = serde_json::from_str::<LocalConfig>(&raw) {
                if cfg.device_id.trim().is_empty() {
                    cfg.device_id = generate_device_id();
                }
                if cfg.server_addr.trim().is_empty() {
                    cfg.server_addr = DEFAULT_SERVER.to_string();
                }
                if cfg.room_id.trim().is_empty() {
                    cfg.room_id = "tavern".to_string();
                }
                return cfg;
            }
        }
        Self {
            device_id: generate_device_id(),
            name: String::new(),
            avatar: 0,
            server_addr: DEFAULT_SERVER.to_string(),
            room_id: "tavern".to_string(),
            muted: false,
            configured: false,
        }
    }

    #[allow(dead_code)]
    pub fn save(&self) {
        let path = config_path();
        if let Some(parent) = path.parent() {
            let _ = fs::create_dir_all(parent);
        }
        if let Ok(json) = serde_json::to_string_pretty(self) {
            let _ = fs::write(path, json);
        }
    }
}

fn config_path() -> PathBuf {
    // Allow portable config right beside the executable (great for Windows friends!).
    if let Ok(exe) = env::current_exe() {
        if let Some(dir) = exe.parent() {
            let portable = dir.join("queue-profile.json");
            let legacy = dir.join("pixel-tavern-profile.json");
            if portable.exists() {
                return portable;
            }
            if legacy.exists() {
                return legacy;
            }
            if can_write_dir(dir) {
                return portable;
            }
        }
    }
    if let Some(app_data) = env::var_os("APPDATA") {
        return PathBuf::from(app_data)
            .join("PixelTavern")
            .join("profile.json");
    }
    if let Some(home) = env::var_os("HOME") {
        return PathBuf::from(home)
            .join(".config")
            .join("pixel-tavern")
            .join("profile.json");
    }
    PathBuf::from("pixel-tavern-profile.json")
}

fn can_write_dir(dir: &std::path::Path) -> bool {
    let probe = dir.join(".pt_write_probe");
    if fs::write(&probe, b"1").is_ok() {
        let _ = fs::remove_file(probe);
        true
    } else {
        false
    }
}

fn generate_device_id() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos() as u64)
        .unwrap_or(0x5A5A_1234_9876_CAFE);
    let pid = std::process::id() as u64;
    let mut x = nanos ^ (pid.wrapping_mul(0x9E37_79B9_7F4A_7C15));
    let mut next = || {
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        x
    };
    format!("dev-{:08x}{:08x}", next() as u32, next() as u32)
}
