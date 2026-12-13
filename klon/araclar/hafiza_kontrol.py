#!/usr/bin/env python3
"""Hafızanın ve giriş katmanının mekanik kontrolü.

Örnek:
    python3 araclar/hafiza_kontrol.py

Kontroller:
    - Dizinde olup dosyası olmayan not, dosyası olup dizinde olmayan not
    - Dizindeki "Not sayısı" gerçek sayıyla aynı mı
    - Her notun ön bilgisi (tur, tarih, kaynak) ve geçerli tür
    - Bütün .md dosyalarındaki [[bağlantı]]lar bir dosyaya çıkıyor mu
    - CLAUDE.md, GEMINI.md gibi yönlendirme dosyaları tek satır ve AGENTS.md'ye gidiyor mu
    - Uyarı: hiçbir notun bağlanmadığı (yetim) notlar
Hata varsa 1 ile çıkar.
"""
import re
import sys
from collections import Counter
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
HAFIZA = KOK / "hafiza"
DIZIN = HAFIZA / "DIZIN.md"
YONLENDIRMELER = ["CLAUDE.md", "GEMINI.md"]
TURLER = {"kural", "tercih", "bilgi", "hata"}
BAG = re.compile(r"\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]")
KOD = re.compile(r"```.*?```|`[^`\n]*`", re.S)


def baglantilar(metin: str) -> list:
    """Kod bloklarındaki örnekleri saymadan [[bağlantı]] hedefleri."""
    return [h.strip() for h in BAG.findall(KOD.sub("", metin))]


def on_bilgi(metin: str) -> dict:
    if not metin.startswith("---\n"):
        return {}
    govde = metin[4:].split("\n---", 1)[0]
    return dict(s.split(":", 1) for s in govde.splitlines() if ":" in s)


def main():
    hatalar, uyarilar = [], []
    notlar = {p.stem: p for p in HAFIZA.glob("*.md") if p.name != DIZIN.name}
    dizin_metni = DIZIN.read_text(encoding="utf-8")
    dizindekiler = set(baglantilar(dizin_metni))

    for ad in sorted(dizindekiler - notlar.keys()):
        hatalar.append(f"Dizinde var, dosyası yok: [[{ad}]]")
    for ad in sorted(notlar.keys() - dizindekiler):
        hatalar.append(f"Dosyası var, dizinde yok: hafiza/{ad}.md")

    m = re.search(r"Not sayısı:\s*(\d+)", dizin_metni)
    if m and int(m[1]) != len(notlar):
        hatalar.append(f"Dizin 'Not sayısı: {m[1]}' diyor, gerçekte {len(notlar)} not var")

    for ad, yol in sorted(notlar.items()):
        bilgi = {k.strip(): v.strip() for k, v in on_bilgi(yol.read_text(encoding="utf-8")).items()}
        eksik = [k for k in ("tur", "tarih", "kaynak") if not bilgi.get(k)]
        if eksik:
            hatalar.append(f"hafiza/{ad}.md: ön bilgi eksik ({', '.join(eksik)})")
        elif bilgi["tur"] not in TURLER:
            hatalar.append(f"hafiza/{ad}.md: geçersiz tür '{bilgi['tur']}'")
        if ad.startswith("hata-") and bilgi.get("tur") != "hata":
            uyarilar.append(f"hafiza/{ad}.md: adı hata- ile başlıyor ama türü '{bilgi.get('tur')}'")

    butun_md = {p.stem: p for p in KOK.rglob("*.md") if ".git" not in p.parts}
    gelen = Counter()
    for yol in KOK.rglob("*.md"):
        if ".git" in yol.parts:
            continue
        for hedef in baglantilar(yol.read_text(encoding="utf-8")):
            if hedef not in butun_md:
                hatalar.append(f"{yol.relative_to(KOK)}: kırık bağlantı [[{hedef}]]")
            elif yol.parent == HAFIZA and yol != DIZIN and hedef != yol.stem:
                gelen[hedef] += 1

    for ad in sorted(notlar):
        if gelen[ad] == 0:
            uyarilar.append(f"Yetim not (hiçbir not bağlanmıyor): hafiza/{ad}.md")

    for ad in YONLENDIRMELER:
        yol = KOK / ad
        if not yol.exists():
            continue
        satirlar = [s for s in yol.read_text(encoding="utf-8").splitlines() if s.strip()]
        if len(satirlar) > 1:
            hatalar.append(f"{ad}: yönlendirme dosyası tek satır olmalı, {len(satirlar)} satır var")
        if not any("AGENTS.md" in s for s in satirlar):
            hatalar.append(f"{ad}: AGENTS.md'ye yönlendirmiyor")
    if not (KOK / "AGENTS.md").exists():
        hatalar.append("AGENTS.md yok: giriş katmanı eksik")

    print(f"{len(notlar)} not, {sum(gelen.values())} not-not bağlantısı")
    print("En çok bağlanan:", ", ".join(f"{a} ({n})" for a, n in gelen.most_common(3)))
    for u in uyarilar:
        print("Uyarı:", u)
    for h in hatalar:
        print("Hata:", h)
    if hatalar:
        sys.exit(1)
    print("Tamam.")


if __name__ == "__main__":
    main()
