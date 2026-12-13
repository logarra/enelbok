#!/usr/bin/env python3
"""sahneler.json'dan video üretir.

Örnek:
    python3 araclar/render.py videolar/2026-12-yogurt --onizleme      # 480p, hızlı
    python3 araclar/render.py videolar/2026-12-yogurt                 # 1080p son hali
    python3 araclar/render.py videolar/2026-12-yogurt-kisa --dikey    # 9:16

Okur:   videolar/<video>/sahneler.json
        medya/<video>/kesik.wav, medya/<video>/gorsel/*
Yazar:  medya/<video>/render/onizleme.mp4 ya da son.mp4

Sahne türleri: kelime, yazi, gorsel, kurtcuk, harita, pasaport.
Harita ve pasaport burada basit kartlar olarak çizilir; ayrıntılı çizim dosyası
sahnede "dosya" olarak verilmişse o kullanılır.
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent

# marka/renkler.md
KAGIT, MUREKKEP, KOKBOYA, CIVIT = "0xFBF8F3", "0x17151C", "0xB3212E", "0x283081"
# marka/yazi.md
BASLIK_FONT, GOVDE_FONT = "Fraunces", "Inter"
# hafiza/ses-seviyesi.md
HEDEF_LUFS = -14
# hafiza/kaynak-ekranda.md
KAYNAK_EN_AZ = 2.5
# hafiza/kisa-guvenli-alan.md: üstten %12, alttan %22, sağdan %14 boş; satırda en fazla 22 karakter
DIKEY_ALT_BOS, DIKEY_SATIR = 0.22, 22


def font_yolu(aile: str, kontrol: bool) -> str:
    """fc-match ile yazı tipini bulur. Bulunamazsa durur: hafiza/hata-2026-12-font-eksik.md"""
    try:
        cikti = subprocess.run(["fc-match", "-f", "%{family}|%{file}", aile],
                               capture_output=True, text=True, check=True).stdout
    except (FileNotFoundError, subprocess.CalledProcessError):
        sys.exit("fc-match çalışmadı; yazı tipleri kontrol edilemiyor.")
    aileler, yol = cikti.split("|", 1)
    if kontrol and aile.lower() not in aileler.lower():
        print(f"Yazı tipi eksik: {aile} (yerine '{aileler}' gelirdi).", file=sys.stderr)
        print("Render durduruldu. Önce: bash tasima/yeni-cihaz.sh", file=sys.stderr)
        sys.exit(2)
    return yol


def metin_dosyasi(gecici: Path, ad: str, metin: str) -> str:
    yol = gecici / f"{ad}.txt"
    yol.write_text(metin, encoding="utf-8")
    return str(yol)


def yazi_filtresi(dosya, font, boyut, renk, x="(w-text_w)/2", y="(h-text_h)/2"):
    return f"drawtext=fontfile='{font}':textfile='{dosya}':fontsize={boyut}:fontcolor={renk}:x={x}:y={y}"


def sahne_filtreleri(s, gecici, olcek, fontlar, dikey):
    """Bir sahnenin zemin ve yazı filtrelerini döndürür (girdi görsel mi, renk mi)."""
    tur, kimlik = s["tur"], s["id"]
    baslik, govde = fontlar
    filtreler = []
    if tur == "kelime":
        filtreler.append(yazi_filtresi(metin_dosyasi(gecici, kimlik, s.get("yazi", "")),
                                       baslik, int(220 * olcek), MUREKKEP))
    elif tur == "yazi":
        filtreler.append(yazi_filtresi(metin_dosyasi(gecici, kimlik, s.get("yazi", "")),
                                       govde, int(72 * olcek), MUREKKEP))
    elif tur == "harita":
        duraklar = " → ".join(s.get("duraklar", []))
        filtreler.append(yazi_filtresi(metin_dosyasi(gecici, kimlik, duraklar),
                                       govde, int(48 * olcek), CIVIT))
    elif tur == "pasaport":
        muhurler = "\n".join(s.get("muhurler", []))
        filtreler.append(yazi_filtresi(metin_dosyasi(gecici, kimlik + "b", s.get("yazi", "")),
                                       baslik, int(110 * olcek), MUREKKEP, x="w*0.08", y="h*0.1"))
        filtreler.append(yazi_filtresi(metin_dosyasi(gecici, kimlik, muhurler),
                                       govde, int(52 * olcek), KOKBOYA, x="w*0.08", y="h*0.35")
                         + f":line_spacing={int(24 * olcek)}")
    elif s.get("yazi"):
        filtreler.append(yazi_filtresi(metin_dosyasi(gecici, kimlik, s["yazi"]),
                                       govde, int(64 * olcek), MUREKKEP, y="h*0.50" if dikey else "h*0.70"))

    if s.get("kaynak"):
        kart = metin_dosyasi(gecici, kimlik + "k", s["kaynak"])
        if dikey:  # güvenli alanın içinde, alt-ortada
            kutu, yx, yy = "x=iw*0.06:y=ih*0.58:w=iw*0.78:h=ih*0.06", "w*0.09", "h*0.597"
        else:      # sağ altta
            kutu, yx, yy = "x=iw*0.55:y=ih*0.86:w=iw*0.42:h=ih*0.09", "w*0.57", "h*0.885"
        filtreler.append(f"drawbox={kutu}:color={CIVIT}:t=fill")
        filtreler.append(yazi_filtresi(kart, govde, int(34 * olcek), KAGIT, x=yx, y=yy))
    return filtreler


def altyazi_kontrol(srt: Path):
    """Dikey videoda iki satıra sığmayacak altyazıları bulur (hafiza/hata-2026-11-altyazi-tasmasi.md)."""
    sorunlu = []
    for blok in srt.read_text(encoding="utf-8").strip().split("\n\n"):
        satirlar = blok.splitlines()
        if len(satirlar) >= 3 and len(" ".join(satirlar[2:])) > 2 * DIKEY_SATIR:
            sorunlu.append(satirlar[0])
    return sorunlu


def main():
    p = argparse.ArgumentParser(description="sahneler.json'dan video üretir.")
    p.add_argument("video", type=Path, help="videolar/<video> klasörü")
    p.add_argument("--onizleme", action="store_true", help="480p hızlı önizleme (ONAY 3 için)")
    p.add_argument("--dikey", action="store_true", help="9:16 kısa video")
    p.add_argument("--font-kontrolunu-atla", action="store_true",
                   help="sadece araç denemesi için; son render'da asla kullanma")
    a = p.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg bulunamadı (tasima/yeni-cihaz.sh).")
    sahne_yolu = a.video / "sahneler.json"
    if not sahne_yolu.exists():
        sys.exit(f"Sahne listesi yok: {sahne_yolu}. Önce uzun-video tarifinin 5. adımı.")
    veri = json.loads(sahne_yolu.read_text(encoding="utf-8"))
    sahneler = veri["sahneler"]
    medya = KOK / "medya" / a.video.name

    if a.dikey:
        gen, yuk = (480, 854) if a.onizleme else (1080, 1920)
    else:
        gen, yuk = (854, 480) if a.onizleme else (1920, 1080)
    olcek = min(gen, yuk) / 1080

    kontrol = not a.font_kontrolunu_atla
    fontlar = (font_yolu(BASLIK_FONT, kontrol), font_yolu(GOVDE_FONT, kontrol))

    uyarilar = []
    for s in sahneler:
        sure = s["son"] - s["bas"]
        if s.get("kaynak") and sure < KAYNAK_EN_AZ:
            uyarilar.append(f"{s['id']}: kaynak kartı {sure:.1f} sn, en az {KAYNAK_EN_AZ} olmalı")
        if s["tur"] in ("gorsel", "kurtcuk") and not (medya / s.get("dosya", "-")).exists():
            uyarilar.append(f"{s['id']}: görsel dosyası yok ({s.get('dosya')}); kâğıt zeminle çizilecek")
    for u in uyarilar:
        print("Uyarı:", u)

    cikis_klasoru = medya / "render"
    cikis_klasoru.mkdir(parents=True, exist_ok=True)
    cikis = cikis_klasoru / ("onizleme.mp4" if a.onizleme else "son.mp4")
    hiz = ["-preset", "ultrafast", "-crf", "30"] if a.onizleme else ["-preset", "slow", "-crf", "18"]

    with tempfile.TemporaryDirectory() as g:
        gecici = Path(g)
        parcalar = []
        for i, s in enumerate(sahneler):
            sure = max(s["son"] - s["bas"], 0.1)
            gorsel = medya / s.get("dosya", "-")
            filtreler = sahne_filtreleri(s, gecici, olcek, fontlar, a.dikey)
            if s["tur"] in ("gorsel", "kurtcuk", "harita", "pasaport") and gorsel.is_file():
                girdi = ["-loop", "1", "-t", f"{sure}", "-i", str(gorsel)]
                kare = int(sure * 30)
                zemin = (f"scale={gen * 2}:-2,zoompan=z='min(zoom+0.0006,1.08)':d={kare}"
                         f":s={gen}x{yuk}:fps=30")
            else:
                girdi = ["-f", "lavfi", "-t", f"{sure}", "-i", f"color=c={KAGIT}:s={gen}x{yuk}:r=30"]
                zemin = "null"
            vf = ",".join([zemin] + filtreler + ["format=yuv420p"])
            parca = gecici / f"p{i:03d}.mp4"
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *girdi,
                            "-vf", vf, "-r", "30", "-c:v", "libx264", *hiz, str(parca)], check=True)
            parcalar.append(parca)

        liste = gecici / "liste.txt"
        liste.write_text("".join(f"file '{x}'\n" for x in parcalar))
        sessiz = gecici / "goruntu.mp4"
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0",
                        "-i", str(liste), "-c", "copy", str(sessiz)], check=True)

        # Altyazı: varsa yakılır. Dikeyde güvenli alanın üstünde, iki satırı geçmeyecek şekilde.
        srt = medya / "yazi.srt"
        goruntu = ["-c:v", "copy"]
        if srt.exists():
            if a.dikey:
                for no in altyazi_kontrol(srt):
                    print(f"Uyarı: {no}. altyazı iki satıra sığmıyor; böl ya da kısalt")
            # libass ölçüleri 288 birimlik yüksekliğe göre: 1080p'de 54 px yazı (marka/yazi.md)
            boy = round(288 * 54 / (1920 if a.dikey else 1080))
            kenar = round(288 * ((DIKEY_ALT_BOS + 0.02) if a.dikey else 0.17))  # kaynak kartının üstünde
            stil = (f"FontName={GOVDE_FONT},FontSize={boy},MarginV={kenar},Bold=1,"
                    "PrimaryColour=&H001C1517,OutlineColour=&H00F3F8FB,Outline=1,Shadow=0")
            goruntu = ["-vf", f"subtitles='{srt}':force_style='{stil}'", "-c:v", "libx264", *hiz]

        ses = medya / veri.get("ses", "kesik.wav")
        if ses.exists():
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(sessiz),
                            "-i", str(ses), "-af", f"loudnorm=I={HEDEF_LUFS}:TP=-1.5:LRA=11",
                            *goruntu, "-c:a", "aac", "-b:a", "192k", "-shortest", str(cikis)],
                           check=True)
        else:
            print(f"Uyarı: ses yok ({ses}); sessiz video üretildi.")
            shutil.copy(sessiz, cikis)

    print(f"{len(sahneler)} sahne → {cikis}")
    if a.onizleme:
        print("Sıradaki: kullanıcıya izlet (ONAY 3). Onay gelmeden son render alma.")


if __name__ == "__main__":
    main()
