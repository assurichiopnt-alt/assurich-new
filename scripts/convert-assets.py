"""Convert ASSURICH product images and datasheets from D:\\DATA1 into the website.

Usage (from the project folder D:\\ASSURICHnew):
    pip install pillow
    python scripts/convert-assets.py            # source = D:\\DATA1
    python scripts/convert-assets.py E:\\DATA1   # other source folder
    python scripts/convert-assets.py D:\\DATA1 --force       # redo every file
    python scripts/convert-assets.py D:\\DATA1 --keep-white  # keep white background
    python scripts/convert-assets.py D:\\DATA1 --force --tol=45  # cut more (if white is left)
    python scripts/convert-assets.py D:\\DATA1 --force --gap=0.00002  # remove even tinier gaps
    python scripts/convert-assets.py D:\\DATA1 --force --edge=4  # protect white products more
    python scripts/convert-assets.py D:\\DATA1 --force --cut=D:\\DATA1_dicut_work  # use my own cut-outs first
Products listed in scripts/cutout-skip.txt keep their white background.
Cut-out needs:  python -m pip install --user numpy scipy

Reads scripts/asset-map.json and writes:
    assets/products/<id>/thumb.webp   800x500 on white (product cards)
    assets/products/<id>/NN.webp      max 1400 px (detail gallery)
    assets/datasheets/<id>/<name>.pdf (copied)
Existing output files are skipped, so it is safe to run again.
"""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

try:
    import numpy as np
    from scipy import ndimage
except ImportError:  # cut-out needs: python -m pip install --user numpy scipy
    np = None

FORCE = "--force" in sys.argv
CUTOUT = "--keep-white" not in sys.argv
GAP = next((float(a.split("=")[1]) for a in sys.argv if a.startswith("--gap=")), 0.00008)
EDGE = next((float(a.split("=")[1]) for a in sys.argv if a.startswith("--edge=")), 6)
DARK = next((float(a.split("=")[1]) for a in sys.argv if a.startswith("--dark=")), 0.35)
TOL = next((int(a.split("=")[1]) for a in sys.argv if a.startswith("--tol=")), 30)

ROOT = Path(__file__).resolve().parent.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
SOURCE = Path(ARGS[0]) if ARGS else Path(r"D:\DATA1")
SKIP_FILE = ROOT / "scripts" / "cutout-skip.txt"
SKIP = {line.strip() for line in SKIP_FILE.read_text(encoding="utf-8").splitlines() if line.strip() and not line.startswith("#")} if SKIP_FILE.exists() else set()
CUT_DIR = next((Path(a.split("=", 1)[1]) for a in sys.argv if a.startswith("--cut=")), None)
CUT_INDEX = {}
if CUT_DIR and CUT_DIR.exists():  # hand-made cut-outs, found by file name anywhere in that folder
    for f in CUT_DIR.rglob("*"):
        if f.suffix.lower() in (".png", ".webp", ".tif", ".tiff"):
            CUT_INDEX.setdefault(f.stem.lower(), f)
MAP = json.loads((ROOT / "scripts" / "asset-map.json").read_text(encoding="utf-8"))


