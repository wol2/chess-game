#!/usr/bin/env python3
"""Generate store icons (knight on board-green) for Expo + Capacitor Android.
Font: Arial Unicode (system). Run: python3 scripts/make-icons.py  (needs Pillow)"""
from PIL import Image, ImageDraw, ImageFont
import os

FONT = "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"
LIGHT, DARK = (238, 238, 210), (118, 150, 86)  # matches web board
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def knight(size, bg="checker", fg_size_frac=0.78):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if bg == "checker":
        cell = size // 8
        for r in range(8):
            for c in range(8):
                d.rectangle([c*cell, r*cell, (c+1)*cell, (r+1)*cell],
                            fill=(LIGHT if (r+c) % 2 == 0 else DARK))
    elif bg == "green":
        d.rectangle([0, 0, size, size], fill=DARK + (255,))
    elif bg == "transparent":
        pass
    fsize = int(size * fg_size_frac)
    font = ImageFont.truetype(FONT, fsize)
    # white knight ♘ with dark outline via stroke
    d.text((size/2, size/2), "♘", font=font, fill=(255, 255, 255, 255),
           anchor="mm", stroke_width=max(1, size//90), stroke_fill=(20, 24, 18, 255))
    return img

def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    print("wrote", path, img.size)

mob = os.path.join(ROOT, "apps/mobile/assets")
save(knight(1024), os.path.join(mob, "icon.png"))
save(knight(1024, bg="green"), os.path.join(mob, "android-icon-background.png"))  # replaced below (solid)
# adaptive foreground: knight centered in safe zone (66%) on transparent
fg = knight(1024, bg="transparent", fg_size_frac=0.60)
save(fg, os.path.join(mob, "android-icon-foreground.png"))
# monochrome: black knight on transparent
mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
md = ImageDraw.Draw(mono)
mf = ImageFont.truetype(FONT, int(1024*0.60))
md.text((512, 512), "♘", font=mf, fill=(0, 0, 0, 255), anchor="mm")
save(mono, os.path.join(mob, "android-icon-monochrome.png"))
save(knight(48), os.path.join(mob, "favicon.png"))
# splash: knight centered on dark bg (matches app bg #0E1113)
splash = Image.new("RGBA", (1024, 1024), (14, 17, 19, 255))
sd = ImageDraw.Draw(splash)
sf = ImageFont.truetype(FONT, 560)
sd.text((512, 512), "♘", font=sf, fill=(255, 255, 255, 255), anchor="mm",
        stroke_width=4, stroke_fill=(20, 24, 18, 255))
save(splash, os.path.join(mob, "splash-icon.png"))

# Capacitor Android mipmaps
res = os.path.join(ROOT, "android/app/src/main/res")
dens = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
fgdens = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
for name, px in dens.items():
    save(knight(px), os.path.join(res, f"mipmap-{name}", "ic_launcher.png"))
    save(knight(px), os.path.join(res, f"mipmap-{name}", "ic_launcher_round.png"))
for name, px in fgdens.items():
    save(knight(px, bg="transparent", fg_size_frac=0.60),
         os.path.join(res, f"mipmap-{name}", "ic_launcher_foreground.png"))

# Splash screens: reuse dark splash resized (Capacitor default names kept)
splash_sizes = {
    "drawable-port-mdpi": (320, 480), "drawable-port-hdpi": (480, 800),
    "drawable-port-xhdpi": (720, 1280), "drawable-port-xxhdpi": (960, 1600),
    "drawable-port-xxxhdpi": (1280, 1920),
    "drawable-land-mdpi": (480, 320), "drawable-land-hdpi": (800, 480),
    "drawable-land-xhdpi": (1280, 720), "drawable-land-xxhdpi": (1600, 960),
    "drawable-land-xxxhdpi": (1920, 1280),
}
from PIL import ImageOps
for dirname, (w, h) in splash_sizes.items():
    base = Image.new("RGBA", (w, h), (14, 17, 19, 255))
    glyph = splash.resize((min(w, h)//2, min(w, h)//2))
    base.alpha_composite(glyph, ((w-glyph.width)//2, (h-glyph.height)//2))
    save(base, os.path.join(res, dirname, "splash.png"))
save(splash.resize((480, 320)), os.path.join(res, "drawable", "splash.png"))
print("done")
