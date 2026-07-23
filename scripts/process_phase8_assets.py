"""Build the Phase 8 image set from the original image-generation outputs.

The original PNG files remain in Codex's generated-images folder. This script
removes the chroma key, crops transparent subjects, and writes lightweight
WebP files for the game.
"""

from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image


PROJECT = Path(__file__).resolve().parents[1]
OUTPUT = PROJECT / "public" / "assets" / "mission"
CHROMA_TOOL = Path(
    "/Users/krishnansh/.codex/skills/.system/imagegen/scripts/remove_chroma_key.py"
)
GENERATED = Path(
    "/Users/krishnansh/.codex/generated_images/"
    "019f8dd1-3ce8-7eb3-a331-e981ff0d4d38"
)

BACKGROUNDS = {
    "intro-newsroom.webp": "call_vRl5vXSoZhMXc32c3A33iAaw.png",
    "news-desk.webp": "call_VWYnQbeYp92XugyiXIj8GXka.png",
    "reader-lab.webp": "call_O5fIFfiBWEcwFfFFeqXw949o.png",
    "revision-room.webp": "call_LgnYktWIIlw9xWfu9tgZiIPH.png",
    "completion-celebration.webp": "call_qka3xXKhJL5YYOPejd6tFFeQ.png",
}

TRANSPARENT_ASSETS = {
    "swifty": {
        "swifty-neutral.webp": "call_hkHY74Oz096QLhp24iuPH14i.png",
        "swifty-pointing.webp": "call_4odPTpdyVsRV8tV8TyD8gSQs.png",
        "swifty-thinking.webp": "call_CYeY5G3SeUguikOlbXDhDVCF.png",
        "swifty-warning.webp": "call_dwkYXAgdcO3JDm9hB0XD3fkW.png",
        "swifty-celebrating.webp": "call_kQ5sSoNl8WzXmp0XnJcr7ero.png",
    },
    "dangers": {
        "danger-password.webp": "call_pLjqBSx6KJOGrcsBpH6Fmq4Y.png",
        "danger-game-link.webp": "call_n3Pgo2lO6sslz41yDRIr5eTE.png",
        "danger-personal-details.webp": "call_o5O2k0VamPZ18jxCKsnEwEZZ.png",
        "danger-online-friend.webp": "call_66AcP7L9rLpszQgm08SnoU7Z.png",
    },
    "avatars": {
        "avatar-mika.webp": "call_Xard9bwDaMzgiXbFp40fi1zW.png",
        "avatar-ari.webp": "call_clrSpTVHdlk1GthRPi6VPHMP.png",
        "avatar-zoya.webp": "call_9iuRzAN0jtZhSsiTDSI00XNp.png",
        "avatar-leo.webp": "call_gfNc1PMX7qagolmCuMISV0Fo.png",
        "avatar-nia.webp": "call_RdSbjQFtEob7cGTIbkRuJPu5.png",
        "avatar-sam.webp": "call_MU3lUfNAkrXPTVYYG11j7JVt.png",
        "avatar-iman.webp": "call_5UqGpyi4XVefOoRBQniGXTQV.png",
        "avatar-kai.webp": "call_W3UfY9OS3lGUZV28vYRMMaMT.png",
    },
}

SIZES = {"swifty": 384, "dangers": 512, "avatars": 256}


def cover_16_9(image: Image.Image, size: tuple[int, int]) -> Image.Image:
    target_width, target_height = size
    target_ratio = target_width / target_height
    source_ratio = image.width / image.height
    if source_ratio > target_ratio:
        width = round(image.height * target_ratio)
        left = (image.width - width) // 2
        image = image.crop((left, 0, left + width, image.height))
    else:
        height = round(image.width / target_ratio)
        top = (image.height - height) // 2
        image = image.crop((0, top, image.width, top + height))
    return image.resize(size, Image.Resampling.LANCZOS)


def square_subject(image: Image.Image, size: int, padding_ratio: float = 0.08) -> Image.Image:
    rgba = image.convert("RGBA")
    alpha = rgba.getchannel("A")
    bbox = alpha.point(lambda value: 255 if value > 5 else 0).getbbox()
    if not bbox:
        raise ValueError("No visible subject remained after chroma removal.")
    subject = rgba.crop(bbox)
    padding = max(12, round(max(subject.size) * padding_ratio))
    canvas_size = max(subject.size) + (padding * 2)
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    canvas.alpha_composite(
        subject,
        ((canvas_size - subject.width) // 2, (canvas_size - subject.height) // 2),
    )
    return canvas.resize((size, size), Image.Resampling.LANCZOS)


def remove_chroma(source: Path, destination: Path) -> None:
    subprocess.run(
        [
            sys.executable,
            str(CHROMA_TOOL),
            "--input",
            str(source),
            "--out",
            str(destination),
            "--auto-key",
            "border",
            "--soft-matte",
            "--transparent-threshold",
            "18",
            "--opaque-threshold",
            "170",
            "--edge-contract",
            "1",
            "--edge-feather",
            "0.35",
            "--despill",
            "--force",
        ],
        check=True,
    )


def build() -> None:
    for filename, source_name in BACKGROUNDS.items():
        destination = OUTPUT / "backgrounds" / filename
        destination.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(GENERATED / source_name) as source:
            background = cover_16_9(source.convert("RGB"), (1600, 900))
            background.save(destination, "WEBP", quality=76, method=6)

    with tempfile.TemporaryDirectory(prefix="phase8-assets-") as temp_name:
        temp_dir = Path(temp_name)
        for category, assets in TRANSPARENT_ASSETS.items():
            for filename, source_name in assets.items():
                keyed_png = temp_dir / f"{Path(filename).stem}.png"
                remove_chroma(GENERATED / source_name, keyed_png)
                destination = OUTPUT / category / filename
                destination.parent.mkdir(parents=True, exist_ok=True)
                with Image.open(keyed_png) as keyed:
                    subject = square_subject(keyed, SIZES[category])
                    subject.save(destination, "WEBP", quality=84, method=6, exact=True)


def validate() -> None:
    total_bytes = 0
    for path in sorted(OUTPUT.rglob("*.webp")):
        total_bytes += path.stat().st_size
        with Image.open(path) as image:
            if path.parent.name == "backgrounds":
                assert image.size == (1600, 900), path
                assert image.mode == "RGB", (path, image.mode)
            else:
                assert image.mode == "RGBA", (path, image.mode)
                alpha = image.getchannel("A")
                corners = (
                    alpha.getpixel((0, 0)),
                    alpha.getpixel((image.width - 1, 0)),
                    alpha.getpixel((0, image.height - 1)),
                    alpha.getpixel((image.width - 1, image.height - 1)),
                )
                assert max(corners) <= 5, (path, corners)
        print(f"{path.relative_to(PROJECT)}  {path.stat().st_size / 1024:.1f} KiB")
    print(f"Total WebP payload: {total_bytes / 1024:.1f} KiB")


if __name__ == "__main__":
    build()
    validate()