def cut_white(img):
    """Make the light studio background transparent (background = colour of the photo border)."""
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    h, w = rgb.shape[:2]
    border = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
    ref = np.median(border, axis=0)
    if ref.min() < 170:  # dark / busy background: leave the photo as it is
        return img.convert("RGBA")
    dist = np.abs(rgb - ref).max(axis=2)
    lo, hi = rgb.min(axis=2), rgb.max(axis=2)
    light = (dist < TOL) | ((lo > 225) & (hi - lo < 24))
    # outlines / soft shading act as a wall, so a white product is not eaten with the background
    gray = rgb.mean(axis=2)
    grad = np.hypot(ndimage.sobel(gray, 0), ndimage.sobel(gray, 1)) / 8
    wall = ndimage.binary_dilation(grad > EDGE, iterations=1)
    labels, _ = ndimage.label(light & ~wall)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    bg = np.isin(labels, edge[edge > 0])
    # closed gaps: background colour seen through the product, framed by dark metal.
    # White product panels are framed by light outlines, so they stay.
    flat = light & ~bg & ~wall & (dist < 14)
    ilab, n_in = ndimage.label(flat)
    if n_in:
        idx = np.arange(1, n_in + 1)
        isize = ndimage.sum(flat, ilab, idx)
        ring_lab = ndimage.grey_dilation(ilab, size=15)
        ring_lab[ilab > 0] = 0
        dark_share = ndimage.mean(gray < 170, ring_lab, idx)
        bg |= np.isin(ilab, idx[(isize > h * w * GAP) & (dark_share > DARK)])
    # let the background swallow the thin wall line that touches it
    bg |= ndimage.binary_dilation(bg, iterations=2) & light & (dist < TOL * 0.6)
    keep = ndimage.binary_opening(~bg, iterations=1)
    lab, n = ndimage.label(keep)
    if n > 1:  # drop specks
        sizes = ndimage.sum(keep, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v > h * w * 0.0005])
    alpha = Image.fromarray((keep * 255).astype("uint8")).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1))
    out = img.convert("RGBA")
    out.putalpha(alpha)
    box = alpha.getbbox()
    return out.crop(box) if box else out


def to_rgb(img):
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[-1])
        return bg
    return img.convert("RGB")


def make_thumb(img, out):
    clear = img.mode == "RGBA"
    canvas = Image.new("RGBA" if clear else "RGB", (800, 500), (0, 0, 0, 0) if clear else (255, 255, 255))
    fit = img.copy()
    fit.thumbnail((740, 460), Image.LANCZOS)
    pos = ((800 - fit.width) // 2, (500 - fit.height) // 2)
    canvas.paste(fit, pos, fit if clear else None)
    canvas.save(out, "WEBP", quality=82, method=4)


def main():
    if CUTOUT and np is None:
        print("!! numpy/scipy not installed - white background will NOT be removed.")
        print("   Run:  python -m pip install --user numpy scipy   then run this script again with --force")
        return
    done = skipped = missing = 0
    print(f"Converting {len(MAP)} files from {SOURCE} ...", flush=True)
    if CUT_DIR:
        print(f"Hand cut-outs found in {CUT_DIR}: {len(CUT_INDEX)} files", flush=True)
    for item in MAP:
        src = SOURCE / item["src"].replace("\\", "/")
        dst = ROOT / item["dst"]
        hand = CUT_INDEX.get(src.stem.lower())
        if hand is not None:
            src = hand
        if not src.exists() and src.suffix.lower() != ".pdf":
            # cut-out versions saved as PNG/WebP with the same name are used too
            for ext in (".png", ".webp", ".PNG", ".jpeg"):
                if src.with_suffix(ext).exists():
                    src = src.with_suffix(ext)
                    break
        if not src.exists():
            print("MISSING", src)
            missing += 1
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix.lower() == ".pdf":
            if dst.exists():
                skipped += 1
                continue
            shutil.copy2(src, dst)
            done += 1
            continue
        thumb = ROOT / item["thumb"] if item.get("thumb") else None
        if not FORCE and dst.exists() and (thumb is None or thumb.exists()) and dst.stat().st_mtime >= src.stat().st_mtime:
            skipped += 1
            continue
        with Image.open(src) as raw:
            has_alpha = raw.mode in ("RGBA", "LA") or (raw.mode == "P" and "transparency" in raw.info)
            if has_alpha:  # already cut out by hand
                img = ImageOps.exif_transpose(raw).convert("RGBA")
                box = img.getchannel("A").getbbox()
                img = img.crop(box) if box else img
            else:
                img = to_rgb(raw)
                img.thumbnail((1400, 1400), Image.LANCZOS)  # shrink first: cut-out is much faster
                if CUTOUT and dst.parent.name not in SKIP:
                    img = cut_white(img)
            big = img.copy()
            big.thumbnail((1400, 1400), Image.LANCZOS)
            big.save(dst, "WEBP", quality=82, method=4)
            if thumb:
                make_thumb(img, thumb)
        done += 1
        print(f"[{done + skipped + missing}/{len(MAP)}] {dst.relative_to(ROOT)}", flush=True)
    print(f"Finished: {done} converted, {skipped} already there, {missing} missing.")


if __name__ == "__main__":
    main()
