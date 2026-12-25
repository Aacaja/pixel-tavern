extends Node
## Zero-Dependency Procedural Tavern Audio Bus (Autoload Singleton).
## Synthesizes warm lo-fi fantasy tavern BGM tracks + crisp tactical party SFX into
## pre-baked PCM AudioStreamWAV buffers at startup -> ZERO external audio bloat & ZERO GC!
## Respects headless/dummy audio drivers cleanly without throwing errors.

const SAMPLE_RATE: int = 22050
const SFX_POOL_SIZE: int = 8

var muted: bool = false
var bgm_volume_db: float = -12.0
var sfx_volume_db: float = -6.0

var _bgm_player: AudioStreamPlayer
var _sfx_players: Array[AudioStreamPlayer] = []
var _sfx_cursor: int = 0
var _bgm_tracks: Array[AudioStreamWAV] = []
var _sfx_bank: Dictionary = {} # name -> AudioStreamWAV
var _current_track_idx: int = -1

signal mute_toggled(is_muted: bool)


func _ready() -> void:
	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.name = "TavernBgmPlayer"
	_bgm_player.volume_db = bgm_volume_db
	add_child(_bgm_player)

	for i in range(SFX_POOL_SIZE):
		var p := AudioStreamPlayer.new()
		p.name = "SfxVoice_%d" % i
		p.volume_db = sfx_volume_db
		add_child(p)
		_sfx_players.append(p)

	_bake_sfx_bank()
	_bake_bgm_tracks()
	play_bgm(0)


func toggle_mute() -> void:
	set_muted(not muted)


func set_muted(val: bool) -> void:
	muted = val
	if _bgm_player != null:
		_bgm_player.volume_db = -80.0 if muted else bgm_volume_db
	for p in _sfx_players:
		p.volume_db = -80.0 if muted else sfx_volume_db
	mute_toggled.emit(muted)


func play_bgm(track_idx: int) -> void:
	if _bgm_tracks.is_empty():
		return
	var idx := posmod(track_idx, _bgm_tracks.size())
	if idx == _current_track_idx and _bgm_player.playing:
		return
	_current_track_idx = idx
	_bgm_player.stream = _bgm_tracks[idx]
	_bgm_player.volume_db = -80.0 if muted else bgm_volume_db
	_bgm_player.play()


func play_sfx(sfx_name: String, pitch_jitter: float = 0.06, vol_offset_db: float = 0.0) -> void:
	if muted or not _sfx_bank.has(sfx_name):
		return
	var p := _sfx_players[_sfx_cursor]
	_sfx_cursor = (_sfx_cursor + 1) % _sfx_players.size()
	p.stream = _sfx_bank[sfx_name]
	p.pitch_scale = 1.0 + randf_range(-pitch_jitter, pitch_jitter)
	p.volume_db = sfx_volume_db + vol_offset_db
	p.play()


func get_sfx_names() -> Array:
	return _sfx_bank.keys()


func get_bgm_count() -> int:
	return _bgm_tracks.size()


func _make_wav(samples: PackedByteArray, loop: bool = false) -> AudioStreamWAV:
	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = SAMPLE_RATE
	wav.stereo = false
	wav.data = samples
	if loop:
		wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
		wav.loop_begin = 0
		wav.loop_end = samples.size() / 2
	return wav


func _write_i16(buf: PackedByteArray, idx: int, val_f: float) -> void:
	var s := int(clampf(val_f, -1.0, 1.0) * 32000.0)
	buf[idx * 2] = s & 0xFF
	buf[idx * 2 + 1] = (s >> 8) & 0xFF


