extends Node
## Global architectural constants for Pixel Tavern v3 (Modern Realistic HD-2D).
## Single source of truth for PPU, camera optics, 10-player colorblind-safe palette, and UI tokens.

# Section 3.1: Strict global Pixels Per Meter (ZERO Mixels!)
const PPU: float = 32.0
const PBR_TILE_PX: int = 64
const CHAR_FRAME_W: int = 36
const CHAR_FRAME_H: int = 56
const CHAR_WORLD_W: float = CHAR_FRAME_W / PPU   # 1.125 m
const CHAR_WORLD_H: float = CHAR_FRAME_H / PPU   # 1.750 m

# Section 3.2: Perspective Camera Optics & Perspective Squash Compensation
const CAMERA_FOV_DEG: float = 34.0
const CAMERA_PITCH_DEG: float = 28.0
const PERSPECTIVE_HEIGHT_COMP: float = 1.13257   # 1.0 / cos(deg_to_rad(28.0))

# Section 3.4: Dual Framerate Contrast (60+ FPS world vs 8-12 FPS stepped pixel character anims)
const TARGET_FPS: int = 60
const FRAME_BUDGET_MS: float = 16.6
const RENDER_BUDGET_MS: float = 12.0
const CHAR_ANIM_IDLE_FPS: float = 4.0
const CHAR_ANIM_WALK_FPS: float = 10.0

# Section 5.2 & 6.4: 10-Player & Dynamic Light Pool Hard Caps
const MAX_PLAYERS: int = 10
const DYNAMIC_LIGHT_POOL_DEFAULT: int = 5
const DYNAMIC_LIGHT_POOL_HARD_MAX: int = 6

# Section 3.7: Modern Party UI Palette (Sleek Dark Acrylic + Vibrant Party Accents)
const UI_SURFACE_DARK: Color = Color("#14171FD9")       # 85% opacity dark acrylic
const UI_SURFACE_PANEL: Color = Color("#1A1F2BCD")      # 80% opacity sleek card
const UI_BORDER_HAIRLINE: Color = Color(1.0, 1.0, 1.0, 0.13)
const UI_TEXT_PRIMARY: Color = Color("#F4F7FB")
const UI_TEXT_MUTED: Color = Color("#9BA6B8")
const UI_ACCENT_AMBER: Color = Color("#FF9F1C")
const UI_ACCENT_CYAN: Color = Color("#2EC4B6")
const UI_ACCENT_CORAL: Color = Color("#FF595E")

# Section 3.7: 10 Colorblind-Checked, High-Contrast Distinct Player Colors (Slot 0..9)
const PLAYER_COLORS: Array[Color] = [
	Color("#FF9F1C"), # P01 Amber Gold
	Color("#2EC4B6"), # P02 Electric Teal
	Color("#FF595E"), # P03 Coral Red
	Color("#3A86FF"), # P04 Cobalt Blue
	Color("#B565FF"), # P05 Neon Violet
	Color("#8AC926"), # P06 Acid Lime
	Color("#FF70A6"), # P07 Hot Rose
	Color("#00BBF9"), # P08 Sky Cyan
	Color("#FFCA3A"), # P09 Sun Yellow
	Color("#F15BB5"), # P10 Magenta Pulse
]

const PLAYER_COLOR_NAMES: Array[String] = [
	"Amber", "Teal", "Coral", "Cobalt", "Violet",
	"Lime", "Rose", "Cyan", "Gold", "Magenta",
]


func get_player_color(slot: int) -> Color:
	return PLAYER_COLORS[posmod(slot, PLAYER_COLORS.size())]
