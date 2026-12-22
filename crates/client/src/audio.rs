/// Zero-dependency procedural 8-bit chiptune SFX synthesizer!
/// Generates crisp retro WAV buffers in RAM (~60 KB total) and plays asynchronously
/// via native Win32 winmm (Windows) or afplay (macOS), adding 0 external audio crates.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Sfx {
    Select,
    Deal,
    Play,
    Challenge,
    Click,
    Bang,
    Victory,
}

pub struct SoundBank {
    pub muted: bool,
    select_wav: Vec<u8>,
    deal_wav: Vec<u8>,
    play_wav: Vec<u8>,
    challenge_wav: Vec<u8>,
    click_wav: Vec<u8>,
    bang_wav: Vec<u8>,
    victory_wav: Vec<u8>,
}

impl SoundBank {
    pub fn new(muted: bool) -> Self {
        Self {
            muted,
            select_wav: synth_tone_seq(&[(720.0, 28, Wave::Square, 0.22)]),
            deal_wav: synth_tone_seq(&[
                (440.0, 35, Wave::Square, 0.22),
                (587.0, 35, Wave::Square, 0.22),
                (784.0, 50, Wave::Square, 0.25),
            ]),
            play_wav: synth_tone_seq(&[
                (210.0, 40, Wave::Square, 0.30),
                (150.0, 45, Wave::Noise, 0.22),
            ]),
            challenge_wav: synth_tone_seq(&[
                (620.0, 70, Wave::Square, 0.30),
                (420.0, 60, Wave::Square, 0.28),
                (820.0, 120, Wave::Square, 0.32),
            ]),
            click_wav: synth_tone_seq(&[
                (1400.0, 22, Wave::Noise, 0.28),
                (0.0, 55, Wave::Square, 0.0),
                (520.0, 50, Wave::Square, 0.22),
                (660.0, 75, Wave::Square, 0.22),
            ]),
            bang_wav: synth_bang(),
            victory_wav: synth_tone_seq(&[
                (523.25, 70, Wave::Square, 0.26),
                (659.25, 70, Wave::Square, 0.26),
                (783.99, 70, Wave::Square, 0.28),
                (1046.5, 180, Wave::Square, 0.30),
            ]),
        }
    }

    pub fn play(&self, sfx: Sfx) {
        if self.muted {
            return;
        }
        let buf = match sfx {
            Sfx::Select => &self.select_wav,
            Sfx::Deal => &self.deal_wav,
            Sfx::Play => &self.play_wav,
            Sfx::Challenge => &self.challenge_wav,
            Sfx::Click => &self.click_wav,
            Sfx::Bang => &self.bang_wav,
            Sfx::Victory => &self.victory_wav,
        };
        play_wav_async(sfx, buf);
    }
}

#[derive(Clone, Copy)]
enum Wave {
    Square,
    Noise,
}

const SAMPLE_RATE: u32 = 16000;

fn synth_tone_seq(notes: &[(f32, u32, Wave, f32)]) -> Vec<u8> {
    let mut pcm: Vec<i16> = Vec::new();
    let mut lfsr: u32 = 0xACE1_BEEF;
    for &(freq, ms, wave, amp) in notes {
        let count = (SAMPLE_RATE * ms / 1000) as usize;
        for i in 0..count {
            let t = i as f32 / SAMPLE_RATE as f32;
            let env = 1.0 - (i as f32 / count.max(1) as f32) * 0.7;
            let sample = if freq <= 0.0 && matches!(wave, Wave::Square) {
                0.0
            } else {
                match wave {
                    Wave::Square => {
                        if (t * freq * std::f32::consts::TAU).sin() >= 0.0 {
                            1.0
                        } else {
                            -1.0
                        }
                    }
                    Wave::Noise => {
                        lfsr ^= lfsr << 13;
                        lfsr ^= lfsr >> 17;
                        lfsr ^= lfsr << 5;
                        ((lfsr & 0xFFFF) as f32 / 32768.0) - 1.0
                    }
                }
            };
            pcm.push((sample * amp * env * 28000.0) as i16);
        }
    }
    encode_wav(&pcm)
}

