# Araçlar

Sesi kesen, konuşmayı yazıya döken, videoyu render eden küçük programlar. Yapay zekâyla ilgileri yok: hangi model çalıştırırsa çalıştırsın aynı girdiden aynı çıktıyı verirler. Model değişince bu klasöre dokunulmaz; video tarzı değişince birkaçı değişir.

| Araç | Girdi | Çıktı | Gereken |
|---|---|---|---|
| `sessizlik_kes.py` | `medya/<video>/ham.wav` | `kesik.wav`, `kesimler.json` | ffmpeg |
| `yaziya_dok.py` | bir ses dosyası | `yazi.json` (kelime zamanlı), `yazi.srt` | faster-whisper |
| `render.py` | `videolar/<video>/` | `medya/<video>/render/onizleme.mp4` ya da `son.mp4` | ffmpeg, yazı tipleri |
| `kredi.py` | `videolar/<video>/krediler.csv` | bütçe durumu, çıkış kodu | — |
| `hafiza_kontrol.py` | `hafiza/`, giriş dosyaları | hata ve uyarı listesi | — |

Hepsi `--help` ile kendini anlatır. Hepsi repo kökünden çalıştırılır: `python3 araclar/<arac>.py …`

## Kurulum
```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r araclar/gereksinimler.txt
```
`tasima/yeni-cihaz.sh` bunu zaten yapar.

## Kurallar
- Araçlar yapay zekâ API'si çağırmaz. Görsel üretim tariflerde ve model katmanında yapılır.
- Ayarların varsayılanları hafızadan gelir ve hafızadaki notla aynı olmalı: `hafiza/sessizlik-ayari.md`, `hafiza/ses-seviyesi.md`, `hafiza/gorsel-kredi-butcesi.md`.
- Bir araç bir şeyi yapamıyorsa uydurmaz, açık bir mesajla durur ve 0 dışında bir kodla çıkar.

## Çıkış kodları
| Kod | Anlamı |
|---|---|
| 0 | Tamam |
| 1 | Hata: girdi yok, araç eksik, dosya bozuk |
| 2 | Durup sorman gereken durum (ör. bütçe aşılacak, yazı tipi eksik) |
