extends Node
## Persistent Root Scene (Spec Section 7.1).
## Hosts the active pluggable scene (`IMiniGameLifecycle`), fullscreen post-process overlay
## (modern vignette + F4 grayscale readability check + 0.8s geometric fast-wipe), and Modern Party UI.

const LOBBY_SCENE := preload("res://src/scenes/Scene_TavernLobby.tscn")
const POST_OVERLAY_SHADER := preload("res://shaders/post_overlays.gdshader")

var _scene_host: Node3D
var _active_scene: IMiniGameLifecycle = null
var _ui_layer: CanvasLayer
var _post_rect: ColorRect
var _post_mat: ShaderMaterial
var _bubble_pool: PillBubblePool
var _lobby_hud: LobbyHud
var _perf_hud: PerfHud


func _ready() -> void:
	PlayerRegistry.seed_greybox_roster()

	_scene_host = Node3D.new()
	_scene_host.name = "ActiveSceneHost"
	add_child(_scene_host)

	# Fullscreen Vignette + F4 Grayscale Readability Inspector + Modern Geometric Wipe Transition
	var post_layer := CanvasLayer.new()
	post_layer.name = "PostOverlayLayer"
	post_layer.layer = 5
	add_child(post_layer)

	_post_mat = ShaderMaterial.new()
	_post_mat.shader = POST_OVERLAY_SHADER
	_post_mat.set_shader_parameter("vignette_strength", 0.20)
	_post_mat.set_shader_parameter("grayscale_amount", 0.0)
	_post_mat.set_shader_parameter("wipe_progress", 0.0)

	_post_rect = ColorRect.new()
	_post_rect.name = "PostOverlayRect"
	_post_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_post_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_post_rect.material = _post_mat
	post_layer.add_child(_post_rect)

	# Modern Party UI Layer
	_ui_layer = CanvasLayer.new()
	_ui_layer.name = "ModernPartyUILayer"
	_ui_layer.layer = 10
	add_child(_ui_layer)

	_bubble_pool = PillBubblePool.new()
	_bubble_pool.name = "PillBubblePool"
	_ui_layer.add_child(_bubble_pool)

	_lobby_hud = LobbyHud.new()
	_lobby_hud.name = "LobbyHud"
	_lobby_hud.quality_button_pressed.connect(func(): QualityManager.cycle_tier())
	_lobby_hud.grayscale_button_pressed.connect(func(): GlobalPresentationBus.toggle_grayscale())
	_lobby_hud.wipe_preview_pressed.connect(func(): GlobalPresentationBus.play_geometric_wipe())
	_ui_layer.add_child(_lobby_hud)

	_perf_hud = PerfHud.new()
	_perf_hud.name = "PerfHud"
	_perf_hud.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	_perf_hud.offset_left = -286
	_perf_hud.offset_top = 16
	_perf_hud.offset_right = -18
	_ui_layer.add_child(_perf_hud)

	GlobalPresentationBus.grayscale_toggled.connect(_on_grayscale_toggled)
	GlobalPresentationBus.wipe_progress_changed.connect(_on_wipe_progress)

	mount_scene(LOBBY_SCENE)


func mount_scene(packed_scene: PackedScene, match_config: Dictionary = {}) -> void:
	if _active_scene != null:
		_active_scene.on_cleanup()
		_active_scene.queue_free()
		_active_scene = null

	var inst := packed_scene.instantiate() as IMiniGameLifecycle
	_scene_host.add_child(inst)
	inst.on_load(PlayerRegistry.get_all_profiles(), match_config)
	_active_scene = inst

	if inst is SceneTavernLobby:
		var lobby := inst as SceneTavernLobby
		_bubble_pool.setup(lobby.camera, lobby.actors)
		lobby.actor_chat_requested.connect(func(actor: ModernCharacterActor, txt: String):
			_bubble_pool.show_bubble(actor, txt)
		)
		_perf_hud.bind_sources(
			lobby.light_pool,
			lobby.vfx_mgr,
			_bubble_pool,
			lobby.glb_loader.last_validated_uv2_surfaces,
			lobby.glb_loader.last_loaded_surfaces
		)


func _on_grayscale_toggled(enabled: bool) -> void:
	_post_mat.set_shader_parameter("grayscale_amount", 1.0 if enabled else 0.0)


func _on_wipe_progress(p: float) -> void:
	_post_mat.set_shader_parameter("wipe_progress", p)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("toggle_perf"):
		_perf_hud.visible = not _perf_hud.visible
	elif event.is_action_pressed("toggle_grayscale"):
		GlobalPresentationBus.toggle_grayscale()
	elif event.is_action_pressed("cycle_quality"):
		QualityManager.cycle_tier()
	elif event.is_action_pressed("trigger_wipe"):
		GlobalPresentationBus.play_geometric_wipe()
