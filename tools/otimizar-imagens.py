#!/usr/bin/env python3
"""
Converte os prints PNG em assets/img/screens/ para WebP responsivo (800, 1200 e 1920 px)
e imprime o srcset pronto para colar dentro das tags <picture> do index.html.

Uso:
    pip install pillow
    python tools/otimizar-imagens.py
"""

from pathlib import Path
from PIL import Image

SCREENS_DIR = Path(__file__).resolve().parent.parent / "assets" / "img" / "screens"
WIDTHS = (800, 1200, 1920)
QUALITY = 82


def optimize_screens() -> None:
    if not SCREENS_DIR.exists():
        print(f"Pasta não encontrada: {SCREENS_DIR}")
        return

    png_files = sorted(SCREENS_DIR.glob("*.png"))
    if not png_files:
        print(f"Nenhum arquivo .png encontrado em {SCREENS_DIR}")
        return

    print(f"Processando {len(png_files)} imagem(ns) em {SCREENS_DIR}...\n")

    for png_path in png_files:
        stem = png_path.stem
        srcset_entries = []

        with Image.open(png_path) as img:
            orig_w, orig_h = img.size
            rgb = img.convert("RGB") if img.mode not in ("RGB", "RGBA") else img

            for target_w in WIDTHS:
                if target_w > orig_w:
                    continue
                target_h = round(orig_h * (target_w / orig_w))
                resized = rgb.resize((target_w, target_h), Image.Resampling.LANCZOS)
                out_name = f"{stem}-{target_w}.webp"
                out_path = SCREENS_DIR / out_name
                resized.save(out_path, format="WEBP", quality=QUALITY, method=6)
                srcset_entries.append(f"/assets/img/screens/{out_name} {target_w}w")

            # Garante pelo menos um WebP na largura original caso a imagem seja menor que 800 px
            if not srcset_entries:
                out_name = f"{stem}-{orig_w}.webp"
                out_path = SCREENS_DIR / out_name
                rgb.save(out_path, format="WEBP", quality=QUALITY, method=6)
                srcset_entries.append(f"/assets/img/screens/{out_name} {orig_w}w")

        srcset_str = ", ".join(srcset_entries)
        print(f"{png_path.name} ({orig_w}x{orig_h}):")
        print(
            f'  <source type="image/webp" srcset="{srcset_str}" '
            f'sizes="(max-width: 900px) 100vw, 980px">\n'
        )


if __name__ == "__main__":
    optimize_screens()
