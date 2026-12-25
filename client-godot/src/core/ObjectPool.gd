class_name ObjectPool
extends RefCounted
## Zero-GC reusable object pool (Section 5.2) for VFX particles, pill chat bubbles, and popups.

var _factory: Callable
var _reset_fn: Callable
var _free_items: Array = []
var _active_items: Array = []
var _max_capacity: int = 128


func _init(factory: Callable, reset_fn: Callable = Callable(), prewarm: int = 0, max_capacity: int = 128) -> void:
	_factory = factory
	_reset_fn = reset_fn
	_max_capacity = maxi(1, max_capacity)
	for _i in range(mini(prewarm, _max_capacity)):
		var item = _factory.call()
		if _reset_fn.is_valid():
			_reset_fn.call(item)
		_free_items.append(item)


func acquire():
	var item = null
	if not _free_items.is_empty():
		item = _free_items.pop_back()
	elif _active_items.size() < _max_capacity:
		item = _factory.call()
	else:
		# Recycle oldest active item when capacity reached (strict zero-allocation ceiling)
		item = _active_items.pop_front()
		if _reset_fn.is_valid():
			_reset_fn.call(item)
	_active_items.append(item)
	return item


func release(item) -> void:
	var idx := _active_items.find(item)
	if idx != -1:
		_active_items.remove_at(idx)
	if _reset_fn.is_valid():
		_reset_fn.call(item)
	if _free_items.find(item) == -1:
		_free_items.append(item)


func release_all() -> void:
	for item in _active_items:
		if _reset_fn.is_valid():
			_reset_fn.call(item)
		_free_items.append(item)
	_active_items.clear()


func active_count() -> int:
	return _active_items.size()


func free_count() -> int:
	return _free_items.size()


func total_count() -> int:
	return _active_items.size() + _free_items.size()


func get_active_items() -> Array:
	return _active_items
