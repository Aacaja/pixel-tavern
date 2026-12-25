class_name PlayerProfile
extends RefCounted
## Reusable 10-player profile data structure (Spec Section 7.1).

var slot: int = 0
var player_id: String = ""
var display_name: String = ""
var primary_color: Color = Color.WHITE
var accent_color: Color = Color.WHITE
var outfit_style: int = 0
var score: int = 0
var is_mvp: bool = false
var is_local: bool = false
var is_ai: bool = false
