shader_type spatial;
render_mode cull_front, unshaded, depth_draw_opaque;

// ============================================================================
// Selective Colored 1-Pixel Ink Outline Pass (next_pass on 3D Pixel Heroes)
// - Extrudes back-faces subtly along smooth normals so the 480x270 pixel
//   rasterizer produces a crisp 1-pixel JRPG selective outline around hats,
//   armor, capes, swords, staffs & beer mugs (never harsh thick pure black!).
// ============================================================================

uniform sampler2D albedo_tex : source_color, filter_nearest, repeat_enable;
uniform float outline_width : hint_range(0.0, 0.08) = 0.024;
uniform vec4 tint_bias : source_color = vec4(0.11, 0.06, 0.10, 1.0);

void vertex() {
	VERTEX += normalize(NORMAL) * outline_width;
}

void fragment() {
	vec3 col = texture(albedo_tex, UV).rgb;
	// Selective Outlining: darkened hue-shifted version of the surface color!
	ALBEDO = col * 0.24 + tint_bias.rgb * 0.65;
}
