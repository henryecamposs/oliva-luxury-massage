# Fecha y hora: 2026-12-19 15:35:00-04:00
# Optimiza los iconos PNG, logotipos y banner oficiales de Oliva Luxury Massage hacia public/assets/
# Genera además variantes limpias tintadas para fondos oscuros e iconos PWA (192, 512, maskable, apple-touch).

import os
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(r"c:\Users\DELL\Documents\dPana Projects\oliva luxury massage")
SRC_DIR = ROOT / "icons"
OUT_ASSETS = ROOT / "public" / "assets"
OUT_ICONS = OUT_ASSETS / "icons"
OUT_PWA = ROOT / "public" / "pwa"

OUT_ICONS.mkdir(parents=True, exist_ok=True)
OUT_PWA.mkdir(parents=True, exist_ok=True)

ICON_MAP = {
    "icon (2).png": "toallas-calientes",
    "icon (3).png": "piedras-calientes",
    "icon (4).png": "compresas-herbales",
    "icon (5).png": "atencion-personalizada",
    "icon (6).png": "whatsapp",
    "icon (7).png": "citas",
    "icon (8).png": "camara-servicios",
    "icon (9).png": "facturacion",
    "icon (10).png": "blog",
    "icon (11).png": "aromaterapia",
    "icon (12).png": "horario",
    "icon (13).png": "oliva-loto",
    "icon (14).png": "perfil-admin",
    "icon (15).png": "ajustes",
    "icon (16).png": "inicio",
}


def trim_alpha(im: Image.Image, pad_ratio: float = 0.06) -> Image.Image:
    rgba = im.convert("RGBA")
    alpha = rgba.split()[-1]
    # Ignore tiny stray pixels with very low alpha
    mask = alpha.point(lambda a: 255 if a > 12 else 0)
    bbox = mask.getbbox()
    if not bbox:
        return rgba
    x0, y0, x1, y1 = bbox
    w, h = x1 - x0, y1 - y0
    pad_x = int(w * pad_ratio)
    pad_y = int(h * pad_ratio)
    x0 = max(0, x0 - pad_x)
    y0 = max(0, y0 - pad_y)
    x1 = min(rgba.width, x1 + pad_x)
    y1 = min(rgba.height, y1 + pad_y)
    return rgba.crop((x0, y0, x1, y1))


def fit_square(im: Image.Image, size: int, margin_ratio: float = 0.06) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = int(size * (1 - 2 * margin_ratio))
    copy = im.copy()
    copy.thumbnail((inner, inner), Image.Resampling.LANCZOS)
    ox = (size - copy.width) // 2
    oy = (size - copy.height) // 2
    canvas.paste(copy, (ox, oy), copy)
    return canvas


def recolor_for_dark_bg(im: Image.Image) -> Image.Image:
    """Shift dark olive strokes (#2C3E1F) to warm antique gold/ivory so icons shine on #2C3E1F backgrounds."""
    rgba = im.convert("RGBA")
    px = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = px[x, y]
            if a < 15:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            # Very bright white/cream fills stay slightly soft translucent ivory
            if lum > 225 and (r - b) < 28:
                px[x, y] = (251, 246, 235, int(a * 0.12))
            # Dark olive strokes turn crisp warm gold/ivory
            elif lum < 105:
                px[x, y] = (232, 207, 146, a)
            # Keep existing gold fills rich and luminous
            else:
                nr = min(255, int(r * 1.12))
                ng = min(255, int(g * 1.10))
                nb = min(255, int(b * 1.05))
                px[x, y] = (nr, ng, nb, a)
    return rgba


# 1. Process horizontal logo (logo.png)
logo_raw = trim_alpha(Image.open(SRC_DIR / "logo.png"), pad_ratio=0.04)
logo_h = 220
logo_w = int(logo_raw.width * (logo_h / logo_raw.height))
logo_opt = logo_raw.resize((logo_w, logo_h), Image.Resampling.LANCZOS)
logo_opt.save(OUT_ASSETS / "logo-oliva.webp", "WEBP", quality=92, method=6)
logo_opt.save(OUT_ASSETS / "logo-oliva.png", "PNG", optimize=True)
# Save a crisp light-gold/ivory version for dark olive surfaces if needed
logo_dark_bg = recolor_for_dark_bg(logo_opt)
logo_dark_bg.save(OUT_ASSETS / "logo-oliva-light.webp", "WEBP", quality=92, method=6)

