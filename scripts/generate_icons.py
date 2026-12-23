import os
from PIL import Image, ImageDraw, ImageFont


def _build_fallback_logo() -> Image.Image:
    size = 1024
    img = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    draw = ImageDraw.Draw(img)

    # Bingkai lengkung gaya emas & biru/gelap FASPKRT 2027
    draw.rounded_rectangle(
        [72, 72, size - 72, size - 72],
        radius=200,
        fill=(255, 255, 255, 255),
        outline=(212, 175, 55, 255),
        width=22,
    )
    draw.rounded_rectangle(
        [130, 130, size - 130, size - 130],
        radius=160,
        fill=(7, 41, 32, 255),
    )

    # Atap rumah sederhana di tengah
    draw.polygon([(512, 250), (270, 460), (754, 460)], fill=(212, 175, 55, 255))
    draw.rectangle([335, 460, 689, 640], fill=(245, 242, 232, 255))

    try:
        font_lg = ImageFont.truetype(
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120
        )
        font_sm = ImageFont.truetype(
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 64
        )
    except OSError:
        font_lg = ImageFont.load_default()
        font_sm = ImageFont.load_default()

    draw.text((195, 685), "FASPKRT", fill=(212, 175, 55, 255), font=font_lg)
    draw.text((385, 825), "2027", fill=(245, 242, 232, 255), font=font_sm)
    return img


def main() -> None:
    assets_dir = "app/src/main/assets"
    os.makedirs(assets_dir, exist_ok=True)

    candidates = [
        "assets/logo.jpg",
        "assets/logo.jpeg",
        "assets/logo.png",
        "app/src/main/assets/logo.jpg",
        "app/src/main/assets/logo.jpeg",
        "app/src/main/assets/logo.png",
        "logo.jpg",
        "logo.png",
        "public/logo.jpg",
        "public/logo.png",
    ]
    found = next((p for p in candidates if os.path.isfile(p)), None)

    if found:
        img = Image.open(found).convert("RGBA")
        print(f"Menggunakan logo dari: {found}")
    else:
        img = _build_fallback_logo()
        print("WARNING: File logo tidak ditemukan di repo, memakai logo fallback FASPKRT 2027.")

    img.convert("RGB").save(os.path.join(assets_dir, "logo.jpg"), "JPEG", quality=95)
    img.save(os.path.join(assets_dir, "logo.png"), "PNG")

    sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }

    for folder, px in sizes.items():
        out_dir = os.path.join("app/src/main/res", folder)
        os.makedirs(out_dir, exist_ok=True)

        canvas = Image.new("RGBA", (px, px), (255, 255, 255, 255))
        fitted = img.copy()
        inner = int(px * 0.86)
        fitted.thumbnail((inner, inner), Image.Resampling.LANCZOS)
        offset_x = (px - fitted.width) // 2
        offset_y = (px - fitted.height) // 2
        canvas.paste(fitted, (offset_x, offset_y), fitted)

        rgb_canvas = canvas.convert("RGB")
        rgb_canvas.save(os.path.join(out_dir, "ic_launcher.png"), "PNG")
        rgb_canvas.save(os.path.join(out_dir, "ic_launcher_round.png"), "PNG")


if __name__ == "__main__":
    main()
    
