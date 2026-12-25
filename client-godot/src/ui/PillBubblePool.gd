class_name PillBubblePool
extends Control
## Object-Pooled Modern Rounded Pill Chat Bubbles & Minimal 10-Player Nameplates (Spec 3.7 & 5.2).
## Zero per-frame node creation; Spring Pop-in (0.72 -> 1.08 -> 1.00); unique 10-player color badges.

class NameplateSlot:
	var root: PanelContainer
	var swatch: ColorRect
	var label: Label
	var mvp_badge: Label
	var actor: ModernCharacterActor

class BubbleSlot:
	var root: PanelContainer
	var dot: ColorRect
	var label: Label
	var actor: ModernCharacterActor
	var ttl: float = 0.0

var _camera: Camera3D = null
var _nameplates: Array[NameplateSlot] = []
var _bubble_pool: ObjectPool = null
var _active_bubbles: Dictionary = {} # actor instance_id -> BubbleSlot


func setup(camera: Camera3D, actors: Array[ModernCharacterActor]) -> void:
	_camera = camera
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_preset(Control.PRESET_FULL_RECT)

	# Clear any previous nameplates cleanly when roster/scene refreshes
	for np in _nameplates:
		if is_instance_valid(np.root):
			np.root.queue_free()
	_nameplates.clear()
	if _bubble_pool != null:
		_active_bubbles.clear()
		_bubble_pool.release_all()

	# Pre-allocate sleek nameplates for current actors
	for actor in actors:
		var np := _create_nameplate(actor)
		_nameplates.append(np)

	# Prewarm object pool of 12 modern pill chat bubbles once
	if _bubble_pool == null:
		_bubble_pool = ObjectPool.new(
			func(): return _create_bubble_slot(),
			func(slot: BubbleSlot):
				slot.actor = null
				slot.ttl = 0.0
				slot.root.visible = false,
			12,
			16
		)


func _create_nameplate(actor: ModernCharacterActor) -> NameplateSlot:
	var panel := PanelContainer.new()
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override(
		"panel",
		ModernTheme.make_pill_box(Color("#12151ECC"), Color(actor.primary_color.r, actor.primary_color.g, actor.primary_color.b, 0.55), 8, 2)
	)
	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override("separation", 5)
	panel.add_child(hbox)

	var sw := ColorRect.new()
	sw.custom_minimum_size = Vector2(7, 7)
	sw.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	sw.color = actor.primary_color
	hbox.add_child(sw)

	var lbl := Label.new()
	lbl.text = actor.display_name
	lbl.add_theme_font_override("font", ModernTheme.get_bold_font() if actor.is_local else ModernTheme.get_sans_font())
	lbl.add_theme_font_size_override("font_size", 11)
	lbl.add_theme_color_override("font_color", AppConstants.UI_TEXT_PRIMARY)
	hbox.add_child(lbl)

	var mvp := Label.new()
	mvp.text = "MVP"
	mvp.visible = actor.is_mvp
	mvp.add_theme_font_override("font", ModernTheme.get_bold_font())
	mvp.add_theme_font_size_override("font_size", 9)
	mvp.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	hbox.add_child(mvp)

	add_child(panel)
	var np := NameplateSlot.new()
	np.root = panel
	np.swatch = sw
	np.label = lbl
	np.mvp_badge = mvp
	np.actor = actor
	return np


func _create_bubble_slot() -> BubbleSlot:
	var panel := PanelContainer.new()
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.visible = false
	panel.add_theme_stylebox_override(
		"panel",
		ModernTheme.make_pill_box(Color("#F6F8FCFA"), Color(0.08, 0.10, 0.14, 0.14), 11, 5)
	)
	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override("separation", 6)
	panel.add_child(hbox)

	var dot := ColorRect.new()
	dot.custom_minimum_size = Vector2(8, 8)
	dot.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	hbox.add_child(dot)

	var lbl := Label.new()
	lbl.add_theme_font_override("font", ModernTheme.get_bold_font())
	lbl.add_theme_font_size_override("font_size", 12)
	lbl.add_theme_color_override("font_color", Color("#121620"))
	hbox.add_child(lbl)

	add_child(panel)
	var b := BubbleSlot.new()
	b.root = panel
	b.dot = dot
	b.label = lbl
	return b


func show_bubble(actor: ModernCharacterActor, text: String, duration: float = 3.2) -> void:
	if _bubble_pool == null:
		return
	var aid := actor.get_instance_id()
	var slot: BubbleSlot = _active_bubbles.get(aid, null)
	if slot == null:
		slot = _bubble_pool.acquire() as BubbleSlot
		_active_bubbles[aid] = slot

	slot.actor = actor
	slot.ttl = duration
	slot.dot.color = actor.primary_color
	slot.label.text = text
	slot.root.visible = true
	slot.root.pivot_offset = slot.root.size * 0.5
	slot.root.scale = Vector2(0.72, 0.72)

	# Modern Spring Pop-in (Section 3.7: quick pop to 108% -> settle cleanly to 100%)
	var tw := create_tween()
	tw.tween_property(slot.root, "scale", Vector2(1.08, 1.08), 0.11).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(slot.root, "scale", Vector2.ONE, 0.10).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)


func _project_to_ui(world_p: Vector3) -> Vector2:
	var sp := _camera.unproject_position(world_p)
	var cam_vp := _camera.get_viewport()
	var ui_vp := get_viewport()
	if cam_vp != null and ui_vp != null and cam_vp != ui_vp:
		var cam_sz := cam_vp.get_visible_rect().size
		var ui_sz := ui_vp.get_visible_rect().size
		if cam_sz.x > 1.0 and cam_sz.y > 1.0:
			sp.x *= ui_sz.x / cam_sz.x
			sp.y *= ui_sz.y / cam_sz.y
	return sp


func _process(delta: float) -> void:
	if _camera == null:
		return

	# Project 10 minimal nameplates smoothly (scales cleanly from Pixel SubViewport -> native HD UI!)
	for np in _nameplates:
		var world_p := np.actor.get_head_world_pos()
		if _camera.is_position_behind(world_p):
			np.root.visible = false
			continue
		np.root.visible = true
		var screen_p := _project_to_ui(world_p)
		var sz := np.root.size
		np.root.position = Vector2(screen_p.x - sz.x * 0.5, screen_p.y - sz.y)

	# Update & project pooled pill chat bubbles
	var expired: Array = []
	for aid in _active_bubbles.keys():
		var b: BubbleSlot = _active_bubbles[aid]
		b.ttl -= delta
		if b.ttl <= 0.0 or b.actor == null:
			expired.append(aid)
			continue
		var wp := b.actor.get_head_world_pos() + Vector3(0.0, 0.42, 0.0)
		if _camera.is_position_behind(wp):
			b.root.visible = false
			continue
		b.root.visible = true
		var sp := _project_to_ui(wp)
		var bsz := b.root.size
		b.root.pivot_offset = bsz * 0.5
		b.root.position = Vector2(sp.x - bsz.x * 0.5, sp.y - bsz.y)

	for aid in expired:
		var slot: BubbleSlot = _active_bubbles[aid]
		_active_bubbles.erase(aid)
		_bubble_pool.release(slot)


func get_active_bubble_count() -> int:
	return _active_bubbles.size()
