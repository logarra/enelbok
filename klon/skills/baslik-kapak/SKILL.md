---
name: baslik-kapak
description: Santra videosu için başlık seçenekleri, kodla çizilen kapak ve YouTube açıklaması hazırlar. Son render bittikten sonra ya da kullanıcı "başlık bul", "kapak yap", "açıklama yaz" dediğinde kullanılır.
---

# Başlık, kapak, açıklama

**Girdi:** `videolar/<video>/metin.md`, `sahneler.json`
**Çıktı:** `videolar/<video>/yayin.md`, `medya/<video>/render/kapak.png`

## 1. Başlık
Beş seçenek yaz, her birine 0–100 arası puan ver (merak, doğruluk, kısalık). Kurallar: hafıza `baslik-kalibi`, `sevmediklerim`, `soylenti-etiketi`.

Puanla birlikte bir cümlelik gerekçe yaz. Seçimi kullanıcı yapar.

## 2. Kapak
Üç kapak fikri yaz: hangi 3 kelime, hangi kelime sarı, hangi nesne (`top`, `kale`, `ust`). Kurallar: hafıza `kapak-kalibi`.

Kullanıcı birini seçince `sahneler.json`'a `kapak` sahnesi olarak ekle:
```json
{ "id": "kapak", "tur": "kapak", "bas": 0, "son": 1, "yazi": "Ellerin ofsaytı yok", "vurgu": "ofsaytı", "nesne": "top" }
```
Çiz:
```bash
node araclar/render.mjs videolar/<video> --kapak
```
Çıktı: `medya/<video>/render/kapak.png` (1920×1080). Göster. Kapak görsel üreticiyle yapılmaz (hafıza: `kod-disi-gorsel-yok`).

## 3. Açıklama
- İlk iki cümle: videonun sorusu ve cevabın ipucu. Bağıran dil yok.
- Bölüm listesi: uzun videoda dört bölümün başlangıç zamanı, `sahneler.json`'daki `baslik` sahnelerinden (hafıza: `anlatim-iskeleti`).
- **Kaynaklar** başlığı altında metindeki bütün `[KAYNAK]`'lar, tekrarsız.
- Etiket, hashtag yığını yok. En fazla üç hashtag.

## 4. Kaydet
Hepsini `yayin.md`'ye yaz. `durum.md`'de adımı işaretle. Yayınlamak ve zamanlamak kullanıcının işi (hafıza: `yayin-takvimi`).
