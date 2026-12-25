extends Node
## 3-Tier Adaptive Quality Preset Manager (Spec Section 5.2).
## HIGH: Alpha-cutout pixel shadows, Physical DoF, ACES Glow, 4x MSAA, 4 dynamic lights.
## MEDIUM: Alpha-cutout shadows, gentle DoF, ACES Glow, 2x MSAA, 4 dynamic lights.
## PERFORMANCE: Blob floor shadows (zero shadow pass for sprites), DoF OFF, light Bloom, MSAA OFF, 2 dynamic lights.

enum Tier { HIGH = 0, MEDIUM = 1, PERFORMANCE = 2 }

signal quality_changed(tier: int)

const TIER_NAMES: Array[String] = ["高画质 (High)", "均衡 (Medium)", "流畅 (Performance)"]

var current_tier: int = Tier.HIGH


func get_tier_name() -> String:
	return TIER_NAMES[clampi(current_tier, 0, TIER_NAMES.size() - 1)]


func set_tier(tier: int) -> void:
	current_tier = clampi(tier, Tier.HIGH, Tier.PERFORMANCE)
	_apply_viewport_settings()
	quality_changed.emit(current_tier)


func cycle_tier() -> int:
	set_tier((current_tier + 1) % 3)
	return current_tier


func use_realtime_sprite_shadows() -> bool:
	return current_tier != Tier.PERFORMANCE


func use_dof() -> bool:
	return current_tier != Tier.PERFORMANCE


func get_dynamic_light_budget() -> int:
	return 2 if current_tier == Tier.PERFORMANCE else AppConstants.DYNAMIC_LIGHT_POOL_DEFAULT


func apply_to_environment(env: Environment, cam_attr: CameraAttributesPractical) -> void:
	if env != null:
		env.tonemap_mode = Environment.TONE_MAPPER_ACES
		env.glow_enabled = true
		env.glow_hdr_threshold = 1.25
		match current_tier:
			Tier.HIGH:
				env.glow_intensity = 0.45
				env.glow_bloom = 0.08
				env.ssao_enabled = false # Baked UV2 AO replaces expensive real-time SSAO!
			Tier.MEDIUM:
				env.glow_intensity = 0.38
				env.glow_bloom = 0.06
				env.ssao_enabled = false
			Tier.PERFORMANCE:
				env.glow_intensity = 0.28
				env.glow_bloom = 0.03
				env.ssao_enabled = false

	if cam_attr != null:
		match current_tier:
			Tier.HIGH:
				cam_attr.dof_blur_far_enabled = true
				cam_attr.dof_blur_near_enabled = true
				cam_attr.dof_blur_amount = 0.08
			Tier.MEDIUM:
				cam_attr.dof_blur_far_enabled = true
				cam_attr.dof_blur_near_enabled = false
				cam_attr.dof_blur_amount = 0.055
			Tier.PERFORMANCE:
				cam_attr.dof_blur_far_enabled = false
				cam_attr.dof_blur_near_enabled = false
				cam_attr.dof_blur_amount = 0.0


func _apply_viewport_settings() -> void:
	var vp := get_viewport()
	if vp == null:
		return
	match current_tier:
		Tier.HIGH:
			vp.msaa_3d = Viewport.MSAA_4X
			vp.scaling_3d_scale = 1.0
		Tier.MEDIUM:
			vp.msaa_3d = Viewport.MSAA_2X
			vp.scaling_3d_scale = 1.0
		Tier.PERFORMANCE:
			vp.msaa_3d = Viewport.MSAA_DISABLED
			vp.scaling_3d_scale = 0.85