func _bake_sfx_bank() -> void:
	# 1. Warm wooden tavern footstep tap (0.06s)
	_sfx_bank["step"] = _synth_tone_sweep(0.055, 190.0, 82.0, 0.28, 0.35)
	# 2. Crisp dash whoosh (0.14s)
	_sfx_bank["dash"] = _synth_tone_sweep(0.14, 320.0, 740.0, 0.32, 0.55)
	# 3. Mug throw swoosh (0.13s)
	_sfx_bank["throw"] = _synth_tone_sweep(0.13, 460.0, 220.0, 0.34, 0.25)
	# 4. Comedic wooden bonk / keg kick (0.12s)
	_sfx_bank["bonk"] = _synth_tone_sweep(0.12, 280.0, 110.0, 0.55, 0.15)
	# 5. Cheer / tavern mug clink chord (0.26s)
	_sfx_bank["cheer"] = _synth_arpeggio([523.25, 659.25, 783.99, 1046.5], 0.055, 0.34)
	# 6. Countdown tick (0.09s)
	_sfx_bank["tick"] = _synth_tone_sweep(0.085, 880.0, 860.0, 0.30, 0.0)
	# 7. Go / Start horn (0.28s)
	_sfx_bank["go"] = _synth_arpeggio([587.33, 880.0, 1174.66], 0.075, 0.42)
	# 8. Fever alarm sting (0.34s)
	_sfx_bank["fever"] = _synth_arpeggio([440.0, 622.25, 880.0, 622.25], 0.07, 0.44)
	# 9. Laser zap / blast (0.22s)
	_sfx_bank["laser"] = _synth_tone_sweep(0.22, 960.0, 140.0, 0.44, 0.45)
	# 10. Geometric wipe swoosh (0.20s)
	_sfx_bank["wipe"] = _synth_tone_sweep(0.20, 240.0, 560.0, 0.26, 0.48)
	# 11. Victory fanfare (0.55s)
	_sfx_bank["victory"] = _synth_arpeggio([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.095, 0.42)


func _synth_tone_sweep(dur: float, f0: float, f1: float, amp: float, noise_mix: float) -> AudioStreamWAV:
	var n := maxi(64, int(dur * SAMPLE_RATE))
	var buf := PackedByteArray()
	buf.resize(n * 2)
	var phase := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = int(f0 * 17.0 + f1)
	for i in range(n):
		var t := float(i) / float(n)
		var env := sin(minf(1.0, t * 14.0) * PI * 0.5) * pow(1.0 - t, 1.7)
		var freq := lerpf(f0, f1, t)
		phase += TAU * freq / float(SAMPLE_RATE)
		var tone := sin(phase) * 0.72 + sin(phase * 2.0) * 0.28
		var nz := rng.randf_range(-1.0, 1.0) * noise_mix
		_write_i16(buf, i, (tone * (1.0 - noise_mix * 0.5) + nz) * env * amp)
	return _make_wav(buf, false)


func _synth_arpeggio(freqs: Array, note_dur: float, amp: float) -> AudioStreamWAV:
	var note_n := maxi(64, int(note_dur * SAMPLE_RATE))
	var total := note_n * freqs.size()
	var buf := PackedByteArray()
	buf.resize(total * 2)
	for ni in range(freqs.size()):
		var f: float = float(freqs[ni])
		for i in range(note_n):
			var t := float(i) / float(note_n)
			var env := minf(1.0, t * 16.0) * pow(1.0 - t, 1.35)
			var s := (sin(TAU * f * float(i) / float(SAMPLE_RATE)) * 0.75 + sin(TAU * f * 2.0 * float(i) / float(SAMPLE_RATE)) * 0.25) * env * amp
			_write_i16(buf, ni * note_n + i, s)
	return _make_wav(buf, false)


func _bake_bgm_tracks() -> void:
	# 4 cozy seamless 4-second procedural tavern loops (1 per DJ mood + Fever!)
	var patterns: Array = [
		# 0: Neon Craft Lo-Fi (warm cozy D-minor / F-major lute pluck loop)
		{"notes": [293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 329.63, 392.00, 493.88, 440.00, 349.23, 329.63, 293.66, 349.23, 392.00, 329.63], "bass": [146.83, 174.61, 130.81, 164.81], "bpm": 120.0},
		# 1: Midnight Synth Drive (cool moonlit pentatonic pulse)
		{"notes": [261.63, 311.13, 392.00, 466.16, 523.25, 466.16, 392.00, 311.13, 233.08, 293.66, 349.23, 466.16, 392.00, 349.23, 311.13, 261.63], "bass": [130.81, 130.81, 116.54, 155.56], "bpm": 128.0},
		# 2: Amber Taproom Groove (bouncy medieval-fantasy tavern waltz!)
		{"notes": [392.00, 493.88, 587.33, 659.25, 587.33, 493.88, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00, 440.00, 493.88, 587.33], "bass": [196.00, 146.83, 164.81, 146.83], "bpm": 134.0},
		# 3: Hyper Fever Electro (high-energy party sprint!)
		{"notes": [440.00, 523.25, 659.25, 880.00, 659.25, 523.25, 587.33, 698.46, 880.00, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 880.00], "bass": [220.00, 174.61, 196.00, 164.81], "bpm": 152.0},
	]
	_bgm_tracks.clear()
	for pat in patterns:
		var notes: Array = pat["notes"]
		var bass: Array = pat["bass"]
		var step_s: float = 30.0 / float(pat["bpm"])
		var step_n := maxi(128, int(step_s * SAMPLE_RATE))
		var total := step_n * notes.size()
		var buf := PackedByteArray()
		buf.resize(total * 2)
		for i in range(total):
			var st := i / step_n
			var local_i := i % step_n
			var lt := float(local_i) / float(step_n)
			var f: float = float(notes[st % notes.size()])
			var bf: float = float(bass[(st / 4) % bass.size()])
			var pluck_env := minf(1.0, lt * 22.0) * pow(1.0 - lt, 2.2)
			var bass_env := 0.65 + 0.35 * cos(lt * TAU)
			var t_sec := float(i) / float(SAMPLE_RATE)
			var mel := (sin(TAU * f * t_sec) * 0.68 + sin(TAU * f * 2.0 * t_sec) * 0.22 + sin(TAU * f * 3.0 * t_sec) * 0.10) * pluck_env * 0.24
			var low := sin(TAU * bf * t_sec) * bass_env * 0.18
			_write_i16(buf, i, mel + low)
		_bgm_tracks.append(_make_wav(buf, true))
