class_name PartyOverlays
extends Control
## Modern Party Visual Overlays (Spec Section 3.7 & 7.2B):
## 1. 3-Second Visual Rule Card + Tabular Countdown (`3 -> 2 -> 1 -> GO!`)
## 2. High-Energy Display Sans Banner (`FEVER TIME · 断电缩圈!`)
## 3. 8-Second Modern Tabular Scoreboard & Party Awards Podium

signal skip_result_pressed

var _rule_wrap: CenterContainer
var _rule_title: Label
var _rule_cd: Label

var _banner_wrap: PanelContainer
var _banner_lbl: Label

var _hud_bar: PanelContainer
var _hud_timer_lbl: Label
var _hud_alive_lbl: Label

var _result_wrap: ColorRect
var _result_rows: VBoxContainer
var _result_cd_lbl: Label


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	theme = ModernTheme.build_root_theme()
	_build_rule_card()
	_build_fever_banner()
	_build_match_hud_bar()
	_build_result_podium()


func _build_rule_card() -> void:
	_rule_wrap = CenterContainer.new()
	_rule_wrap.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rule_wrap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_rule_wrap.visible = false
	add_child(_rule_wrap)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(540, 0)
	card.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(Color("#121622F2"), 16, AppConstants.UI_ACCENT_AMBER, 28, 22))
	_rule_wrap.add_child(card)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 12)
	card.add_child(vb)

	var tag := Label.new()
	tag.text = "HIGH-FREQUENCY PARTY · 60S"
	tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	tag.add_theme_font_override("font", ModernTheme.get_bold_font())
	tag.add_theme_font_size_override("font_size", 11)
	tag.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN)
	vb.add_child(tag)

	_rule_title = Label.new()
	_rule_title.text = "高压霓虹炸弹"
	_rule_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_rule_title.add_theme_font_override("font", ModernTheme.get_bold_font())
	_rule_title.add_theme_font_size_override("font_size", 32)
	_rule_title.add_theme_color_override("font_color", AppConstants.UI_TEXT_PRIMARY)
	vb.add_child(_rule_title)

	var tips := HBoxContainer.new()
	tips.alignment = BoxContainer.ALIGNMENT_CENTER
	tips.add_theme_constant_override("separation", 10)
	vb.add_child(tips)
	for tip_text in ["⚡ Space 冲刺贴脸甩锅", "💥 倒计时归零炸飞出局", "🔥 最后 15 秒断电缩圈"]:
		var p := PanelContainer.new()
		p.add_theme_stylebox_override("panel", ModernTheme.make_pill_box(Color("#1D2334EE"), AppConstants.UI_BORDER_HAIRLINE, 12, 6))
		var l := Label.new()
		l.text = tip_text
		l.add_theme_font_size_override("font_size", 12)
		p.add_child(l)
		tips.add_child(p)

	_rule_cd = Label.new()
	_rule_cd.text = "3"
	_rule_cd.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_rule_cd.add_theme_font_override("font", ModernTheme.get_tabular_font())
	_rule_cd.add_theme_font_size_override("font_size", 42)
	_rule_cd.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	vb.add_child(_rule_cd)


func _build_fever_banner() -> void:
	_banner_wrap = PanelContainer.new()
	_banner_wrap.visible = false
	_banner_wrap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_banner_wrap.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_banner_wrap.offset_left = -210
	_banner_wrap.offset_right = 210
	_banner_wrap.offset_top = 74
	_banner_wrap.offset_bottom = 114
	_banner_wrap.add_theme_stylebox_override("panel", ModernTheme.make_pill_box(Color("#FF595EF0"), Color(1, 1, 1, 0.35), 22, 8))
	add_child(_banner_wrap)

	_banner_lbl = Label.new()
	_banner_lbl.text = "FEVER TIME · 断电缩圈!"
	_banner_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_banner_lbl.add_theme_font_override("font", ModernTheme.get_bold_font())
	_banner_lbl.add_theme_font_size_override("font_size", 18)
	_banner_lbl.add_theme_color_override("font_color", Color("#11131A"))
	_banner_wrap.add_child(_banner_lbl)


func _build_match_hud_bar() -> void:
	_hud_bar = PanelContainer.new()
	_hud_bar.visible = false
	_hud_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hud_bar.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_hud_bar.offset_left = -165
	_hud_bar.offset_right = 165
	_hud_bar.offset_top = 16
	_hud_bar.offset_bottom = 60
	_hud_bar.add_theme_stylebox_override("panel", ModernTheme.make_pill_box(AppConstants.UI_SURFACE_DARK, AppConstants.UI_BORDER_HAIRLINE, 18, 8))
	add_child(_hud_bar)

	var hb := HBoxContainer.new()
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hb.add_theme_constant_override("separation", 18)
	_hud_bar.add_child(hb)

	_hud_timer_lbl = Label.new()
	_hud_timer_lbl.text = "60.0s"
	_hud_timer_lbl.add_theme_font_override("font", ModernTheme.get_tabular_font())
	_hud_timer_lbl.add_theme_font_size_override("font_size", 20)
	_hud_timer_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	hb.add_child(_hud_timer_lbl)

	_hud_alive_lbl = Label.new()
	_hud_alive_lbl.text = "存活 10 / 10"
	_hud_alive_lbl.add_theme_font_override("font", ModernTheme.get_tabular_font())
	_hud_alive_lbl.add_theme_font_size_override("font_size", 14)
	_hud_alive_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN)
	hb.add_child(_hud_alive_lbl)


