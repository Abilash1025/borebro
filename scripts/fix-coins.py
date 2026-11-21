from pathlib import Path

from PIL import Image

src_dir = Path(
    r"C:\Users\Ravichandran Abilash\.cursor\projects\c-Users-Ravichandran-Abilash-Videos-Boring\assets"
)
out_dir = Path(r"c:\Users\Ravichandran Abilash\Videos\Boring\public\toys")
out_dir.mkdir(parents=True, exist_ok=True)

candidates = {
    "heads": [src_dir / "coin-heads.jpg", out_dir / "coin-heads.jpg"],
    "tails": [src_dir / "coin-tails.jpg", out_dir / "coin-tails.jpg"],
}


def load_first(paths: list[Path]) -> tuple[Image.Image, Path]:
    for path in paths:
        if path.exists():
            return Image.open(path).convert("RGBA"), path
    raise FileNotFoundError(paths)


def is_checker(r: int, g: int, b: int) -> bool:
    mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn > 22:
        return False
    avg = (r + g + b) / 3
    return avg > 145


def process(img: Image.Image) -> Image.Image:
    width, height = img.size
    px = img.load()
    assert px is not None
    for y in range(height):
        for x in range(width):
            r, g, b, _a = px[x, y]
            if is_checker(r, g, b):
                px[x, y] = (0, 0, 0, 0)

    xs: list[int] = []
    ys: list[int] = []
    for y in range(height):
        for x in range(width):
            if px[x, y][3] > 20:
                xs.append(x)
                ys.append(y)
    if not xs:
        return img

    minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
    cx = (minx + maxx) / 2
    cy = (miny + maxy) / 2
    rad = max(maxx - minx, maxy - miny) / 2 * 0.985

    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    opx = out.load()
    assert opx is not None
    for y in range(height):
        for x in range(width):
            if (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad:
                opx[x, y] = px[x, y]

    pad = 4
    left = max(0, int(cx - rad) - pad)
    top = max(0, int(cy - rad) - pad)
    right = min(width, int(cx + rad) + pad)
    bottom = min(height, int(cy + rad) + pad)
    cropped = out.crop((left, top, right, bottom))

    size = max(cropped.size)
    square = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - cropped.size[0]) // 2
    oy = (size - cropped.size[1]) // 2
    square.paste(cropped, (ox, oy))
    return square.resize((512, 512), Image.Resampling.LANCZOS)


def main() -> None:
    for name, paths in candidates.items():
        img, used = load_first(paths)
        print(f"processing {name} from {used}")
        result = process(img)
        dest = out_dir / f"coin-{name}.png"
        result.save(dest)
        print(f"saved {dest} {result.size}")


if __name__ == "__main__":
    main()
