#!/usr/bin/env python3
"""Ses kaydındaki sessizlikleri keser.

Varsayılan ayarlar hafiza/sessizlik-ayari.md ile aynıdır; değiştirmeden önce kullanıcıya sor.

Örnek:
    python3 araclar/sessizlik_kes.py medya/2026-12-presin-anatomisi/ham.wav
    python3 araclar/sessizlik_kes.py ham.wav --koru 83.4 --koru 212.0

Çıktılar girdiyle aynı klasöre yazılır:
    kesik.wav      sessizlikleri alınmış ses
    kesimler.json  hangi aralıkların tutulduğu, eski ve yeni zamanlar
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ESIK_DB = -38.0      # hafiza/sessizlik-ayari.md
EN_KISA = 0.45       # saniye
PAY = 0.12           # saniye


def sure_bul(ses: Path) -> float:
    cikti = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", str(ses)],
        capture_output=True, text=True, check=True)
    return float(cikti.stdout.strip())


def sessizlikleri_bul(ses: Path, esik: float, en_kisa: float):
    islem = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(ses),
         "-af", f"silencedetect=noise={esik}dB:d={en_kisa}", "-f", "null", "-"],
        capture_output=True, text=True)
    baslar = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", islem.stderr)]
    sonlar = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", islem.stderr)]
    return list(zip(baslar, sonlar + [None] * (len(baslar) - len(sonlar))))


def tutulacaklar(sure, sessizlikler, pay, koru):
    """Sessizliklerin dışında kalan, payı eklenmiş konuşma aralıkları."""
    kesilecek = []
    for bas, son in sessizlikler:
        son = sure if son is None else son
        if any(bas <= k <= son for k in koru):
            continue  # [DUR] işaretli duraklama: kesme
        a, b = bas + pay, son - pay
        if b - a > 0.05:
            kesilecek.append((a, b))
    araliklar, imlec = [], 0.0
    for a, b in kesilecek:
        if a > imlec:
            araliklar.append((imlec, a))
        imlec = b
    if imlec < sure:
        araliklar.append((imlec, sure))
    return araliklar


def main():
    p = argparse.ArgumentParser(description="Sessizlikleri keser (Santra kanalı ayarlarıyla).")
    p.add_argument("ses", type=Path, help="ham ses dosyası (wav)")
    p.add_argument("--esik", type=float, default=ESIK_DB, help=f"dB, varsayılan {ESIK_DB}")
    p.add_argument("--en-kisa", type=float, default=EN_KISA, help=f"saniye, varsayılan {EN_KISA}")
    p.add_argument("--pay", type=float, default=PAY, help=f"saniye, varsayılan {PAY}")
    p.add_argument("--koru", type=float, action="append", default=[],
                   help="bu saniyeyi içeren sessizliği kesme ([DUR] işaretleri için); tekrar edilebilir")
    a = p.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg bulunamadı. Kurulmadan devam edilemez (tasima/yeni-cihaz.sh).")
    if not a.ses.exists():
        sys.exit(f"Dosya yok: {a.ses}")

    sure = sure_bul(a.ses)
    sessizlikler = sessizlikleri_bul(a.ses, a.esik, a.en_kisa)
    araliklar = tutulacaklar(sure, sessizlikler, a.pay, a.koru)
    if not araliklar:
        sys.exit("Kayıtta konuşma bulunamadı; eşik çok yüksek olabilir.")

    ifade = "+".join(f"between(t,{x:.3f},{y:.3f})" for x, y in araliklar)
    cikis = a.ses.with_name("kesik.wav")
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(a.ses),
         "-af", f"aselect='{ifade}',asetpts=N/SR/TB", str(cikis)], check=True)

    yeni, kayit = 0.0, []
    for x, y in araliklar:
        kayit.append({"eski_bas": round(x, 3), "eski_son": round(y, 3), "yeni_bas": round(yeni, 3)})
        yeni += y - x
    supheli = [k for k in kayit if k["eski_son"] - k["eski_bas"] < 0.1]

    rapor = {
        "girdi": str(a.ses), "cikti": str(cikis),
        "ayar": {"esik_db": a.esik, "en_kisa": a.en_kisa, "pay": a.pay, "korunan": a.koru},
        "eski_sure": round(sure, 2), "yeni_sure": round(yeni, 2),
        "kesim_sayisi": max(len(araliklar) - 1, 0),
        "supheli": supheli, "araliklar": kayit,
    }
    a.ses.with_name("kesimler.json").write_text(json.dumps(rapor, ensure_ascii=False, indent=2))

    dk = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
    print(f"{rapor['kesim_sayisi']} kesim, {dk(sure)} → {dk(yeni)}")
    if supheli:
        print(f"Şüpheli kısa parça: {len(supheli)} (kesimler.json → supheli). Dinletirken söyle.")
    print("Sıradaki: kullanıcıya dinlet (ONAY 1). Onay gelmeden sahneye geçme.")


if __name__ == "__main__":
    main()
