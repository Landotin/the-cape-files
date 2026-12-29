---
name: bob
description: Model 3D parts and scenes with Bob, a headless modeler and path tracer. Use to make solid parts for printing, GLB models for three.js or Blender, or rendered product shots, from a short script.
---

# Modeling with Bob

Run `bob spec` first: the grammar, shapes, operations, materials, lights, pitfalls and an example.
Read `bob spec materials`, `scene`, `anim`, `rig` (skeletons, poses, characters that move),
`sculta` (gears, threads, text, lofts, deforms, copies) or `cli` only when you need them. Through
MCP the same steps are the tools `spec`, `eval`, `render` (it shows you the PNG) and `inspect`.

## The loop

1. Write the script (`s.pipe`).
2. `bob eval s.pipe` (milliseconds): a line per part. `WT=ok` is watertight, `WT=NO` leaks near
   `open_at`; `pieces` shows when it is not in one piece, `g` when it has holes through it (a mug
   with a handle has 1). Warnings name likely mistakes, such as a cut that misses, parts that
   almost touch or a piece held twice. (`--json` gives programs the same.)
3. Fix until every part is watertight, in as many pieces as you meant, with no warnings. Check
   sizes and contact from the boxes (a cup stands on a table when their z values meet): no render
   needed. An error gives the line and column: fix exactly that.
4. Look once: `bob eval -q --preview --render s.png s.pipe` (400 px, 8 samples).
5. Final: `bob eval -q --render s.png --out s.glb s.pipe`. `--out` writes the last part
   (all the parts bound to a skeleton, if there are any) and a warning names the rest; add
   `--scene` for every part, with the lights and camera. `-q` leaves out the report.

A part has one material: keep differently coloured pieces as separate parts.

For several models, or sizes of one, use one call: `bob eval --out-dir out a.pipe b.pipe`, or
`--variant w=0.8 --variant 'w=1.6;top="steel"'`, which replace the script's top-level `w = ...`
(MCP: `scripts`, `sets` and `out_dir`). See the end of `bob spec cli`.

## One more example

```
vase = revolve(spline([(0,0), (0.05,0), (0.09,0.06), (0.06,0.18), (0.035,0.24), (0.045,0.28)], 8), segs=64)
  | shell(0.003) | smooth() | mat("ceramic", color=(0.485,0.626,0.798))
lawn = box(40, 40, 0.1, z0=-0.1) | mat(color="#89b36c", roughness=1)
world(physical=2, sun=(-0.5,-1,0.35))
render(size=(800,800), spp=64)
```

## Tips

- Colours are sRGB, as in CSS. Light `power` is in watts and falls off with distance: about 10 W for
  an area light half a metre from a small part, 300 W at 2 to 3 metres for a table, `world(sun=...)`
  outdoors. With `light(at=[p1, p2, ...])` each light gets the full `power`.
- `revolve` anything round (vases, pawns, bottles). `tube(path, [r0, r1])` tapers along a path (a
  spout, a leg). `subsurf(n)` smooths a coarse cage.
- `at=` takes a list of points, so one `cut` drills a whole bolt pattern.
- A `thread` starts at z=0, not centred: `align_z0(z)` it onto a bolt head, overlapping a little,
  then `add`. Two gears of one module mesh at `module * (z1 + z2) / 2`, the second turned
  `180 / z2` degrees when `z2` is even.
- Trees, characters, water, node groups for a game engine, motion or realistic outdoor renders: read
  `scenes.md`, in this folder, first.
- three.js and Blender read the GLB directly (Y-up). `tools/blender/bob_import.py` imports a `--scene`
  GLB or a `.pipe` with Bob's shaders rebuilt as node materials.
- **`v1.3.1` / `bob-gpu` rules:**
  - `fog`, `rain`, and `fur` are CPU-only; omit them in `bob-gpu` scripts.
  - No `enumerate()` in script expressions — use `range(len(...))`.
  - `mirror(x)` keeps the original geometry; do not join the original a second time.
  - `box | unwrap()` rotates textures 90° and `tscale` tiles from origin. For upright, seamless image backdrops, load a 4-vertex `1×1` UV-mapped vertical quad OBJ (`kit/models/unit_quad.obj`).
  - Render exact-`t` keyframes by setting `t = <sec>` at the top with `frames=1`.
  - Multi-frame `render(frames=N, fps=24)` with `-o dir/shot.png` outputs `shot_0000.png ... shot_{N-1}.png`.
  - **Scale before move:** `sphere(r, at=(x,y,z)) | scale(sx,sy,sz)` scales the position `(x,y,z)` too (e.g. dropping sky clouds into street level). Always build centered at origin, apply `scale(...)`, then `move(x,y,z)` last.
  - **FPS-aware frame counts:** Always compute `frames = max(1, int(round(duration_sec * fps)))` when changing FPS (e.g. 24 -> 30 fps). Never hardcode `endFrame - startFrame` from a 24 fps manifest or 30 fps renders will play 25% too fast.
  - **Bright stylized daylight & matte roads:** `world(physical=2.2)` can look overcast/slate-grey on stylized cartoons; use explicit gradient `world(top="#2578e0", horizon="#9dd6ff", bottom="#d4ecff", strength=1.35)` + `light("sun", ...)` and use `mat("concrete", ...)` (not `"plastic"`) for asphalt/sidewalks to avoid wet-ice floor reflections.
  - **Local GPU vs. Colab `bob-gpu`:** When a local CUDA card is available (`bob-gpu devices`), render directly with `bob-gpu render --gpu`; on CPU-only VMs, preview at `270x480 @ 8fps, spp=4` and run full renders on Colab T4 (`BOB_GPU_LIB=/usr/lib64-nvidia/libcuda.so.1`, denoised `spp=8–12, bounces=3` or `720x1280 spp=12 b=3`).


