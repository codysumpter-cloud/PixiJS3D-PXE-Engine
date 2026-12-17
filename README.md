# Reallm — Unified PixiJS 3D

Verified local release, 2026-12-15. Open `OPEN.html` in Chrome or Edge. The file is self-contained (34,247,827 bytes); no CDN, development server, or network is required. Use the settings menu to choose a scene.

## Included
- Reallm Ruins, Hills and Sleeping Fox: preserved V18 orthographic game.
- Desert / Moisture Farmer: native perspective rendering, stitched 760m dune landscape, original palm and first-person arms, walk/sprint, procedural sky and weather, adjustable lighting, depth/normal outlines, shadow cache, sand ripples and native particle dust.
- Minimal orthographic and first-person examples: procedural terrain, tree, boxes, campfire and appropriate rendering for each camera.

All three runnable targets in the active upstream README are represented by six selectable modes, sharing a single primary PixiJS application and canvas. Orthographic and perspective use appropriate render graphs; V18 retains its auxiliary offscreen compute paths. Perspective intentionally does not render the orthographic-only effects the upstream README excludes. Keyboard, mouse, touch and gamepad input paths are present; physical mobile/controller QA has not been performed.

## Provenance and build
Base: `../Tools/Reallm-Pixi3D-QA/Reallm-v18-full.html`, SHA-256 53c72092cf7a86c700f24c80947a9d60e615e865b7df76d3e7001416e67eaaff.
Upstream: `../Reallm-Full-Repository-20261215`, branch moisture-farmer-poc, commit 7d9573685532f2fd13b77fd3f74077e8e59c020d; main ae4538ca13c263a8694924835975d2527a8b2c73. Original V18 asset and WASM payload is byte-identical.
Runtime: PixiJS 8.23.0 and @pixi/3d 0.1.0; WebGL2. No Three.js or R3F modules in the build input graph.

From this directory:
```powershell
node integrate.mjs
node enhance.mjs
node minimal-integrate.mjs
node build.mjs
node qa.cjs
node qa-preservation.cjs
```
Build scripts reuse the neighboring V18 sources/dependencies and upstream GLBs. Editable perspective code: perspective.mjs; minimal example: minimal-world.mjs; generated entry: entry-v18.mjs. Keep the upstream clone and baseline build for reproducibility.

## Verification
- build-receipt.json: original and release hashes, payload equality.
- build-inputs.json: bundled dependency graph.
- qa.json: 34/34 scene, feature, transition, geometry and animation checks; zero JS or shader console errors.
- qa-preservation.json: all 10 additional checks passed (44 total including the scene suite). Controlled day/night/rain captures use identical camera inputs with animated characters hidden: every one of 1,555,200 pixels matches V18 exactly. Original hero attack, fireball, and AudioWorklet continuity passed separately. Moving desert: 280 samples, 6.60ms median, 7.20ms p95, 6.79m walked in two seconds; no runtime errors.
- Saved PNGs: desert day/night, clear sky, dust, no ripples, no arms, animation poses, orthographic game and both minimal views.
- RTX 5070 Ti / ANGLE D3D11: stationary desert median 6.90ms, p95 7.10ms, 297 samples. Cache reused the shadow map for all 297 frames. Not a guarantee for all loads.
- Initial natural-boot comparison against V18: 97/149/114 differing pixels out of 518,400 in dry day/night/rain respectively, with mean absolute channel error below 0.008; the camera/actor initial state was not matched, so this is not proof of exact parity.

## Deliberate scope
Exact C++ pixel-for-pixel perspective parity is not established. The procedural minimal example uses a seeded JS random generator, not an identical C++ random sequence; dust uses Pixi quads and the arms use a composited camera-space render graph instead of the native GL depth-range technique. WebGPU remains unverified. Desktop CLI, Blender tooling, docs and divergent historical branches are preserved in the upstream clone, not executed inside the browser. The older divergent Cursor branch is not merged. Basalt V20 is preserved separately, not part of this Reallm integration. No redistribution license was established for upstream content: keep this local/private pending rights verification.

Release SHA-256: dcbf2b7c983dd9c8b82b9893ab0c3c8b0b5ef2c780f2e33b612a11aa361ae2d9.
