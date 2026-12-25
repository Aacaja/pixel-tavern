shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_disabled, diffuse_burley, specular_schlick_ggx;

// ============================================================================
// Modern HD-2D Real-Time Lit 2D Character Shader (Spec Sections 3.4 & 5.2)
// - Shared Texture Atlas + per-instance uniforms -> preserves GPU batching!
// - Full real-time PBR lighting (NEVER Unlit!): warm Edison gold / cool neon rim.
// - 40% upward normal tilt so overhead spotlights never blacken characters' faces.
// - Alpha Scissor Cutout shadow casting (crisp pixel silhouette shadows on floor).
// - RGB Palette Swap mask for 10 colorblind-safe modern player accent colors.
// ============================================================================

uniform sampler2D atlas_tex : source_color, filter_nearest, repeat_disable;
uniform sampler2D mask_tex : filter_nearest, repeat_disable;
uniform float normal_up_tilt : hint_range(0.0, 0.7) = 0.42;
uniform float roughness_val : hint_range(0.2, 1.0) = 0.72;

instance uniform vec4 frame_rect = vec4(0.0, 0.0, 0.1666667, 0.25);
instance uniform vec4 primary_color : source_color = vec4(1.0, 0.62, 0.11, 1.0);
instance uniform vec4 accent_color : source_color = vec4(0.18, 0.77, 0.71, 1.0);
instance uniform float flip_x = 0.0;
instance uniform float hit_flash = 0.0;
instance uniform float rim_boost = 0.12;

void fragment() {
	vec2 local_uv = vec2(mix(UV.x, 1.0 - UV.x, flip_x), UV.y);
	vec2 atlas_uv = frame_rect.xy + local_uv * frame_rect.zw;

	vec4 base_sample = texture(atlas_tex, atlas_uv);
	if (base_sample.a < 0.5) {
		discard;
	}

	vec3 mask_sample = texture(mask_tex, atlas_uv).rgb;
	vec3 col = base_sample.rgb;

	// Palette-swap tinting on jacket (R) and modern accessories (G) without breaking batching
	if (mask_sample.r > 0.05) {
		vec3 tinted_primary = base_sample.rgb * primary_color.rgb * 1.25;
		col = mix(col, tinted_primary, mask_sample.r);
	}
	if (mask_sample.g > 0.05) {
		vec3 tinted_accent = base_sample.rgb * accent_color.rgb * 1.20;
		col = mix(col, tinted_accent, mask_sample.g);
	}

	ALBEDO = col;
	ALPHA = base_sample.a;
	ALPHA_SCISSOR_THRESHOLD = 0.5;
	ROUGHNESS = roughness_val;
	METALLIC = 0.04;

	// Tilt upright billboard normal 42% upward toward +Y so overhead bar lights illuminate faces cleanly
	vec3 world_tilted = normalize(mix(vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0), normal_up_tilt));
	NORMAL = normalize((VIEW_MATRIX * vec4(world_tilted, 0.0)).xyz);

	// Subtle ambient legibility floor + pure-white HDR Hit-Flash on impact/dash
	float fresnel = pow(1.0 - clamp(abs(dot(NORMAL, VIEW)), 0.0, 1.0), 2.5);
	EMISSION = col * (0.10 + fresnel * rim_boost) + vec3(1.8) * hit_flash;
}
