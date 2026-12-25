class_name LightPool
extends Node3D
## Global Dynamic Point Light Pool (Spec Section 5.2 & QA Redline #4).
## Hard-caps simultaneous real-time dynamic OmniLight3D nodes to <= 4-6 slots.
## Effects exceeding the cap gracefully fall back to emissive-only particles.

class LightSlot:
	var light: OmniLight3D
	var active: bool = false
	var priority: int = 0
	var elapsed: float = 0.0
	var duration: float = 0.0
	var peak_energy: float = 0.0
	var tag: String = ""

var _slots: Array[LightSlot] = []
var _budget: int = 4


func setup(pool_size: int = 4) -> void:
	_budget = clampi(pool_size, 1, AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX)
	for child in get_children():
		child.queue_free()
	_slots.clear()

	for i in range(AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX):
		var omni := OmniLight3D.new()
		omni.name = "PooledOmniLight_%d" % i
		omni.shadow_enabled = false  # CRITICAL: NEVER enable 6-face CubeMap shadow on dynamic point lights!
		omni.visible = false
		omni.light_energy = 0.0
		omni.omni_attenuation = 1.6
		add_child(omni)

		var slot := LightSlot.new()
		slot.light = omni
		_slots.append(slot)


func set_budget(new_budget: int) -> void:
	_budget = clampi(new_budget, 1, AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX)
	for i in range(_budget, _slots.size()):
		_deactivate_slot(_slots[i])


func request_flash(
	world_pos: Vector3,
	color: Color,
	peak_energy: float,
	omni_range: float,
	duration: float,
	priority: int = 1,
	tag: String = ""
) -> bool:
	var chosen: LightSlot = _find_slot(priority, tag)
	if chosen == null:
		return false

	chosen.active = true
	chosen.priority = priority
	chosen.elapsed = 0.0
	chosen.duration = maxf(0.05, duration)
	chosen.peak_energy = peak_energy
	chosen.tag = tag
	chosen.light.global_position = world_pos
	chosen.light.light_color = color
	chosen.light.light_energy = peak_energy
	chosen.light.omni_range = omni_range
	chosen.light.visible = true
	return true


func set_ambient_pulse(
	slot_tag: String,
	world_pos: Vector3,
	color: Color,
	energy: float,
	omni_range: float,
	priority: int = 0
) -> bool:
	return request_flash(world_pos, color, energy, omni_range, 0.25, priority, slot_tag)


func _find_slot(priority: int, tag: String) -> LightSlot:
	# Reuse existing slot with same tag (e.g., TV flicker or DJ booth pulse)
	if not tag.is_empty():
		for i in range(_budget):
			if _slots[i].active and _slots[i].tag == tag:
				return _slots[i]
	# Find an inactive slot within current budget
	for i in range(_budget):
		if not _slots[i].active:
			return _slots[i]
	# Evict lowest-priority slot if requester has strictly higher priority
	var victim: LightSlot = null
	for i in range(_budget):
		var s := _slots[i]
		if s.priority < priority:
			if victim == null or s.priority < victim.priority or s.elapsed > victim.elapsed:
				victim = s
	return victim


func _deactivate_slot(slot: LightSlot) -> void:
	slot.active = false
	slot.priority = 0
	slot.tag = ""
	slot.light.visible = false
	slot.light.light_energy = 0.0


func _process(delta: float) -> void:
	for i in range(_budget):
		var s := _slots[i]
		if not s.active:
			continue
		s.elapsed += delta
		if s.elapsed >= s.duration:
			_deactivate_slot(s)
		else:
			var t := 1.0 - (s.elapsed / s.duration)
			s.light.light_energy = s.peak_energy * (t * t)


func get_active_count() -> int:
	var n := 0
	for i in range(_budget):
		if _slots[i].active:
			n += 1
	return n


func get_budget() -> int:
	return _budget
