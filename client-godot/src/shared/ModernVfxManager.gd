class_name ModernVfxManager
extends Node3D
## Modern High-Resolution Non-Pixel 3D VFX + Object Pool (Spec Sections 3.6 & 5.2).
## Creates authentic "crisp pixel architecture + smooth modern HD particles" visual tension:
## - Outside rainy urban window streaks (GPUParticles3D)
## - Floating warm tavern dust / craft beer mist (GPUParticles3D)
## - Object-pooled party confetti & neon spark bursts wired cleanly to LightPool!

var _light_pool: LightPool = null
var _burst_pool: ObjectPool = null
var _active_bursts: Array[Dictionary] = []


func setup(light_pool: LightPool) -> void:
	_light_pool = light_pool
	_spawn_ambient_rain_windows()
	_spawn_ambient_tavern_mist()

	# Prewarm 16 reusable GPUParticles3D burst rigs -> ZERO runtime allocations/GC!
	_burst_pool = ObjectPool.new(
		func(): return _create_burst_emitter(),
		func(node: GPUParticles3D):
			node.emitting = false
			node.visible = false,
		16,
		24
	)


func _create_burst_emitter() -> GPUParticles3D:
	var p := GPUParticles3D.new()
	p.one_shot = true
	p.explosiveness = 0.92
	p.amount = 28
	p.lifetime = 0.85
	p.emitting = false
	p.visible = false

	var pm := ParticleProcessMaterial.new()
	pm.direction = Vector3(0.0, 1.0, 0.0)
	pm.spread = 65.0
	pm.initial_velocity_min = 2.4
	pm.initial_velocity_max = 5.6
	pm.gravity = Vector3(0.0, -8.5, 0.0)
	pm.damping_min = 0.8
	pm.damping_max = 1.6
	pm.scale_min = 0.6
	pm.scale_max = 1.25
	pm.angular_velocity_min = -180.0
	pm.angular_velocity_max = 180.0
	p.process_material = pm

	# Tight clipped quad mesh (zero wasted transparent overdraw, crisp modern confetti/spark!)
	var quad := QuadMesh.new()
	quad.size = Vector2(0.09, 0.09)
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	mat.vertex_color_use_as_albedo = true
	mat.emission_enabled = true
	mat.emission = Color.WHITE
	mat.emission_energy_multiplier = 1.75 # HDR emissive triggers crisp high-threshold Bloom!
	quad.material = mat
	p.draw_pass_1 = quad

	add_child(p)
	return p


func _spawn_ambient_rain_windows() -> void:
	# Crisp modern rain streaks visible through left & right urban night windows (Layer 4)
	for side in [-1.0, 1.0]:
		var rain := GPUParticles3D.new()
		rain.name = "UrbanRain_%s" % ("L" if side < 0 else "R")
		rain.amount = 48
		rain.lifetime = 1.25
		rain.position = Vector3(side * 9.3, 4.2, 0.0)

		var pm := ParticleProcessMaterial.new()
		pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
		pm.emission_box_extents = Vector3(0.15, 0.4, 2.8)
		pm.direction = Vector3(0.0, -1.0, 0.0)
		pm.spread = 4.0
		pm.initial_velocity_min = 4.8
		pm.initial_velocity_max = 6.5
		pm.gravity = Vector3(0.0, -3.5, 0.0)
		pm.color = Color(0.56, 0.80, 1.0, 0.42)
		rain.process_material = pm

		var streak := QuadMesh.new()
		streak.size = Vector2(0.025, 0.38)
		var mat := StandardMaterial3D.new()
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.albedo_color = Color(0.62, 0.85, 1.0, 0.36)
		mat.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
		streak.material = mat
		rain.draw_pass_1 = streak
		add_child(rain)


func _spawn_ambient_tavern_mist() -> void:
	# Warm glowing rising tavern embers & golden candle fireflies drifting through swaying light shafts!
	var embers := GPUParticles3D.new()
	embers.name = "TavernGlowingEmbers"
	embers.amount = 64
	embers.lifetime = 4.2
	embers.position = Vector3(0.0, 0.9, -0.6)

	var pm := ParticleProcessMaterial.new()
	pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	pm.emission_box_extents = Vector3(7.6, 1.2, 3.8)
	pm.direction = Vector3(0.18, 1.0, 0.05)
	pm.spread = 38.0
	pm.initial_velocity_min = 0.22
	pm.initial_velocity_max = 0.55
	pm.gravity = Vector3(0.0, 0.08, 0.0)
	pm.scale_min = 0.65
	pm.scale_max = 1.45
	pm.color = Color(1.0, 0.72, 0.28, 0.85)
	embers.process_material = pm

	var mote := QuadMesh.new()
	mote.size = Vector2(0.055, 0.055)
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	mat.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	mat.albedo_color = Color(1.0, 0.76, 0.34, 0.85)
	mat.emission_enabled = true
	mat.emission = Color(1.0, 0.68, 0.22)
	mat.emission_energy_multiplier = 2.4
	mote.material = mat
	embers.draw_pass_1 = mote
	add_child(embers)


func spawn_party_burst(world_pos: Vector3, accent_color: Color, is_dash: bool = false) -> void:
	if _burst_pool == null:
		return
	var p := _burst_pool.acquire() as GPUParticles3D
	p.global_position = world_pos + Vector3(0.0, 0.45 if is_dash else 1.05, 0.0)
	p.amount = 14 if is_dash else 28
	var pm := p.process_material as ParticleProcessMaterial
	if pm != null:
		pm.color = accent_color
	var quad := p.draw_pass_1 as QuadMesh
	if quad != null and quad.material is StandardMaterial3D:
		var m := quad.material as StandardMaterial3D
		m.albedo_color = accent_color
		m.emission = accent_color
		m.emission_energy_multiplier = 1.65 if is_dash else 2.05

	p.visible = true
	p.restart()
	p.emitting = true
	_active_bursts.append({"node": p, "ttl": 0.95})

	# Request a pooled dynamic flash light (if pool is full, gracefully stays emissive-only!)
	if _light_pool != null:
		_light_pool.request_flash(
			world_pos + Vector3(0.0, 1.2, 0.2),
			accent_color,
			1.6 if is_dash else 2.8,
			4.5 if is_dash else 6.0,
			0.26 if is_dash else 0.42,
			1 if is_dash else 2
		)


func _process(delta: float) -> void:
	for i in range(_active_bursts.size() - 1, -1, -1):
		_active_bursts[i]["ttl"] -= delta
		if _active_bursts[i]["ttl"] <= 0.0:
			var node: GPUParticles3D = _active_bursts[i]["node"]
			_active_bursts.remove_at(i)
			_burst_pool.release(node)


func get_active_burst_count() -> int:
	return _active_bursts.size()


func get_pool_total() -> int:
	return _burst_pool.total_count() if _burst_pool != null else 0
