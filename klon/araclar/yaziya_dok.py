#!/usr/bin/env python3
"""Konuşmayı kelime zamanlarıyla yazıya döker.

Örnek:
    python3 araclar/yaziya_dok.py medya/2026-12-presin-anatomisi/kesik.wav

Çıktılar girdiyle aynı klasöre:
    yazi.json  {"dil", "sure", "bolumler": [{bas, son, metin}], "kelimeler": [{k, bas, son}]}
    yazi.srt   altyazı (render.py ve başlık-kapak tarifi kullanır)
"""
import argparse
import json
import sys
from pathlib import Path


def srt_zaman(s: float) -> str:
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    p = argparse.ArgumentParser(description="Sesi kelime zamanlı olarak yazıya döker (faster-whisper).")
    p.add_argument("ses", type=Path)
    p.add_argument("--model", default="large-v3", help="whisper model boyutu (varsayılan large-v3)")
    p.add_argument("--dil", default="tr")
    a = p.parse_args()

    if not a.ses.exists():
        sys.exit(f"Dosya yok: {a.ses}")
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper kurulu değil: pip install -r araclar/gereksinimler.txt\n"
                 "Kurulmadan yazıya dökme yapma; başka bir yoldan metin uydurma.")

    model = WhisperModel(a.model, compute_type="auto")
    parcalar, bilgi = model.transcribe(str(a.ses), language=a.dil, word_timestamps=True, vad_filter=False)

    bolumler, kelimeler = [], []
    for parca in parcalar:
        bolumler.append({"bas": round(parca.start, 2), "son": round(parca.end, 2), "metin": parca.text.strip()})
        for k in parca.words or []:
            kelimeler.append({"k": k.word.strip(), "bas": round(k.start, 2), "son": round(k.end, 2)})

    sonuc = {"dil": bilgi.language, "sure": round(bilgi.duration, 2), "bolumler": bolumler, "kelimeler": kelimeler}
    a.ses.with_name("yazi.json").write_text(json.dumps(sonuc, ensure_ascii=False, indent=1))

    srt = []
    for i, b in enumerate(bolumler, 1):
        srt.append(f"{i}\n{srt_zaman(b['bas'])} --> {srt_zaman(b['son'])}\n{b['metin']}\n")
    a.ses.with_name("yazi.srt").write_text("\n".join(srt))

    print(f"{len(bolumler)} bölüm, {len(kelimeler)} kelime → {a.ses.with_name('yazi.json')}")


if __name__ == "__main__":
    main()
