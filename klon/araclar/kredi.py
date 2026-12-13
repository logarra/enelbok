#!/usr/bin/env python3
"""Görsel üretim kredisini video başına takip eder.

Bütçe hafiza/gorsel-kredi-butcesi.md'den okunur, format videonun durum.md'sinden.

Örnek:
    python3 araclar/kredi.py ekle videolar/2026-12-yogurt 2 "s07 kâse" --ajan "Claude Code"
    python3 araclar/kredi.py durum videolar/2026-12-yogurt
    python3 araclar/kredi.py durum videolar/2026-12-yogurt --eklenecek 12

Çıkış kodu 2: bütçe aşıldı ya da --eklenecek ile aşılacak. Dur ve kullanıcıya sor.
"""
import argparse
import csv
import re
import sys
from datetime import date
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
BUTCE_NOTU = KOK / "hafiza" / "gorsel-kredi-butcesi.md"
UYARI_ORANI = 0.8


def butceler():
    metin = BUTCE_NOTU.read_text(encoding="utf-8")
    return {m[1]: int(m[2]) for m in re.finditer(r"^([a-z-]+):\s*(\d+)\s*$", metin, re.M)}


def video_formati(video: Path) -> str:
    durum = video / "durum.md"
    if durum.exists():
        m = re.search(r"^Format:\s*(\S+)", durum.read_text(encoding="utf-8"), re.M)
        if m:
            return m[1].strip().lower()
    return "uzun"


def harcanan(defter: Path) -> int:
    if not defter.exists():
        return 0
    with defter.open(encoding="utf-8") as f:
        return sum(int(r["miktar"]) for r in csv.DictReader(f))


def main():
    p = argparse.ArgumentParser(description="Görsel kredi defteri.")
    alt = p.add_subparsers(dest="komut", required=True)
    e = alt.add_parser("ekle", help="harcanan krediyi kaydet")
    e.add_argument("video", type=Path)
    e.add_argument("miktar", type=int)
    e.add_argument("not_", metavar="not")
    e.add_argument("--ajan", default="belirtilmedi")
    d = alt.add_parser("durum", help="bütçe durumunu göster")
    d.add_argument("video", type=Path)
    d.add_argument("--eklenecek", type=int, default=0, help="planlanan ek harcama")
    a = p.parse_args()

    defter = a.video / "krediler.csv"
    if a.komut == "ekle":
        yeni = not defter.exists()
        with defter.open("a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if yeni:
                w.writerow(["tarih", "miktar", "not", "ajan"])
            w.writerow([date.today().isoformat(), a.miktar, a.not_, a.ajan])

    format_ = video_formati(a.video)
    butce = butceler().get(format_)
    if butce is None:
        sys.exit(f"'{format_}' için bütçe yok: {BUTCE_NOTU}")
    toplam = harcanan(defter)
    planli = toplam + getattr(a, "eklenecek", 0)

    print(f"{a.video.name} ({format_}): {toplam} / {butce} kredi")
    if planli > butce:
        print(f"DUR: {planli} kredi bütçeyi ({butce}) aşar. Kullanıcıya sormadan üretme.")
        sys.exit(2)
    if planli >= butce * UYARI_ORANI:
        print(f"Bütçe kullanımı: %{int(planli / butce * 100)}. Kullanıcıya söyle.")


if __name__ == "__main__":
    main()
