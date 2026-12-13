# klon

Kök kanalının çalışma biçiminin kopyası. Bir ses kaydını videoya çeviren sistemin bütün aklı burada: kurallar, hafıza, iş tarifleri, küçük programlar, video metinleri.

Bu klasör hiçbir yapay zekâya ait değil. Eskiden adı `claude/` idi; adı araca aitti, içi bana. Şimdi adı `klon/`.

## Bu repo ne değil

- Model değil. Model en üstte takılıp çıkarılan parça.
- Medya deposu değil. Ses, görsel ve videolar Google Drive'da, buraya girmez.
- Herkese açık değil. Özel repo; içindeki hafıza benim tarzım.

## Yeni bir bilgisayarda

```bash
git clone git@github.com:KULLANICI/klon.git ~/klon
cd ~/klon
bash tasima/yeni-cihaz.sh
```

Script tekrar çalıştırılabilir: eksik olanı kurar, var olana dokunmaz. Ayrıntı: `tasima/README.md`.

## Yeni bir yapay zekâyla

1. Klasörü aracın içinde proje olarak aç.
2. Hiçbir ipucu vermeden sor: "Bu klasör ne? İşe başlamadan hangi dosyaları okudun?"
3. `AGENTS.md` ve `hafiza/DIZIN.md` demiyorsa giriş dosyası o araca ulaşmıyor demektir: `sistem/model-farklari.md`.

Tam protokol: `sistem/model-denemesi.md`.

## Katmanlar

```
Model      Claude, Gemini, GPT, yarınki model     ← takılıp çıkar
Giriş      AGENTS.md (+ tek satırlık yönlendirmeler)
Bilgi      hafiza/  skills/  marka/
Araçlar    araclar/
Taşıma     GitHub (yazı) + Drive (medya) + yerel disk
```

Neden böyle: `sistem/mimari.md`.
