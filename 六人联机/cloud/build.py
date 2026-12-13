"""Package the shared browser game as a self-contained Sites Worker."""
from pathlib import Path
import base64
import json
import shutil
import sys

from PIL import Image


def build(source: Path, destination: Path, project_id: str) -> None:
    browser = source / "web"
    cloud = source / "cloud"
    assets = {}
    source_files = {
        "index.html": "text/html",
        "style.css": "text/css",
        **{name + ".js": "text/javascript" for name in ("story", "game", "net", "ui", "qr", "nacl")},
        "TweetNaCl-LICENSE.txt": "text/plain",
        "app.js": "text/javascript",
        "app-sw.js": "text/javascript",
        "app.webmanifest": "application/manifest+json",
    }
    for name, media_type in source_files.items():
        assets["/" + name] = [media_type + "; charset=utf-8", (browser / name).read_text(encoding="utf-8"), False]
    assets["/index.html"][1] = assets["/index.html"][1].replace(
        "</head>",
        '<link rel="manifest" href="/app.webmanifest"><link rel="apple-touch-icon" href="/icons/192.png"></head>',
    ).replace('<script src="ui.js">', '<script src="/app.js"></script><script src="ui.js">')
    assets["/"] = assets["/index.html"]
    assets["/app"] = ["text/html; charset=utf-8", (cloud / "app.html").read_text(encoding="utf-8"), False]

    from io import BytesIO
    from PIL import ImageDraw

    for size in (192, 512):
        image = Image.new("RGB", (512, 512), "#153c36")
        draw = ImageDraw.Draw(image)
        draw.rounded_rectangle((127, 135, 385, 329), radius=30, fill="#fff4d8")
        draw.polygon([(158, 302), (158, 382), (235, 314)], fill="#fff4d8")
        draw.rounded_rectangle((173, 196, 338, 218), radius=8, fill="#bd7635")
        draw.rounded_rectangle((173, 251, 290, 273), radius=8, fill="#bd7635")
        output = BytesIO()
        image.resize((size, size), Image.Resampling.LANCZOS).save(output, "PNG", optimize=True)
        assets[f"/icons/{size}.png"] = ["image/png", base64.b64encode(output.getvalue()).decode("ascii"), True]

    for i in range(6):
        name = f"{i}." + ("jpg" if i == 3 else "png")
        with Image.open(browser / "art" / name) as image:
            image.thumbnail((1440, 1440), Image.Resampling.LANCZOS)
            output = BytesIO()
            image.convert("RGB").save(output, "WEBP", quality=83, method=6)
        assets["/art/" + name] = ["image/webp", base64.b64encode(output.getvalue()).decode("ascii"), True]

    worker = (
        (cloud / "rooms.mjs").read_text(encoding="utf-8").replace("export async function roomApi", "async function roomApi")
        + "\nconst assets = " + json.dumps(assets, ensure_ascii=True, separators=(",", ":")) + ";\n"
        + (cloud / "worker.mjs").read_text(encoding="utf-8")
    )
    (destination / "dist/server").mkdir(parents=True, exist_ok=True)
    (destination / "dist/server/index.js").write_text(worker, encoding="utf-8", newline="\n")
    (destination / ".openai").mkdir(exist_ok=True)
    (destination / ".openai/hosting.json").write_text(
        json.dumps({"project_id": project_id, "d1": "DB", "r2": None}, indent=2) + "\n", encoding="utf-8"
    )
    (destination / "drizzle").mkdir(exist_ok=True)
    for migration in sorted(cloud.glob("*.sql")):
        shutil.copyfile(migration, destination / "drizzle" / migration.name)
    (destination / "package.json").write_text('{"private":true,"type":"module"}\n', encoding="utf-8")
    print(f"Packaged {len(assets)} routes, {len(worker.encode('utf-8')):,} bytes")


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
