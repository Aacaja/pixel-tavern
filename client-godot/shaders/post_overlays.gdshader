shader_type canvas_item;

// ============================================================================
// Post-Process Screen Overlay Shader (Spec Sections 3.5, 3.6 & 3.7)
// 1. Subtle Modern Vignette (0.15 - 0.28, light & airy)
// 2. Grayscale Readability Self-Check toggle (F4 -> verifies 0.5s player pop!)
// 3. Modern Geometric Fast-Wipe scene transition (0.6 - 1.0s crisp diagonal slash)
// ============================================================================

uniform sampler2D screen_tex : hint_screen_texture, filter_linear;
uniform float vignette_strength : hint_range(0.0, 0.5) = 0.20;
uniform float grayscale_amount : hint_range(0.0, 1.0) = 0.0;
uniform float wipe_progress : hint_range(0.0, 1.0) = 0.0;
uniform vec4 wipe_color : source_color = vec4(0.078, 0.090, 0.122, 1.0);
uniform vec4 wipe_accent : source_color = vec4(1.0, 0.624, 0.110, 1.0);

void fragment() {
	vec3 col = texture(screen_tex, SCREEN_UV).rgb;

	// Light modern camera lens vignette
	vec2 centered = (SCREEN_UV - vec2(0.5)) * vec2(1.12, 1.05);
	float vig = 1.0 - smoothstep(0.45, 1.05, dot(centered, centered)) * vignette_strength;
	col *= vig;

	// Grayscale readability inspection mode (Section 3.5)
	if (grayscale_amount > 0.001) {
		float luma = dot(col, vec3(0.299, 0.587, 0.114));
		col = mix(col, vec3(luma), grayscale_amount);
	}

	// Crisp angled modern party geometric wipe transition (Section 3.7)
	if (wipe_progress > 0.001) {
		float diag = SCREEN_UV.x * 0.85 + SCREEN_UV.y * 0.15;
		float edge = wipe_progress * 1.18;
		float band = smoothstep(edge - 0.06, edge - 0.055, diag) - smoothstep(edge - 0.005, edge, diag);
		float fill = 1.0 - smoothstep(edge - 0.055, edge - 0.05, diag);
		col = mix(col, wipe_color.rgb, fill);
		col = mix(col, wipe_accent.rgb, band);
	}

	COLOR = vec4(col, 1.0);
}
