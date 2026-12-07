# M4 Scene Tier 3 — True 3D Spatial / Physical Scene (`tier3-three`)

Use this contract ONLY when `scripts/route-scene.mjs` selects `tier3-three` (true 3D geometry, occlusion, orbital inspection, elevation topography, mechanical cutaways, or spatial physics where 2D/2.5D cannot faithfully convey the structure).

## Packaging & Verification Rules
1. **Self-Contained Directory Delivery:** Bundle local pinned `vendor/three.min.js` (and controls if used) inside the artifact directory; never depend on fragile live CDNs and never claim verified 3D execution without observed WebGL rendering.
2. **Semantic Restraint:** Keep the 3D viewport visually aligned with the active Iconic Visual World (restrained lighting, calibrated camera angles, clean background plane — no gratuitous neon bloom). Keep exact numbers, equations, legends, and the Entity Inspector in crisp HTML overlays/panels.
3. **Camera & Fallback:** Provide preset camera bookmarks matching narrative beats plus a Reset Camera button, and include a readable 2D summary/evidence block for print/static or WebGL-disabled environments.
4. **QA Hook:** Expose `window.__SCENE_INSPECT__()` reporting real `THREE.REVISION`, `rendererType: 'WebGL3D'`, current camera target/beat/scenario, deterministic model metrics, and any WebGL errors.