func _build_result_podium() -> void:
	_result_wrap = ColorRect.new()
	_result_wrap.set_anchors_preset(Control.PRESET_FULL_RECT)
	_result_wrap.color = Color(0.04, 0.05, 0.08, 0.72)
	_result_wrap.visible = false
	add_child(_result_wrap)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_result_wrap.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(520, 0)
	card.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(Color("#141824F2"), 16, AppConstants.UI_ACCENT_CYAN, 24, 20))
	center.add_child(card)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	card.add_child(vb)

	var head := Label.new()
	head.text = "MATCH COMPLETE · 本局战绩榜"
	head.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	head.add_theme_font_override("font", ModernTheme.get_bold_font())
	head.add_theme_font_size_override("font_size", 22)
	head.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	vb.add_child(head)

	_result_rows = VBoxContainer.new()
	_result_rows.add_theme_constant_override("separation", 5)
	vb.add_child(_result_rows)

	var foot := HBoxContainer.new()
	foot.add_theme_constant_override("separation", 12)
	vb.add_child(foot)

	_result_cd_lbl = Label.new()
	_result_cd_lbl.text = "8 秒后自动返回现代酒馆..."
	_result_cd_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_result_cd_lbl.add_theme_font_override("font", ModernTheme.get_tabular_font())
	_result_cd_lbl.add_theme_font_size_override("font_size", 12)
	_result_cd_lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	foot.add_child(_result_cd_lbl)

	var btn := Button.new()
	btn.text = "立即回酒馆"
	btn.pressed.connect(func(): skip_result_pressed.emit())
	foot.add_child(btn)


func show_rule_preview(title_text: String, secs_left: float) -> void:
	_rule_wrap.visible = true
	_rule_title.text = title_text
	_rule_cd.text = "%d" % maxi(1, int(ceil(secs_left))) if secs_left > 0.15 else "GO!"
	_hud_bar.visible = false
	_result_wrap.visible = false


func hide_rule_preview() -> void:
	_rule_wrap.visible = false


func update_match_hud(time_left: float, alive_count: int, total_count: int, is_fever: bool) -> void:
	_hud_bar.visible = true
	_hud_timer_lbl.text = "%04.1fs" % maxf(0.0, time_left)
	_hud_timer_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CORAL if is_fever else AppConstants.UI_ACCENT_AMBER)
	_hud_alive_lbl.text = "存活 %d / %d" % [alive_count, total_count]
	_banner_wrap.visible = is_fever


func show_match_result(standings: Array, secs_to_lobby: float) -> void:
	_rule_wrap.visible = false
	_hud_bar.visible = false
	_banner_wrap.visible = false
	_result_wrap.visible = true
	_result_cd_lbl.text = "%d 秒后返回酒馆并展示 MVP 光环..." % maxi(0, int(ceil(secs_to_lobby)))

	for c in _result_rows.get_children():
		c.queue_free()

	for idx in range(mini(standings.size(), 10)):
		var s: Dictionary = standings[idx]
		var slot := int(s.get("slot", 0))
		var row_panel := PanelContainer.new()
		var bg := Color("#1E2538E6") if idx == 0 else Color("#161B28CC")
		var border := AppConstants.UI_ACCENT_AMBER if idx == 0 else AppConstants.UI_BORDER_HAIRLINE
		row_panel.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(bg, 8, border, 12, 6))
		_result_rows.add_child(row_panel)

		var hb := HBoxContainer.new()
		hb.add_theme_constant_override("separation", 10)
		row_panel.add_child(hb)

		var rank := Label.new()
		rank.text = "#%02d" % (idx + 1)
		rank.add_theme_font_override("font", ModernTheme.get_tabular_font())
		rank.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER if idx == 0 else AppConstants.UI_TEXT_MUTED)
		hb.add_child(rank)

		var swatch := ColorRect.new()
		swatch.custom_minimum_size = Vector2(10, 10)
		swatch.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		swatch.color = AppConstants.get_player_color(slot)
		hb.add_child(swatch)

		var nm := Label.new()
		nm.text = str(s.get("display_name", "P%d" % (slot + 1)))
		nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		nm.add_theme_font_override("font", ModernTheme.get_bold_font())
		hb.add_child(nm)

		var award := Label.new()
		award.text = str(s.get("award", ""))
		award.add_theme_font_size_override("font_size", 11)
		award.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN if idx == 0 else AppConstants.UI_TEXT_MUTED)
		hb.add_child(award)

		var pts := Label.new()
		pts.text = "+%d  (%d)" % [int(s.get("delta_score", 0)), int(s.get("total_score", 0))]
		pts.add_theme_font_override("font", ModernTheme.get_tabular_font())
		pts.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
		hb.add_child(pts)


func update_result_countdown(secs_left: float) -> void:
	if _result_wrap.visible:
		_result_cd_lbl.text = "%d 秒后返回酒馆并展示 MVP 光环..." % maxi(0, int(ceil(secs_left)))


func hide_all() -> void:
	_rule_wrap.visible = false
	_hud_bar.visible = false
	_banner_wrap.visible = false
	_result_wrap.visible = false
