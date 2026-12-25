class_name ConnectOverlay
extends Control
## Modern Dark Acrylic Dedicated Server Connect Modal + Enter-to-Chat Pill Bar (Spec 3.7 & 6.4).

signal connect_submitted(url: String, room_code: String, auth_key: String, display_name: String, style: int)
signal disconnect_requested
signal chat_submitted(text: String)

var _modal_backdrop: ColorRect
var _url_edit: LineEdit
var _room_edit: LineEdit
var _key_edit: LineEdit
var _name_edit: LineEdit
var _style_opt: OptionButton
var _err_lbl: Label

var _chat_bar: PanelContainer
var _chat_edit: LineEdit


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	theme = ModernTheme.build_root_theme()
	_build_connect_modal()
	_build_chat_bar()


func _build_connect_modal() -> void:
	_modal_backdrop = ColorRect.new()
	_modal_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_modal_backdrop.color = Color(0.04, 0.05, 0.08, 0.62)
	_modal_backdrop.visible = false
	add_child(_modal_backdrop)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_modal_backdrop.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(410, 0)
	card.add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(Color("#141822EB"), 14, Color(1, 1, 1, 0.16), 22, 18))
	center.add_child(card)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 10)
	card.add_child(vbox)

	var title := Label.new()
	title.text = "连接家用独立专服（10 人派对）"
	title.add_theme_font_override("font", ModernTheme.get_bold_font())
	title.add_theme_font_size_override("font_size", 17)
	title.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	vbox.add_child(title)

	_url_edit = _add_field(vbox, "专服 WebSocket 地址", "ws://127.0.0.1:7778")
	_room_edit = _add_field(vbox, "房间邀请码 (3~16 位)", "PUB01")
	_key_edit = _add_field(vbox, "访问密钥 (无则留空)", "")
	_name_edit = _add_field(vbox, "玩家昵称", "店长")

	var style_lbl := Label.new()
	style_lbl.text = "现代穿搭风格"
	style_lbl.add_theme_font_size_override("font_size", 12)
	style_lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	vbox.add_child(style_lbl)

	_style_opt = OptionButton.new()
	_style_opt.add_item("圣殿骑士 · Silver Paladin", 0)
	_style_opt.add_item("奥术魔导 · Arcane Mage", 1)
	_style_opt.add_item("影刃游侠 · Shadow Rogue", 2)
	_style_opt.add_item("酒馆诗人 · Tavern Bard", 3)
	_style_opt.add_item("猫耳炼金 · Cat-Ear Alchemist", 4)
	vbox.add_child(_style_opt)

	_err_lbl = Label.new()
	_err_lbl.visible = false
	_err_lbl.add_theme_font_size_override("font_size", 12)
	_err_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CORAL)
	vbox.add_child(_err_lbl)

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	vbox.add_child(row)

	var btn_join := Button.new()
	btn_join.text = "进入酒馆房间"
	btn_join.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn_join.pressed.connect(func():
		_err_lbl.visible = false
		connect_submitted.emit(
			_url_edit.text,
			_room_edit.text,
			_key_edit.text,
			_name_edit.text,
			_style_opt.selected
		)
	)
	row.add_child(btn_join)

	var btn_offline := Button.new()
	btn_offline.text = "切回离线灰盒"
	btn_offline.pressed.connect(func():
		disconnect_requested.emit()
		hide_modal()
	)
	row.add_child(btn_offline)

	var btn_close := Button.new()
	btn_close.text = "取消"
	btn_close.pressed.connect(func(): hide_modal())
	row.add_child(btn_close)


func _add_field(parent: VBoxContainer, label_text: String, default_val: String) -> LineEdit:
	var lbl := Label.new()
	lbl.text = label_text
	lbl.add_theme_font_size_override("font_size", 12)
	lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	parent.add_child(lbl)

	var edit := LineEdit.new()
	edit.text = default_val
	edit.add_theme_stylebox_override("normal", ModernTheme.make_acrylic_box(Color("#0E1118E8"), 8, AppConstants.UI_BORDER_HAIRLINE, 10, 6))
	parent.add_child(edit)
	return edit


func _build_chat_bar() -> void:
	_chat_bar = PanelContainer.new()
	_chat_bar.visible = false
	_chat_bar.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	_chat_bar.offset_left = 20
	_chat_bar.offset_top = -114
	_chat_bar.offset_right = 380
	_chat_bar.offset_bottom = -72
	_chat_bar.add_theme_stylebox_override("panel", ModernTheme.make_pill_box(Color("#141822EB"), Color(0.18, 0.77, 0.71, 0.65), 14, 6))
	add_child(_chat_bar)

	_chat_edit = LineEdit.new()
	_chat_edit.placeholder_text = "输入气泡聊天内容，回车发送 (Esc 取消)..."
	_chat_edit.flat = true
	_chat_edit.text_submitted.connect(func(txt: String):
		var clean := txt.strip_edges()
		if not clean.is_empty():
			chat_submitted.emit(clean)
		close_chat()
	)
	_chat_bar.add_child(_chat_edit)


func show_modal() -> void:
	close_chat()
	_modal_backdrop.visible = true


func hide_modal() -> void:
	_modal_backdrop.visible = false


func is_typing() -> bool:
	return _modal_backdrop.visible or _chat_bar.visible


func show_error(msg: String) -> void:
	_err_lbl.text = msg
	_err_lbl.visible = true
	_modal_backdrop.visible = true


func open_chat() -> void:
	if _modal_backdrop.visible:
		return
	_chat_bar.visible = true
	_chat_edit.text = ""
	_chat_edit.grab_focus()


func close_chat() -> void:
	_chat_bar.visible = false
	_chat_edit.release_focus()
