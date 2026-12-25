class_name PerfHud
extends PanelContainer
## Phase 1 Live Performance & QA Redline Profiler HUD (Spec Sections 1, 5 & 8).
## Uses OpenType Tabular Numerals (`tnum`) so FPS & frame time counters NEVER jitter horizontally!

var _fps_lbl: Label
var _frame_lbl: Label
var _draw_lbl: Label
var _light_lbl: Label
var _pool_lbl: Label
var _tier_lbl: Label
var _badge_lbl: Label

var _light_pool: LightPool = null
var _vfx_mgr: ModernVfxManager = null
var _bubble_pool: PillBubblePool = null
var _uv2_info: String = "0/0"
var _refresh_accum: float = 0.0


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_theme_stylebox_override("panel", ModernTheme.make_acrylic_box(AppConstants.UI_SURFACE_DARK, 12, AppConstants.UI_BORDER_HAIRLINE, 14, 10))
	custom_minimum_size = Vector2(268, 0)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 4)
	add_child(vbox)

	var head := HBoxContainer.new()
	var title := Label.new()
	title.text = "PHASE 1 PROFILER"
	title.add_theme_font_override("font", ModernTheme.get_bold_font())
	title.add_theme_font_size_override("font_size", 11)
	title.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN)
	head.add_child(title)

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(spacer)

	_badge_lbl = Label.new()
	_badge_lbl.text = "60 FPS OK"
	_badge_lbl.add_theme_font_override("font", ModernTheme.get_tabular_font())
	_badge_lbl.add_theme_font_size_override("font_size", 11)
	_badge_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN)
	head.add_child(_badge_lbl)
	vbox.add_child(head)

	_fps_lbl = _add_stat_row(vbox, "FPS / Frame", "60  (16.6 ms)")
	_frame_lbl = _add_stat_row(vbox, "CPU Process", "0.0 ms")
	_draw_lbl = _add_stat_row(vbox, "Draw Calls", "0")
	_light_lbl = _add_stat_row(vbox, "Dynamic Lights", "0 / 4  (Max 6)")
	_pool_lbl = _add_stat_row(vbox, "Pools / UV2", "VFX 0 · UV2 0/0")
	_tier_lbl = _add_stat_row(vbox, "Quality [F5]", QualityManager.get_tier_name())


func _add_stat_row(parent: VBoxContainer, key: String, initial_val: String) -> Label:
	var row := HBoxContainer.new()
	var k := Label.new()
	k.text = key
	k.add_theme_font_size_override("font_size", 11)
	k.add_theme_color_override("font_color", AppConstants.UI_TEXT_MUTED)
	row.add_child(k)

	var sp := Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(sp)

	var v := Label.new()
	v.text = initial_val
	v.add_theme_font_override("font", ModernTheme.get_tabular_font())
	v.add_theme_font_size_override("font_size", 11)
	v.add_theme_color_override("font_color", AppConstants.UI_TEXT_PRIMARY)
	row.add_child(v)
	parent.add_child(row)
	return v


func bind_sources(light_pool: LightPool, vfx_mgr: ModernVfxManager, bubble_pool: PillBubblePool, uv2_validated: int, uv2_total: int) -> void:
	_light_pool = light_pool
	_vfx_mgr = vfx_mgr
	_bubble_pool = bubble_pool
	_uv2_info = "%d/%d" % [uv2_validated, uv2_total]


func _process(delta: float) -> void:
	if not visible:
		return
	_refresh_accum += delta
	if _refresh_accum < 0.2:
		return
	_refresh_accum = 0.0

	var fps := Engine.get_frames_per_second()
	var frame_ms := 1000.0 / maxf(1.0, float(fps))
	var proc_ms := Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
	var draw_calls := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	var active_lights := _light_pool.get_active_count() if _light_pool != null else 0
	var light_budget := _light_pool.get_budget() if _light_pool != null else 4
	var vfx_active := _vfx_mgr.get_active_burst_count() if _vfx_mgr != null else 0
	var bub_active := _bubble_pool.get_active_bubble_count() if _bubble_pool != null else 0

	_fps_lbl.text = "%2d FPS  (%4.1f ms)" % [fps, frame_ms]
	_frame_lbl.text = "%4.2f ms" % proc_ms
	_draw_lbl.text = "%d calls" % draw_calls
	_light_lbl.text = "%d / %d  (Cap 6)" % [active_lights, light_budget]
	_pool_lbl.text = "VFX %d · Bub %d · UV2 %s" % [vfx_active, bub_active, _uv2_info]
	_tier_lbl.text = QualityManager.get_tier_name()

	var ok := fps >= 55 and active_lights <= AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX
	_badge_lbl.text = "REDLINE OK" if ok else "CHECK PERF"
	_badge_lbl.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN if ok else AppConstants.UI_ACCENT_CORAL)
