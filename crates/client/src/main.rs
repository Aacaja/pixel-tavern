#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod config;

use std::env;
use std::fs;
use std::path::PathBuf;

use tao::dpi::LogicalSize;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoop};
use tao::window::{Theme, WindowBuilder};
use wry::{WebContext, WebViewBuilder};

use crate::config::LocalConfig;

fn normalize_server_host(raw: &str) -> String {
    let trimmed = raw
        .trim()
        .trim_start_matches("http://")
        .trim_start_matches("https://")
        .trim_start_matches("ws://")
        .trim_start_matches("wss://")
        .trim_end_matches('/');
    if trimmed.is_empty() {
        config::DEFAULT_SERVER.to_string()
    } else {
        trimmed.to_string()
    }
}

fn server_url_from_host(host: &str) -> String {
    format!("http://{}/", normalize_server_host(host))
}

fn webview_data_dir() -> PathBuf {
    if let Some(app_data) = env::var_os("LOCALAPPDATA").or_else(|| env::var_os("APPDATA")) {
        return PathBuf::from(app_data).join("Queue").join("webview2");
    }
    if let Some(home) = env::var_os("HOME") {
        return PathBuf::from(home)
            .join(".config")
            .join("queue")
            .join("webview");
    }
    env::temp_dir().join("queue-webview")
}

/// Injects desktop app flag, default server host, and one-time migration of legacy v1
/// `Queue.exe` profile (`device_id`, `name`, `avatar`, `room_id`) so lifetime stats carry over.
fn build_init_script(host: &str, cfg: &LocalConfig) -> String {
    let host_json = serde_json::to_string(host).unwrap_or_else(|_| "\"127.0.0.1:7777\"".into());
    let dev_json = serde_json::to_string(&cfg.device_id).unwrap_or_else(|_| "\"\"".into());
    let name_json = serde_json::to_string(&cfg.name).unwrap_or_else(|_| "\"\"".into());
    let room_json = serde_json::to_string(&cfg.room_id).unwrap_or_else(|_| "\"tavern\"".into());
    let migrate = cfg.configured && !cfg.name.trim().is_empty();

    format!(
        r#"(function() {{
  window.__QUEUE_DESKTOP_APP__ = true;
  window.__QUEUE_DEFAULT_HOST__ = {host_json};
  try {{
    if ({migrate} && !localStorage.getItem('queue_device_id')) {{
      localStorage.setItem('queue_device_id', {dev_json});
      localStorage.setItem('queue_name', {name_json});
      localStorage.setItem('queue_avatar', '{avatar}');
      localStorage.setItem('queue_room', {room_json});
      localStorage.setItem('queue_server', {host_json});
      localStorage.setItem('queue_configured', '1');
    }}
  }} catch (_) {{}}
}})();"#,
        avatar = cfg.avatar,
    )
}

fn main() -> wry::Result<()> {
    let cfg = LocalConfig::load();
    let arg_host = env::args().nth(1);
    let raw_host = arg_host.as_deref().unwrap_or(&cfg.server_addr);
    let host = normalize_server_host(raw_host);
    let url = server_url_from_host(&host);
    let init_script = build_init_script(&host, &cfg);

    let data_dir = webview_data_dir();
    let _ = fs::create_dir_all(&data_dir);

    let event_loop = EventLoop::new();
    let window = WindowBuilder::new()
        .with_title("Queue — HD-2D 游戏大厅")
        .with_inner_size(LogicalSize::new(1280.0, 720.0))
        .with_min_inner_size(LogicalSize::new(960.0, 540.0))
        .with_theme(Some(Theme::Dark))
        .build(&event_loop)
        .expect("failed to create Queue window");

    let mut web_context = WebContext::new(Some(data_dir));
    let _webview = WebViewBuilder::new_with_web_context(&mut web_context)
        .with_url(&url)
        .with_background_color((11, 9, 13, 255))
        .with_autoplay(true)
        .with_devtools(cfg!(debug_assertions))
        .with_initialization_script(&init_script)
        .build(&window)?;

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        if let Event::WindowEvent {
            event: WindowEvent::CloseRequested,
            ..
        } = event
        {
            *control_flow = ControlFlow::Exit;
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_server_host_and_builds_url() {
        assert_eq!(
            normalize_server_host("http://example.com:7777/"),
            "example.com:7777"
        );
        assert_eq!(
            server_url_from_host("ws://example.com:7777"),
            "http://example.com:7777/"
        );
    }

    #[test]
    fn generates_legacy_profile_migration_script() {
        let cfg = LocalConfig {
            device_id: "dev-1234abcd".into(),
            name: "老王".into(),
            avatar: 2,
            server_addr: "example.com:7777".into(),
            room_id: "tavern".into(),
            muted: false,
            configured: true,
        };
        let js = build_init_script("example.com:7777", &cfg);
        assert!(js.contains("__QUEUE_DESKTOP_APP__ = true"));
        assert!(js.contains("dev-1234abcd"));
        assert!(js.contains("老王"));
    }
}
