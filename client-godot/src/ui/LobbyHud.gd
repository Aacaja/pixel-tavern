class_name LobbyHud
extends Control
## Modern Party Lobby HUD Overlay (Spec Section 3.7).
## Sleek frosted acrylic top bar, 10-player unique color chips, quality switcher, and crisp key hints.

signal quality_button_pressed
signal grayscale_button_pressed
signal wipe_preview_pressed
signal connect_button_pressed
signal firepower_pressed
signal dj_button_pressed
signal play_neon_bomb_pressed
signal play_tactical_zones_pressed
signal play_laser_party_pressed
signal wardrobe_button_pressed
signal pixel_mode_pressed
signal mute_button_pressed

var _roster_bar: HBoxContainer
var _quality_btn: Button
var _pixel_btn: Button
var _mute_btn: Button
var _gray_btn: Button
var _net_pill: Label
var _connect_btn: Button
var _firepower_btn: Button
var _dj_btn: Button
var _play_btn: Button
var _tactics_btn: Button
var _laser_btn: Button
var _wardrobe_btn: Button
var _prompt_panel: PanelContainer
var _prompt_lbl: Label


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	theme = ModernTheme.build_root_theme()

	# ---- TOP-LEFT: Modern Room Pill + 10-Player Color Strip ----
	var top_panel := PanelContainer.new()
	top_panel.position = Vector2(18, 16)
	top_panel.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(AppConstants.UI_SURFACE_DARK, 12, AppConstants.UI_BORDER_HAIRLINE, 14, 9))
	add_child(top_panel)

	var top_hbox := HBoxContainer.new()
	top_hbox.add_theme_constant_override("separation", 12)
	top_panel.add_child(top_hbox)

	var brand := Label.new()
	brand.text = "PIXEL TAVERN  v3"
	brand.add_theme_font_override("font", ModernTheme.get_bold_font())
	brand.add_theme_font_size_override("font_size", 15)
	brand.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	top_hbox.add_child(brand)

	_net_pill = Label.new()
	_net_pill.text = "离线 10P 灰盒"
	_net_pill.add_theme_font_override("font", ModernTheme.get_tabular_font())
	_net_pill.add_theme_font_size_override("font_size", 11)
	_net_pill.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN)
	top_hbox.add_child(_net_pill)

	_roster_bar = HBoxContainer.new()
	_roster_bar.add_theme_constant_override("separation", 4)
	top_hbox.add_child(_roster_bar)
	_refresh_roster_chips()

	_connect_btn = Button.new()
	_connect_btn.text = "联机专服 [F2]"
	_connect_btn.pressed.connect(func(): connect_button_pressed.emit())
	top_hbox.add_child(_connect_btn)

	_firepower_btn = Button.new()
	_firepower_btn.text = "火力过载 ↗"
	_firepower_btn.tooltip_text = "在浏览器中打开 1–4 人合作塔防，联机时沿用当前房间码"
	_firepower_btn.pressed.connect(func(): firepower_pressed.emit())
	top_hbox.add_child(_firepower_btn)

	# ---- FLOATING SPATIAL INTERACT PROMPT PILL (above bottom toolbar) ----
	var prompt_anchor := Control.new()
	prompt_anchor.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	prompt_anchor.offset_top = -102
	prompt_anchor.offset_bottom = -66
	prompt_anchor.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(prompt_anchor)

	var prompt_center := CenterContainer.new()
	prompt_center.set_anchors_preset(Control.PRESET_FULL_RECT)
	prompt_center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	prompt_anchor.add_child(prompt_center)

	_prompt_panel = PanelContainer.new()
	_prompt_panel.visible = false
	_prompt_panel.add_theme_stylebox_override("panel", ModernTheme.make_pill_box(Color("#161A26EE"), AppConstants.UI_ACCENT_AMBER, 16, 6))
	prompt_center.add_child(_prompt_panel)

	_prompt_lbl = Label.new()
	_prompt_lbl.add_theme_font_override("font", ModernTheme.get_bold_font())
	_prompt_lbl.add_theme_font_size_override("font_size", 12)
	_prompt_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	_prompt_panel.add_child(_prompt_lbl)

	# ---- BOTTOM-CENTER: Sleek Controls & Quick QA Toolbar ----
	var bottom_anchor := Control.new()
	bottom_anchor.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	bottom_anchor.offset_top = -62
	bottom_anchor.offset_bottom = -14
	bottom_anchor.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bottom_anchor)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bottom_anchor.add_child(center)

	var bar := PanelContainer.new()
	bar.add_theme_stylebox_override("panel", ModernTheme.make_pill_box(AppConstants.UI_SURFACE_DARK, AppConstants.UI_BORDER_HAIRLINE, 12, 6))
	center.add_child(bar)

	var bh := HBoxContainer.new()
	bh.add_theme_constant_override("separation", 8)
	bar.add_child(bh)

	var hint := Label.new()
	hint.text = "WASD/点地 移动 · Space 冲刺 · E 交互 · 1-6 动作"
	hint.add_theme_font_size_override("font_size", 11)
	hint.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	bh.add_child(hint)

	_play_btn = Button.new()
	_play_btn.text = "炸弹 [F7]"
	_play_btn.pressed.connect(func(): play_neon_bomb_pressed.emit())
	bh.add_child(_play_btn)

	_tactics_btn = Button.new()
	_tactics_btn.text = "博弈 [F9]"
	_tactics_btn.pressed.connect(func(): play_tactical_zones_pressed.emit())
	bh.add_child(_tactics_btn)

	_laser_btn = Button.new()
	_laser_btn.text = "激光 [F10]"
	_laser_btn.pressed.connect(func(): play_laser_party_pressed.emit())
	bh.add_child(_laser_btn)

	_wardrobe_btn = Button.new()
	_wardrobe_btn.text = "换装 [F8]"
	_wardrobe_btn.pressed.connect(func(): wardrobe_button_pressed.emit())
	bh.add_child(_wardrobe_btn)

	_dj_btn = Button.new()
	_dj_btn.text = "DJ"
	_dj_btn.pressed.connect(func(): dj_button_pressed.emit())
	bh.add_child(_dj_btn)

	_pixel_btn = Button.new()
	_pixel_btn.text = "像素 [F3]"
	_pixel_btn.pressed.connect(func(): pixel_mode_pressed.emit())
	bh.add_child(_pixel_btn)

	_mute_btn = Button.new()
	_mute_btn.text = "音效 [M]"
	_mute_btn.pressed.connect(func(): mute_button_pressed.emit())
	bh.add_child(_mute_btn)

	_quality_btn = Button.new()
	_quality_btn.text = "画质 [F5]"
	_quality_btn.pressed.connect(func(): quality_button_pressed.emit())
	bh.add_child(_quality_btn)

	_gray_btn = Button.new()
	_gray_btn.text = "灰度 [F4]"
	_gray_btn.pressed.connect(func(): grayscale_button_pressed.emit())
	bh.add_child(_gray_btn)

	var wipe_btn := Button.new()
	wipe_btn.text = "快切 [F6]"
	wipe_btn.pressed.connect(func(): wipe_preview_pressed.emit())
	bh.add_child(wipe_btn)

	QualityManager.quality_changed.connect(_on_quality_changed)
	GlobalPresentationBus.grayscale_toggled.connect(_on_grayscale_toggled)
	PlayerRegistry.roster_changed.connect(_refresh_roster_chips)
	NetworkManager.connection_state_changed.connect(_on_net_state_changed)
	TavernAudioBus.mute_toggled.connect(_on_mute_toggled)