fn synth_bang() -> Vec<u8> {
    let count = (SAMPLE_RATE * 340 / 1000) as usize;
    let mut pcm = Vec::with_capacity(count);
    let mut lfsr: u32 = 0xDEAD_BEEF;
    for i in 0..count {
        let prog = i as f32 / count as f32;
        let env = (1.0 - prog).powf(2.2);
        lfsr ^= lfsr << 13;
        lfsr ^= lfsr >> 17;
        lfsr ^= lfsr << 5;
        let noise = ((lfsr & 0xFFFF) as f32 / 32768.0) - 1.0;
        let punch_freq = 160.0 * (1.0 - prog * 0.75);
        let punch = ((i as f32 / SAMPLE_RATE as f32) * punch_freq * std::f32::consts::TAU).sin();
        let s = (noise * 0.72 + punch * 0.45) * env * 0.42;
        pcm.push((s * 30000.0).clamp(-32000.0, 32000.0) as i16);
    }
    encode_wav(&pcm)
}

fn encode_wav(samples: &[i16]) -> Vec<u8> {
    let data_bytes = (samples.len() * 2) as u32;
    let mut out = Vec::with_capacity(44 + data_bytes as usize);
    out.extend_from_slice(b"RIFF");
    out.extend_from_slice(&(36 + data_bytes).to_le_bytes());
    out.extend_from_slice(b"WAVE");
    out.extend_from_slice(b"fmt ");
    out.extend_from_slice(&16u32.to_le_bytes());
    out.extend_from_slice(&1u16.to_le_bytes()); // PCM
    out.extend_from_slice(&1u16.to_le_bytes()); // mono
    out.extend_from_slice(&SAMPLE_RATE.to_le_bytes());
    out.extend_from_slice(&(SAMPLE_RATE * 2).to_le_bytes());
    out.extend_from_slice(&2u16.to_le_bytes());
    out.extend_from_slice(&16u16.to_le_bytes());
    out.extend_from_slice(b"data");
    out.extend_from_slice(&data_bytes.to_le_bytes());
    for &s in samples {
        out.extend_from_slice(&s.to_le_bytes());
    }
    out
}

#[cfg(target_os = "windows")]
fn play_wav_async(_sfx: Sfx, wav: &[u8]) {
    #[link(name = "winmm")]
    extern "system" {
        fn PlaySoundA(psz_sound: *const u8, hmod: *const std::ffi::c_void, fdw_sound: u32) -> i32;
    }
    const SND_ASYNC: u32 = 0x0001;
    const SND_NODEFAULT: u32 = 0x0002;
    const SND_MEMORY: u32 = 0x0004;
    unsafe {
        PlaySoundA(
            wav.as_ptr(),
            std::ptr::null(),
            SND_MEMORY | SND_ASYNC | SND_NODEFAULT,
        );
    }
}

#[cfg(target_os = "macos")]
fn play_wav_async(sfx: Sfx, wav: &[u8]) {
    let tag = match sfx {
        Sfx::Select => "sel",
        Sfx::Deal => "deal",
        Sfx::Play => "play",
        Sfx::Challenge => "chal",
        Sfx::Click => "click",
        Sfx::Bang => "bang",
        Sfx::Victory => "win",
    };
    let path = std::env::temp_dir().join(format!("pixel_tavern_{tag}.wav"));
    if !path.exists() {
        let _ = std::fs::write(&path, wav);
    }
    let _ = std::process::Command::new("afplay")
        .arg(&path)
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .spawn();
}

#[cfg(not(any(target_os = "windows", target_os = "macos")))]
fn play_wav_async(_sfx: Sfx, _wav: &[u8]) {}
