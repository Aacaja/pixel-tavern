extends Node
## Persistent Core — Global Presentation Bus (Spec Sections 3.5, 3.6, 3.7 & 7.1).
## Orchestrates camera trauma shake, hit-stop, grayscale readability check (F4),
## and 0.8s modern geometric fast-wipe transitions between pluggable scenes.

signal grayscale_toggled(enabled: bool)
signal wipe_progress_changed(progress: float)

var trauma: float = 0.0
var hit_stop_timer: float = 0.0
var grayscale_enabled: bool = false
var _wipe_running: bool = false


func add_trauma(amount: float) -> void:
	trauma = clampf(trauma + amount, 0.0, 1.0)


func trigger_hit_stop(duration_sec: float = 0.045) -> void:
	hit_stop_timer = maxf(hit_stop_timer, clampf(duration_sec, 0.015, 0.09))


func toggle_grayscale() -> bool:
	grayscale_enabled = not grayscale_enabled
	grayscale_toggled.emit(grayscale_enabled)
	return grayscale_enabled


func is_hit_stopped() -> bool:
	return hit_stop_timer > 0.0


func sample_camera_shake_offset() -> Vector2:
	var s := trauma * trauma
	if s <= 0.001:
		return Vector2.ZERO
	return Vector2(randf_range(-1.0, 1.0), randf_range(-1.0, 1.0)) * s * 0.22


func play_geometric_wipe(on_midpoint: Callable = Callable(), total_duration: float = 0.78) -> void:
	if _wipe_running:
		return
	TavernAudioBus.play_sfx("wipe", 0.04)
	_wipe_running = true
	var half := total_duration * 0.46
	var hold := total_duration * 0.08
	var tw := create_tween()
	tw.tween_method(_emit_wipe, 0.0, 1.0, half).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
	tw.tween_callback(func():
		if on_midpoint.is_valid():
			on_midpoint.call()
	)
	tw.tween_interval(hold)
	tw.tween_method(_emit_wipe, 1.0, 0.0, half).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_callback(func():
		_wipe_running = false
	)


func _emit_wipe(v: float) -> void:
	wipe_progress_changed.emit(v)


func _process(delta: float) -> void:
	if trauma > 0.0:
		trauma = maxf(0.0, trauma - delta * 2.2)
	if hit_stop_timer > 0.0:
		hit_stop_timer = maxf(0.0, hit_stop_timer - delta)