# 2. Process stacked logo (icon (1).png)
stacked_raw = trim_alpha(Image.open(SRC_DIR / "icon (1).png"), pad_ratio=0.06)
stacked_sq = fit_square(stacked_raw, 512, margin_ratio=0.08)
stacked_sq.save(OUT_ASSETS / "logo-oliva-stacked.webp", "WEBP", quality=92, method=6)

# 3. Process hero banner (banner.jpeg -> hero-spa.webp + mobile crop)
banner = ImageOps.exif_transpose(Image.open(SRC_DIR / "banner.jpeg")).convert("RGB")
banner_desktop = banner.copy()
banner_desktop.thumbnail((1920, 1080), Image.Resampling.LANCZOS)
banner_desktop.save(OUT_ASSETS / "hero-spa.webp", "WEBP", quality=86, method=6)

# Mobile crop focuses slightly right where candles, oil bottle, hot stones & towels shine
bw, bh = banner.size
crop_left = int(bw * 0.28)
banner_mob = banner.crop((crop_left, 0, bw, bh))
banner_mob.thumbnail((1080, 900), Image.Resampling.LANCZOS)
banner_mob.save(OUT_ASSETS / "hero-spa-mobile.webp", "WEBP", quality=84, method=6)

# 4. Process all 15 custom icons -> optimized transparent WebP (256x256) + light variants for dark surfaces
for fname, slug in ICON_MAP.items():
    src = SRC_DIR / fname
    if not src.exists():
        print(f"MISSING: {src}")
        continue
    trimmed = trim_alpha(Image.open(src), pad_ratio=0.04)
    sq = fit_square(trimmed, 256, margin_ratio=0.05)
    sq.save(OUT_ICONS / f"{slug}.webp", "WEBP", quality=90, method=6)
    if slug in {"camara-servicios", "facturacion", "blog", "horario", "citas", "inicio", "ajustes", "whatsapp"}:
        light = recolor_for_dark_bg(sq)
        light.save(OUT_ICONS / f"{slug}-light.webp", "WEBP", quality=90, method=6)

# 5. Generate PWA icons on warm ivory #FBF6EB and deep olive maskable #2C3E1F
def make_pwa_icon(bg_rgb, out_path, size, icon_img, margin_ratio=0.14):
    bg = Image.new("RGBA", (size, size), (*bg_rgb, 255))
    inner = int(size * (1 - 2 * margin_ratio))
    copy = icon_img.copy()
    copy.thumbnail((inner, inner), Image.Resampling.LANCZOS)
    ox = (size - copy.width) // 2
    oy = (size - copy.height) // 2
    bg.paste(copy, (ox, oy), copy)
    bg.convert("RGB").save(out_path, "PNG", optimize=True)

make_pwa_icon((251, 246, 235), OUT_PWA / "pwa-192x192.png", 192, stacked_raw, 0.14)
make_pwa_icon((251, 246, 235), OUT_PWA / "pwa-512x512.png", 512, stacked_raw, 0.14)
make_pwa_icon((251, 246, 235), OUT_PWA / "apple-touch-icon.png", 180, stacked_raw, 0.14)
make_pwa_icon((251, 246, 235), OUT_PWA / "favicon-32x32.png", 32, trim_alpha(Image.open(SRC_DIR / "icon (13).png")), 0.08)

# Maskable safe zone (deep olive background with gold/ivory emblem)
maskable_emblem = recolor_for_dark_bg(trim_alpha(Image.open(SRC_DIR / "icon (13).png")))
make_pwa_icon((44, 62, 31), OUT_PWA / "pwa-maskable-512x512.png", 512, maskable_emblem, 0.22)

# Print summary sizes
for folder in [OUT_ASSETS, OUT_ICONS, OUT_PWA]:
    for p in sorted(folder.glob("*")):
        if p.is_file():
            print(f"{p.relative_to(ROOT)} -> {p.stat().st_size // 1024} KB")
