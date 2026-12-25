class_name ModernTheme
extends RefCounted
## Modern Party UI Design System (Spec Section 3.7).
## Zero parchment, zero serif fonts, zero heavy retro pixel borders!
## Sleek dark acrylic frosted surfaces (#14171F @ 78-85%), 1px white hairline borders,
## 8-12px rounded corners, modern sans-serif stack + OpenType Tabular Numerals (`tnum`).

static var _base_font: SystemFont = null
static var _bold_font: SystemFont = null
static var _tabular_variation: FontVariation = null
static var _glass_shader: Shader = null


static func get_sans_font() -> Font:
	if _base_font == null:
		_base_font = SystemFont.new()
		_base_font.font_names = PackedStringArray([
			"HarmonyOS Sans SC",
			"PingFang SC",
			"Noto Sans CJK SC",
			"Source Han Sans SC",
			"Inter",
			"Segoe UI",
			"Microsoft YaHei UI",
			"sans-serif",
		])
		_base_font.font_weight = 500
		_base_font.antialiasing = TextServer.FONT_ANTIALIASING_GRAY
	return _base_font


static func get_bold_font() -> Font:
	if _bold_font == null:
		_bold_font = SystemFont.new()
		_bold_font.font_names = PackedStringArray([
			"HarmonyOS Sans SC",
			"PingFang SC",
			"Noto Sans CJK SC",
			"Inter",
			"Segoe UI",
			"Microsoft YaHei UI",
			"sans-serif",
		])
		_bold_font.font_weight = 800
		_bold_font.antialiasing = TextServer.FONT_ANTIALIASING_GRAY
	return _bold_font


static func get_tabular_font() -> Font:
	if _tabular_variation == null:
		_tabular_variation = FontVariation.new()
		_tabular_variation.base_font = get_bold_font()
		_tabular_variation.opentype_features = {"tnum": 1}
	return _tabular_variation


static func make_acrylic_box(
	bg: Color = AppConstants.UI_SURFACE_DARK,
	radius: int = 10,
	border_col: Color = AppConstants.UI_BORDER_HAIRLINE,
	pad_h: int = 12,
	pad_v: int = 8
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border_col
	sb.set_border_width_all(1)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0.0, 0.0, 0.0, 0.28)
	sb.shadow_size = 10
	sb.shadow_offset = Vector2(0, 4)
	return sb


static func make_pill_box(bg: Color, border_col: Color = Color(1, 1, 1, 0.14), pad_h: int = 12, pad_v: int = 5) -> StyleBoxFlat:
	return make_acrylic_box(bg, 999, border_col, pad_h, pad_v)


static func make_frosted_material(blur_lod: float = 1.8) -> ShaderMaterial:
	if _glass_shader == null:
		_glass_shader = load("res://shaders/frosted_glass_ui.gdshader") as Shader
	var mat := ShaderMaterial.new()
	mat.shader = _glass_shader
	mat.set_shader_parameter("blur_lod", blur_lod)
	mat.set_shader_parameter("tint_color", AppConstants.UI_SURFACE_DARK)
	return mat


static func build_root_theme() -> Theme:
	var th := Theme.new()
	th.default_font = get_sans_font()
	th.default_font_size = 14
	th.set_color("font_color", "Label", AppConstants.UI_TEXT_PRIMARY)

	var btn_normal := make_acrylic_box(Color("#1D2230E0"), 8, AppConstants.UI_BORDER_HAIRLINE, 12, 6)
	var btn_hover := make_acrylic_box(Color("#283044F0"), 8, Color(1.0, 1.0, 1.0, 0.26), 12, 6)
	var btn_pressed := make_acrylic_box(Color("#FF9F1CFF"), 8, Color("#FF9F1CFF"), 12, 6)
	th.set_stylebox("normal", "Button", btn_normal)
	th.set_stylebox("hover", "Button", btn_hover)
	th.set_stylebox("pressed", "Button", btn_pressed)
	th.set_stylebox("focus", "Button", btn_hover)
	th.set_color("font_color", "Button", AppConstants.UI_TEXT_PRIMARY)
	th.set_color("font_pressed_color", "Button", Color("#11131A"))
	return th
