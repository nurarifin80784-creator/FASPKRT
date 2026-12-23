import os
from PIL import Image, ImageDraw


def main() -> None:
    assets_logo = "app/src/main/assets/logo.png"
    candidates = [
        "app/src/main/assets/logo.png",
        "assets/logo.png",
        "logo.png",
        "public/logo.png",
    ]
    found = next((p for p in candidates if os.path.isfile(p)), None)

    if found:
        img = Image.open(found).convert("RGBA")
    else:
        size = 1024
        img = Image.new("RGBA", (size, size), (7, 41, 32, 255))
        draw = ImageDraw.Draw(img)
        pad = 72
        draw.rounded_rectangle(
            [pad, pad, size - pad, size - pad],
            radius=210,
            fill=(15, 61, 48, 255),
            outline=(212, 175, 55, 255),
            width=18,
        )
        draw.text((225, 360), "FA", fill=(212, 175, 55, 255))
        draw.text((235, 585), "2027", fill=(245, 242, 232, 255))

    os.makedirs(os.path.dirname(assets_logo), exist_ok=True)
    img.save(assets_logo, "PNG")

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
        canvas = Image.new("RGBA", (px, px), (7, 41, 32, 255))
        inner = int(px * 0.82)
        resized = img.resize((inner, inner), Image.Resampling.LANCZOS)
        offset = (px - inner) // 2
        canvas.paste(resized, (offset, offset), resized)
        canvas.save(os.path.join(out_dir, "ic_launcher.png"), "PNG")


if __name__ == "__main__":
    main()
    
