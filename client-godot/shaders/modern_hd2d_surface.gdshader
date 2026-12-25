shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back, diffuse_burley, specular_schlick_ggx;

// ============================================================================
// Modern HD-2D Dual-UV Surface Shader (Spec Sections 3.3 & 4.1)
// - UV1 (TEXCOORD_0): Strict 32 px/m pixel-art PBR maps (Point / Nearest sampled!)
// - UV2 (TEXCOORD_1): Non-overlapping baked Lightmap + AO (Linear soft filtered!)
// - Receives real-time 1x DirectionalLight shadow, pooled dynamic OmniLights,
//   and ReflectionProbe cubemap reflections on polished terrazzo & brushed steel.
// ============================================================================

uniform sampler2D albedo_tex : source_color, filter_nearest, repeat_enable;
uniform sampler2D normal_tex : hint_normal, filter_nearest, repeat_enable;
uniform sampler2D roughness_tex : hint_default_white, filter_nearest, repeat_enable;
uniform sampler2D metallic_tex : hint_default_black, filter_nearest, repeat_enable;
uniform sampler2D emissive_tex : source_color, hint_default_black, filter_nearest, repeat_enable;
uniform sampler2D lightmap_tex : source_color, hint_default_white, filter_linear, repeat_disable;

uniform vec4 albedo_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform float normal_scale : hint_range(0.0, 1.5) = 0.45;
uniform float roughness_mul : hint_range(0.05, 1.5) = 1.0;
uniform float metallic_mul : hint_range(0.0, 1.0) = 1.0;
uniform float lightmap_strength : hint_range(0.0, 2.5) = 1.15;
uniform float emissive_energy : hint_range(0.0, 6.0) = 0.0;
uniform bool use_normal_map = true;
uniform bool use_lightmap = true;

void fragment() {
	vec3 base_albedo = texture(albedo_tex, UV).rgb * albedo_tint.rgb;
	ALBEDO = base_albedo;

	ROUGHNESS = clamp(texture(roughness_tex, UV).r * roughness_mul, 0.04, 1.0);
	METALLIC = clamp(texture(metallic_tex, UV).r * metallic_mul, 0.0, 1.0);

	if (use_normal_map) {
		NORMAL_MAP = texture(normal_tex, UV).rgb;
		NORMAL_MAP_DEPTH = normal_scale;
	}

	vec3 emission_accum = vec3(0.0);
	if (use_lightmap) {
		// Decode pre-baked UV2 static warm/cool irradiance + contact AO (1.35x dynamic headroom)
		vec3 baked_irradiance = texture(lightmap_tex, UV2).rgb * 1.35 * lightmap_strength;
		// Metallic surfaces derive appearance primarily from ReflectionProbe specular rather than diffuse
		emission_accum += base_albedo * (1.0 - METALLIC * 0.72) * baked_irradiance;
	}

	if (emissive_energy > 0.001) {
		// HDR emissive (> 1.25) triggers high-threshold ACES Bloom on neon tubes & backlit bottles
		emission_accum += texture(emissive_tex, UV).rgb * emissive_energy;
	}

	EMISSION = emission_accum;
}
