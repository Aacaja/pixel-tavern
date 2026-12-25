shader_type canvas_item;

// Lightweight single-tap mipmap frosted acrylic glass blur for Modern Party UI panels (Spec 3.7)
uniform sampler2D screen_tex : hint_screen_texture, filter_linear_mipmap;
uniform vec4 tint_color : source_color = vec4(0.078, 0.090, 0.122, 0.80);
uniform float blur_lod : hint_range(0.0, 4.0) = 2.0;

void fragment() {
	vec4 bg = textureLod(screen_tex, SCREEN_UV, blur_lod);
	vec3 mixed = mix(bg.rgb, tint_color.rgb, tint_color.a);
	COLOR = vec4(mixed, 1.0);
}
