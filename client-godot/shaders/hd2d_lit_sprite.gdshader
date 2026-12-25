shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_disabled, diffuse_burley, specular_schlick_ggx;

// ============================================================================
// Octopath-Style HD-2D Real-Time 3D-Normal-Mapped Fantasy Hero Shader
// - Full rich hand-crafted pixel-art colors from shared `fantasy_heroes_atlas.png`
// - True 3D rounded/relief pixel Normal Map (`fantasy_heroes_normal.png`) tilted 35% upward
//   so swaying tavern lanterns & flickering firelight roll dynamically across faces, armor & capes!
// - Alpha Scissor Cutout real shadow casting + subtle player-colored rim highlight + Hit-Flash.
// ============================================================================

uniform sampler2D atlas_tex : source_color, filter_nearest, repeat_disable;
uniform sampler2D normal_tex : hint_normal, filter_nearest, repeat_disable;
uniform float normal_up_tilt : hint_range(0.0, 0.7) = 0.35;
uniform float roughness_val : hint_range(0.2, 1.0) = 0.58;

instance uniform vec4 frame_rect = vec4(0.0, 0.0, 0.1666667, 0.2);
instance uniform vec4 primary_color : source_color = vec4(1.0, 0.62, 0.11, 1.0);
instance uniform vec4 accent_color : source_color = vec4(0.18, 0.77, 0.71, 1.0);
instance uniform float flip_x = 0.0;
instance uniform float hit_flash = 0.0;
instance uniform float rim_boost = 0.22;

void fragment() {
	vec2 local_uv = vec2(mix(UV.x, 1.0 - UV.x, flip_x), UV.y);
	vec2 atlas_uv = frame_rect.xy + local_uv * frame_rect.zw;

	vec4 base_sample = texture(atlas_tex, atlas_uv);
	if (base_sample.a < 0.5) {
		discard;
	}

	ALBEDO = base_sample.rgb;
	ALPHA = base_sample.a;
	ALPHA_SCISSOR_THRESHOLD = 0.5;
	ROUGHNESS = roughness_val;
	METALLIC = 0.08;

	// Decode 3D rounded pixel normal map + flip X when sprite faces left + 35% upward tilt!
	vec3 n_raw = texture(normal_tex, atlas_uv).rgb * 2.0 - 1.0;
	n_raw.x *= mix(1.0, -1.0, flip_x);
	vec3 world_n = normalize(vec3(n_raw.x, n_raw.y + normal_up_tilt, max(0.25, n_raw.z)));
	NORMAL = normalize((VIEW_MATRIX * vec4(world_n, 0.0)).xyz);

	// Subtle cozy tavern readability floor + player-color magic rim glow + HDR white Hit-Flash
	float fresnel = pow(1.0 - clamp(abs(dot(NORMAL, VIEW)), 0.0, 1.0), 2.4);
	EMISSION = base_sample.rgb * 0.12 + primary_color.rgb * (fresnel * rim_boost) + vec3(1.8) * hit_flash;
}