func _on_net_state_changed(is_online: bool, status_text: String) -> void:
	if _net_pill != null:
		var rtt_suffix := (" · %dms" % NetworkManager.rtt_ms) if is_online and NetworkManager.rtt_ms > 0 else ""
		_net_pill.text = status_text + rtt_suffix
		_net_pill.add_theme_color_override(
			"font_color",
			AppConstants.UI_ACCENT_CYAN if is_online else AppConstants.UI_TEXT_MUTED
		)


func _refresh_roster_chips() -> void:
	if _roster_bar == null:
		return
	for c in _roster_bar.get_children():
		c.queue_free()
	for p in PlayerRegistry.get_all_profiles():
		var chip := ColorRect.new()
		chip.custom_minimum_size = Vector2(12, 12)
		chip.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		chip.color = p.primary_color
		chip.tooltip_text = "%s (%d pts)" % [p.display_name, p.score]
		_roster_bar.add_child(chip)


func set_dj_label(_track_name: String) -> void:
	if _dj_btn != null:
		_dj_btn.text = "DJ ♪"


func set_pixel_label(mode_name: String) -> void:
	if _pixel_btn != null:
		_pixel_btn.text = "%s [F3]" % mode_name


func set_spatial_prompt(text: String) -> void:
	if _prompt_panel == null or _prompt_lbl == null:
		return
	_prompt_lbl.text = text
	_prompt_panel.visible = not text.is_empty()


func _on_mute_toggled(is_muted: bool) -> void:
	if _mute_btn != null:
		_mute_btn.text = "静音 [M]" if is_muted else "音效 [M]"


func set_lobby_controls_visible(vis: bool) -> void:
	if _firepower_btn != null:
		_firepower_btn.visible = vis
	if _play_btn != null:
		_play_btn.visible = vis
	if _tactics_btn != null:
		_tactics_btn.visible = vis
	if _laser_btn != null:
		_laser_btn.visible = vis
	if _wardrobe_btn != null:
		_wardrobe_btn.visible = vis
	if _dj_btn != null:
		_dj_btn.visible = vis
	if not vis:
		set_spatial_prompt("")


func _on_quality_changed(_tier: int) -> void:
	if _quality_btn != null:
		_quality_btn.text = "画质 [F5]"


func _on_grayscale_toggled(enabled: bool) -> void:
	if _gray_btn != null:
		_gray_btn.text = "灰度:开 [F4]" if enabled else "灰度 [F4]"
