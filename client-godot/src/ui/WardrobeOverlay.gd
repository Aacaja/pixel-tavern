class_name WardrobeOverlay
extends Control
## Sleek Modern Spotlight Pedestal Wardrobe (Spec Section 3.7 & Phase 4).
## Clean acrylic overlay with outfit selector, 10-player colorblind-safe swatch preview,
## and live nickname update synced straight to PlayerRegistry & Dedicated Server!

signal profile_applied(display_name: String, outfit_style: int, color_idx: int)
signal preview_emote_requested(anim_name: String)

const OUTFIT_NAMES: Array[String] = [
	"圣殿骑士 · Silver Paladin",
	"奥术魔导 · Arcane Mage",
	"影刃游侠 · Shadow Rogue",
	"酒馆诗人 · Tavern Bard",
	"猫耳炼金 · Cat-Ear Alchemist",
]

const PREVIEW_EMOTES: Array = [
	{"id": "Idle", "label": "待机"},
	{"id": "Wave", "label": "挥手 [1]"},
	{"id": "Cheer", "label": "欢呼 [2]"},
	{"id": "Dance", "label": "跳舞 [3]"},
	{"id": "Action", "label": "招牌 [4]"},
	{"id": "Sit", "label": "坐下 [5]"},
]

var _backdrop: ColorRect
var _name_edit: LineEdit
var _selected_outfit: int = 0
var _selected_color: int = 0
var _preview_swatch: ColorRect
var _preview_label: Label
var _outfit_btns: Array[Button] = []


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	theme = ModernTheme.build_root_theme()

	_backdrop = ColorRect.new()
	_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_backdrop.color = Color(0.04, 0.05, 0.08, 0.66)
	_backdrop.visible = false
	add_child(_backdrop)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_backdrop.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(460, 0)
	card.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(Color("#141824F2"), 16, AppConstants.UI_ACCENT_AMBER, 24, 20))
	center.add_child(card)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 12)
	card.add_child(vb)

	var title := Label.new()
	title.text = "SPOTLIGHT WARDROBE · 现代潮流换装展台"
	title.add_theme_font_override("font", ModernTheme.get_bold_font())
	title.add_theme_font_size_override("font_size", 16)
	title.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	vb.add_child(title)

	# Sleek spotlight pedestal preview card
	var pedestal := PanelContainer.new()
	pedestal.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(Color("#0D101AF0"), 12, AppConstants.UI_BORDER_HAIRLINE, 16, 14))
	vb.add_child(pedestal)

	var ph := HBoxContainer.new()
	ph.add_theme_constant_override("separation", 14)
	pedestal.add_child(ph)

	_preview_swatch = ColorRect.new()
	_preview_swatch.custom_minimum_size = Vector2(46, 46)
	_preview_swatch.color = AppConstants.get_player_color(0)
	ph.add_child(_preview_swatch)

	_preview_label = Label.new()
	_preview_label.text = "当前穿搭: 潮流卫衣 · 毛线帽\n专属色标: Amber (#FF9F1C)"
	_preview_label.add_theme_font_override("font", ModernTheme.get_bold_font())
	_preview_label.add_theme_font_size_override("font_size", 13)
	ph.add_child(_preview_label)

	var name_lbl := Label.new()
	name_lbl.text = "玩家昵称"
	name_lbl.add_theme_font_size_override("font_size", 12)
	name_lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	vb.add_child(name_lbl)

	_name_edit = LineEdit.new()
	_name_edit.text = "YOU · 店长"
	_name_edit.add_theme_stylebox_override("normal", ModernTheme.make_acrylic_box(Color("#0E1118E8"), 8, AppConstants.UI_BORDER_HAIRLINE, 10, 6))
	vb.add_child(_name_edit)

	var out_lbl := Label.new()
	out_lbl.text = "选择 3D 奇幻英雄模型（Blender 骨骼建模 · 9 套动作）"
	out_lbl.add_theme_font_size_override("font_size", 12)
	out_lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	vb.add_child(out_lbl)

	var out_grid := GridContainer.new()
	out_grid.columns = 2
	out_grid.add_theme_constant_override("h_separation", 8)
	out_grid.add_theme_constant_override("v_separation", 8)
	vb.add_child(out_grid)

	for idx in range(OUTFIT_NAMES.size()):
		var b := Button.new()
		b.text = OUTFIT_NAMES[idx]
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.pressed.connect(func():
			_selected_outfit = idx
			_refresh_preview()
		)
		out_grid.add_child(b)
		_outfit_btns.append(b)

	var emo_lbl := Label.new()
	emo_lbl.text = "3D 动作预览（点击立即在场景中演绎）"
	emo_lbl.add_theme_font_size_override("font_size", 12)
	emo_lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	vb.add_child(emo_lbl)

	var emo_row := HBoxContainer.new()
	emo_row.add_theme_constant_override("separation", 6)
	vb.add_child(emo_row)
	for em in PREVIEW_EMOTES:
		var eb := Button.new()
		eb.text = em["label"]
		eb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var anim_id: String = em["id"]
		eb.pressed.connect(func(): preview_emote_requested.emit(anim_id))
		emo_row.add_child(eb)

	var col_lbl := Label.new()
	col_lbl.text = "10 色盲友好高辨识专属色板（Palette Swap Shader）"
	col_lbl.add_theme_font_size_override("font_size", 12)
	col_lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	vb.add_child(col_lbl)

	var swatches := HBoxContainer.new()
	swatches.add_theme_constant_override("separation", 6)
	vb.add_child(swatches)
	for cidx in range(AppConstants.PLAYER_COLORS.size()):
		var sb := Button.new()
		sb.custom_minimum_size = Vector2(34, 28)
		sb.add_theme_stylebox_override("normal", ModernTheme.make_acrylic_box(AppConstants.PLAYER_COLORS[cidx], 6, Color(1, 1, 1, 0.35), 0, 0))
		sb.add_theme_stylebox_override("hover", ModernTheme.make_acrylic_box(AppConstants.PLAYER_COLORS[cidx], 6, Color.WHITE, 0, 0))
		sb.pressed.connect(func():
			_selected_color = cidx
			_refresh_preview()
		)
		swatches.add_child(sb)

	var foot := HBoxContainer.new()
	foot.add_theme_constant_override("separation", 10)
	vb.add_child(foot)

	var btn_save := Button.new()
	btn_save.text = "保存并应用穿搭"
	btn_save.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn_save.pressed.connect(func():
		var clean := _name_edit.text.strip_edges()
		if clean.is_empty():
			clean = "酒馆常客"
		profile_applied.emit(clean, _selected_outfit, _selected_color)
		hide_modal()
	)
	foot.add_child(btn_save)

	var btn_close := Button.new()
	btn_close.text = "关闭"
	btn_close.pressed.connect(func(): hide_modal())
	foot.add_child(btn_close)


func open_for(profile: PlayerProfile) -> void:
	if profile != null:
		_name_edit.text = profile.display_name
		_selected_outfit = profile.outfit_style % OUTFIT_NAMES.size()
		_selected_color = profile.slot % AppConstants.PLAYER_COLORS.size()
	_refresh_preview()
	_backdrop.visible = true


func hide_modal() -> void:
	_backdrop.visible = false


func is_open() -> bool:
	return _backdrop.visible


func _refresh_preview() -> void:
	var c := AppConstants.get_player_color(_selected_color)
	_preview_swatch.color = c
	_preview_label.text = "当前穿搭: %s\n专属色标: %s (#%s)" % [
		OUTFIT_NAMES[_selected_outfit],
		AppConstants.PLAYER_COLOR_NAMES[_selected_color],
		c.to_html(false).to_upper(),
	]
