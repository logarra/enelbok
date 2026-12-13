#!/usr/bin/env python3
"""klon/ klasörünü okuyup sitenin okuduğu dosyalar.json'ı üretir.

    python3 klon-site/build.py

Çıktı: klon-site/dosyalar.json — her satırda bir dosya: {"p": yol, "c": içerik}
index.html bu dosyayı okur; klon/ değişince bu script yeniden çalıştırılır.
"""
import json
from pathlib import Path

BURASI = Path(__file__).resolve().parent
KLON = BURASI.parent / "klon"
ATLA = {".git", "__pycache__", ".venv"}


def dahil(yol: Path) -> bool:
    goreli = yol.relative_to(KLON)
    if any(p in ATLA for p in goreli.parts):
        return False
    if goreli.parts[0] == "medya" and goreli.name != "README.md":
        return False
    return yol.is_file()


kayitlar = []
for yol in sorted(KLON.rglob("*")):
    if not dahil(yol):
        continue
    try:
        icerik = yol.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        continue
    kayitlar.append({"p": yol.relative_to(KLON).as_posix(), "c": icerik})

cikti = BURASI / "dosyalar.json"
cikti.write_text("[\n" + ",\n".join(json.dumps(k, ensure_ascii=False) for k in kayitlar) + "\n]\n",
                 encoding="utf-8")
print(f"{len(kayitlar)} dosya, {cikti.stat().st_size // 1024} KB → {cikti}")
