# Pixel Tavern v3 — Blender & Blockbench 3D Asset Pipeline

本目录包含面向 **Modern HD-2D（现代写实像素风）** 的可复用 Blender Python（`bpy`）批处理脚本，对应重构方案书 **第 4 节** 的标准资产管线。

## 核心资产标准

1. **统一世界像素密度（PPU）**：`32 px / 米`（`64×64` 无缝贴图 = `2.0 m × 2.0 m`），严禁 Mixels。
2. **标准交付格式**：二进制 `.glb`（glTF 2.0），禁止对像素纹理启用有损压缩（WebP/JPEG/Basis 有损）。
3. **双 UV 通道规范**：
   - `UVMap`（`TEXCOORD_0` / UV1）：像素 PBR 贴图（Albedo / Normal / Roughness / Metallic），按 `32 px/m` 网格对齐展开，在 Godot 中强制 `filter_nearest`。
   - `UVLightmap`（`TEXCOORD_1` / UV2）：静态烘焙光照贴图与 AO，无重叠打包展开（Margin ≥ 0.02），在 Godot 中允许 `filter_linear`。
4. **命名约定**：
   - `static_*`：不参与独立交互的建筑与背景静物，按材质自动合批并删除底面/背面不可见废面。
   - `prop_*`：可独立交互道具（酒杯、高脚凳、飞镖盘、DJ 台等），自动归一化缩放并将锚点归位至底面中心 `(0.5, 0)`。
   - `col_*`：简化碰撞体网格（自动导出为不可见物理碰撞占位）。

## 使用方式（Blender 4.0+ CLI）

### 1. 预处理、校准锚点/缩放、合批并生成 UV2 导出 `.glb`
```bash
blender --background input_tavern.blend --python tools/blender/prepare_assets.py -- \
  --out client-godot/assets/models/static_tavern_shell.glb \
  --ppu 32 \
  --tex-size 64
```

### 2. Cycles 静态冷暖光照与 AO 烘焙（2700K–3500K 暖光 + 5500K–7500K 都市冷光）
```bash
blender --background input_tavern.blend --python tools/blender/bake_lightmap.py -- \
  --out client-godot/assets/textures/lightmaps/tavern_lightmap.png \
  --res 1024 \
  --samples 128
```

> **Phase 1 无 Blender 环境说明**：仓库同时提供零依赖脚本 [generate_greybox_assets.py](../assets/generate_greybox_assets.py)，可直接生成符合上述全部规范的 `.glb` 双 UV 灰盒模型、32 px/m 现代 PBR 像素贴图、解析烘焙 UV2 光照贴图与 `36×56 px` 现代角色图集。
