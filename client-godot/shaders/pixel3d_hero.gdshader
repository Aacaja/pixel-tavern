shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back;

// ============================================================================
// Refined 3D Pixel-Art Hero Shader ("像素精致风")
// - Samples artist-sculpted 3D textures with crisp filter_nearest.
// - Custom light() quantizes 3D lighting into 4 warm/cool JRPG pixel shading
//   bands with delicate 4x4 Bayer ordered dithering on band transitions!
// - Hard-stepped pixel specular glint on armor/weapons + player-color magic rim.
// ============================================================================

uniform sampler2D albedo_tex : source_color, filter_nearest, repeat_enable;
uniform vec4 base_color : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform vec4 rim_color : source_color = vec4(1.0, 0.78, 0.42, 1.0);
uniform float rim_strength : hint_range(0.0, 1.0) = 0.24;
uniform float dither_strength : hint_range(0.0, 0.25) = 0.085;
uniform float saturation_boost : hint_range(0.8, 1.4) = 1.12;
uniform float hit_flash : hint_range(0.0, 1.0) = 0.0;

float bayer4x4(vec2 p) {
	int x = int(mod(p.x, 4.0));
	int y = int(mod(p.y, 4.0));
	int idx = y * 4 + x;
	float m[16] = float[16](
		 0.0,  8.0,  2.0, 10.0,
		12.0,  4.0, 14.0,  6.0,
		 3.0, 11.0,  1.0,  9.0,
		15.0,  7.0, 13.0,  5.0
	);
	return (m[idx] / 16.0) - 0.5;
}

void fragment() {
	vec3 tex_col = texture(albedo_tex, UV).rgb * base_color.rgb;
	// Slight JRPG pixel palette vibrancy boost
	float luma = dot(tex_col, vec3(0.299, 0.587, 0.114));
	tex_col = mix(vec3(luma), tex_col, saturation_boost);

	ALBEDO = mix(tex_col, vec3(1.0, 0.96, 0.88), hit_flash * 0.85);
	ROUGHNESS = 0.78;
	METALLIC = 0.0;

	// Crisp stepped pixel rim highlight to separate heroes cleanly from warm oak planks
	float fresnel = pow(1.0 - clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0), 3.0);
	float stepped_rim = step(0.46, fresnel);
	EMISSION = rim_color.rgb * stepped_rim * rim_strength + vec3(1.0, 0.94, 0.82) * hit_flash * 0.65;
}

void light() {
	float ndotl = dot(NORMAL, LIGHT);
	float dither = bayer4x4(FRAGCOORD.xy) * dither_strength;
	float raw = ndotl * 0.5 + 0.5 + dither;

	// 4 crisp JRPG pixel-art shading bands (deep plum-warm shadow -> mid-shadow -> lit -> highlight)
	float band = 0.24;
	if (raw > 0.78) {
		band = 1.12;
	} else if (raw > 0.55) {
		band = 0.86;
	} else if (raw > 0.34) {
		band = 0.54;
	}

	// Keep shadow tones cozy & saturated instead of muddy grey
	vec3 band_tint = mix(vec3(0.86, 0.74, 0.90), vec3(1.04, 1.0, 0.94), clamp(band, 0.0, 1.0));
	DIFFUSE_LIGHT += ALBEDO * LIGHT_COLOR * ATTENUATION * band * band_tint * 0.42;

	// Crisp 1-bit pixel specular catchlight on helmets, shields, staffs & mugs!
	vec3 half_v = normalize(LIGHT + VIEW);
	float ndoth = max(dot(NORMAL, half_v), 0.0);
	float spec_dot = step(0.935, ndoth + dither * 0.25);
	SPECULAR_LIGHT += LIGHT_COLOR * ATTENUATION * spec_dot * 0.26;
}
