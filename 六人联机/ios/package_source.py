"""Rebuild the iOS source handoff with the current shared web assets."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import json
import plistlib
import re
import xml.etree.ElementTree as ET

from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
ios = root / "ios"
assets = ios / "JieGeng" / "Assets.xcassets"


def create_icons():
    image = Image.new("RGB", (1024, 1024), "#153c36")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((254, 270, 770, 658), radius=60, fill="#fff4d8")
    draw.polygon([(316, 604), (316, 764), (470, 628)], fill="#fff4d8")
    draw.rounded_rectangle((346, 392, 676, 436), radius=16, fill="#bd7635")
    draw.rounded_rectangle((346, 502, 580, 546), radius=16, fill="#bd7635")
    image.save(assets / "AppIcon.appiconset" / "Icon.png", optimize=True)
    image.resize((256, 256), Image.Resampling.LANCZOS).save(assets / "GameMark.imageset" / "Mark.png", optimize=True)


def verify_layout():
    info = plistlib.loads((ios / "JieGeng/Info.plist").read_bytes())
    host = info["JieGengGameHost"]
    assert re.fullmatch(r"[a-z0-9.-]+\.chatgpt\.site", host)
    assert info["CFBundleIdentifier"] == "$(PRODUCT_BUNDLE_IDENTIFIER)"
    catalog = json.loads((assets / "AppIcon.appiconset/Contents.json").read_text(encoding="utf-8"))
    for icon in catalog["images"]:
        file = assets / "AppIcon.appiconset" / icon["filename"]
        with Image.open(file) as image:
            assert image.size == (1024, 1024) and image.mode == "RGB"
    project = (ios / "JieGeng.xcodeproj/project.pbxproj").read_text(encoding="utf-8")
    scheme = ET.parse(ios / "JieGeng.xcodeproj/xcshareddata/xcschemes/JieGeng.xcscheme")
    for ref in scheme.findall(".//BuildableReference"):
        assert ref.attrib["BlueprintIdentifier"] + " = {isa = PBXNativeTarget;" in project
    identifiers = set(re.findall(r"(?m)^\s*([A-F0-9]{24}) = \{isa", project))
    assert set(re.findall(r"\b[A-F0-9]{24}\b", project)) == identifiers
    assert 'path = ../web;' in project
    for f in ("App.swift", "GameEndpoint.swift", "GameViewController.swift", "Info.plist"):
        assert (ios / "JieGeng" / f).is_file() and f in project
    web = root / "web"
    assert (web / "index.html").is_file() and (web / "story.js").is_file()
    assert all((web / "art" / f"{i}.{'jpg' if i == 3 else 'png'}").is_file() for i in range(6))


def write_archive():
    target = root / "release" / "JieGeng-iOS-Xcode.zip"
    target.parent.mkdir(parents=True, exist_ok=True)
    ios_files = [ios / "TestFlight.md", *sorted((ios / "JieGeng").rglob("*")), *sorted((ios / "JieGeng.xcodeproj").rglob("*"))]
    web_files = sorted((root / "web").rglob("*"))
    with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
        for file in (*ios_files, *web_files):
            if not file.is_file() or {"xcuserdata", "DerivedData"}.intersection(file.parts):
                continue
            archive.write(file, file.relative_to(root).as_posix())
    with ZipFile(target) as archive:
        assert archive.testzip() is None
        assert {"web/index.html", "ios/JieGeng.xcodeproj/project.pbxproj", "ios/TestFlight.md"} <= set(archive.namelist())
        assert all(not name.endswith((".p8", ".p12", ".mobileprovision", ".ipa")) for name in archive.namelist())
        print(f"PASS project and archive checks: {len(archive.namelist())} files, {target.stat().st_size:,} bytes")


if __name__ == "__main__":
    create_icons()
    verify_layout()
    write_archive()
