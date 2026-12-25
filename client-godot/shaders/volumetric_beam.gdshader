shader_type spatial;
render_mode blend_add, depth_draw_never, cull_disabled, unshaded;

// Soft Volumetric Tavern Light Shaft (God Ray / 丁达尔光束) with smooth Fresnel edge fade & gentle flicker!
uniform vec4 beam_color : source_color = vec4(1.0, 0.72, 0.34, 1.0);
uniform float intensity : hint_range(0.0, 2.0) = 0.26;
uniform float flicker_phase = 0.0;

void fragment() {
	// Softly fade at top origin, bottom floor contact, and cylinder edges (zero hard geometric edges!)
	float edge_fade = pow(clamp(abs(dot(normalize(NORMAL), normalize(VIEW))), 0.0, 1.0), 1.8);
	float vertical_fade = smoothstep(0.0, 0.25, UV.y) * smoothstep(1.0, 0.18, UV.y);
	float dust_shimmer = 0.88 + 0.12 * sin(TIME * 2.4 + UV.y * 8.0 + flicker_phase);
	float alpha = edge_fade * vertical_fade * intensity * dust_shimmer;
	ALBEDO = beam_color.rgb * alpha;
	ALPHA = alpha;
}
