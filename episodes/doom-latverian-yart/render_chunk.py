"""Fast 1080x1920 EEVEE Next GPU renderer for pre-built `doom_latverian_yart.blend`."""
import pathlib
import sys
import time
import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
f_start = int(argv[0])
f_end = int(argv[1])
samples = int(argv[2]) if len(argv) > 2 else 16

FRAMES_DIR = pathlib.Path("/mnt/large-storage/blender/cache/renders/doom_latverian_yart")
FRAMES_DIR.mkdir(parents=True, exist_ok=True)

sc = bpy.context.scene
sc.render.resolution_x = 1080
sc.render.resolution_y = 1920
sc.render.resolution_percentage = 100
sc.eevee.taa_render_samples = samples
sc.render.image_settings.file_format = "JPEG"
sc.render.image_settings.quality = 98
sc.render.image_settings.color_mode = "RGB"

t0 = time.time()
total = f_end - f_start + 1
for idx, f in enumerate(range(f_start, f_end + 1), start=1):
    sc.frame_set(f)
    sc.render.filepath = str(FRAMES_DIR / f"frame_{f:04d}.jpg")
    bpy.ops.render.render(write_still=True)
    if idx % 150 == 0 or f == f_end:
        el = time.time() - t0
        print(f"  [CHUNK {f_start}-{f_end}] {idx}/{total} ({el/idx:.2f}s/f, {el:.0f}s elapsed)", flush=True)
