"""Build the mobile website and its distribution ZIP from the shared single-player game."""

from hashlib import sha256
from pathlib import Path
from shutil import copy2
import json
import re
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

from PIL import Image, ImageOps


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SOURCE = ROOT / "接梗"
OUTPUT = ROOT / "接梗-手机成品"


def game_files():
    files = [p for p in SOURCE.iterdir() if p.suffix in {".css", ".js", ".png", ".jpg"}]
    files += sorted((SOURCE / "generated_images").glob("*.png"))
    files += [p for p in (SOURCE / "stickers").iterdir() if p.suffix in {".png", ".gif", ".webp"}]
    return sorted([SOURCE / "explore.html", *files])


def write_website(web):
    web.mkdir()
    files = game_files()
    converted = {
        path.relative_to(SOURCE).as_posix(): path.relative_to(SOURCE).with_suffix(".webp").as_posix()
        for path in files if path.suffix == ".png" and path.parent.name != "stickers"
    }
    # Match full filenames so shorter names like library.png don't alter other filenames.
    references = re.compile("|".join(map(re.escape, sorted(converted, key=len, reverse=True))))
    for path in files:
        name = path.relative_to(SOURCE).as_posix()
        target = web / ("index.html" if name == "explore.html" else converted.get(name, name))
        target.parent.mkdir(parents=True, exist_ok=True)
        if name in converted:
            with Image.open(path) as image:
                image.thumbnail((1536, 1536), Image.Resampling.LANCZOS)
                image.save(target, quality=85, method=6)
        elif path.suffix in {".css", ".js", ".html"}:
            source = references.sub(lambda match: converted[match[0]], path.read_text(encoding="utf-8"))
            if name == "explore.html":
                source = source.replace("<body>", """<meta name="theme-color" content="#182b28">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<body>""").replace("</body>", '<script src="pwa.js"></script>\n</body>')
                source = source.replace('选择章节</button></div>', '选择章节</button>\n<p id="offline-status" class="offline-status" role="status" hidden></p></div>', 1)
            target.write_text(source, encoding="utf-8")
        else:
            copy2(path, target)

    icon_path = ROOT / "接梗-Windows打包" / "Game.ico"
    with Image.open(icon_path) as icon:
        icon = icon.convert("RGBA")
        base = Image.new("RGBA", icon.size, "#182b28")
        base.alpha_composite(icon)
        for size in (180, 192, 512):
            ImageOps.fit(base, (size, size), Image.Resampling.LANCZOS).convert("RGB").save(web / f"icon-{size}.png")
    manifest = {
        "id": "./", "name": "接梗 · 单人模式", "short_name": "接梗", "lang": "zh-CN",
        "start_url": "./", "scope": "./", "display": "standalone",
        "theme_color": "#182b28", "background_color": "#182b28",
        "icons": [
            {"src": f"icon-{size}.png", "sizes": f"{size}x{size}", "type": "image/png"}
            for size in (192, 512)
        ],
    }
    (web / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    copy2(HERE / "pwa.js", web)
    precache = sorted(path.relative_to(web).as_posix() for path in web.rglob("*") if path.is_file())
    worker = (HERE / "worker.js").read_text(encoding="utf-8")
    version = sha256(worker.encode())
    for name in precache:
        version.update(name.encode())
        version.update(sha256((web / name).read_bytes()).digest())
    (web / "sw.js").write_text(worker.replace("__VERSION__", version.hexdigest()[:16])
                              .replace("__GAME_FILES__", json.dumps(precache)), encoding="utf-8")


def main():
    with TemporaryDirectory(dir=ROOT, prefix=".mobile-build-") as temp:
        stage = Path(temp)
        write_website(stage / "web")
        for name in ("serve.py", "start-mobile.cmd", "手机试玩说明.md"):
            copy2(HERE / name, stage)
        files = sorted(p for p in stage.rglob("*") if p.is_file())
        bundle = stage / "接梗-单人手机版.zip"
        with ZipFile(bundle, "w", ZIP_DEFLATED) as archive:
            for source in files:
                archive.write(source, source.relative_to(stage))
        for source in [*files, bundle]:
            target = OUTPUT / source.relative_to(stage)
            target.parent.mkdir(parents=True, exist_ok=True)
            source.replace(target)
        print(f"已生成 {OUTPUT / bundle.name}（{(OUTPUT / bundle.name).stat().st_size / 1024**2:.1f} MB）")


if __name__ == "__main__":
    main()
