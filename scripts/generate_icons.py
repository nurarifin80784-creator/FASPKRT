import os
from PIL import Image


def main() -> None:
    assets_dir = "app/src/main/assets"
    os.makedirs(assets_dir, exist_ok=True)

    candidates = [
        "assets/logo.jpg",
        "assets/logo.png",
        "app/src/main/assets/logo.jpg",
        "app/src/main/assets/logo.png",
        "logo.jpg",
        "logo.png",
        "public/logo.jpg",
        "public/logo.png",
    ]
    found = next((p for p in candidates if os.path.isfile(p)), None)
    if not found:
        raise FileNotFoundError(
            "File logo tidak ditemukan. Simpan logo FASPKRT 2027 di assets/logo.jpg atau app/src/main/assets/logo.jpg."
        )

    img = Image.open(found).convert("RGBA")
    img.save(os.path.join(assets_dir, "logo.jpg"), "JPEG", quality=95)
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

        # Latar putih bersih agar logo FASPKRT 2027 tidak terpotong & tetap kontras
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
    
