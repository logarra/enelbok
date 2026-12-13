---
name: metin-hazirla
description: Ham ses kaydından ya da kaba notlardan Kök kanalının video metnini hazırlar. Yapısı bozuk cümleleri düzeltir, köken iddialarını kaynakla doğrular, metni dört bölüme ayırır. Kullanıcı "metni hazırla", "kaydı metne çevir" dediğinde ya da uzun/kısa video tarifi metin istediğinde kullanılır.
---

# Video metni hazırlama

**Girdi:** `medya/<video>/ham.wav` (ham kayıt) ya da `videolar/<video>/notlar.md` (kaba notlar).
**Çıktı:** `videolar/<video>/metin.md`

## Adımlar

### 1. Durumu oku
`videolar/<video>/durum.md` varsa oku. Metin daha önce başlamışsa kaldığı yerden devam et.

### 2. Yazıya dök
```bash
python3 araclar/yaziya_dok.py medya/<video>/ham.wav
```
Çıktı: `medya/<video>/yazi.json` ve `medya/<video>/yazi.srt`. Bu dosyalar medya klasöründe kalır; metin dosyası değildir.

### 3. Dinle, düzelt — ama sadece yapıyı
Ham kayıttaki cümleleri oku:
- Yarım kalmış, tekrarlanmış, yapısı bozuk cümleleri düzelt.
- Konuşma dilini koru. Cümleleri edebi hale getirme, kelime değiştirme, kendi fikrini ekleme.
- Bir cümleyi tamamen yeniden yazman gerekiyorsa işaretle: `[YENİDEN YAZILDI: eski hali]`.
- Üslup için: `marka/ses-tonu.md`.

### 4. Bölümlere ayır
Uzun videoysa metni dört bölüme ayır: `## Bugün`, `## Dün`, `## Yol`, `## Dönüş` (hafıza: `anlatim-iskeleti`). Kısa videoda bölüm yok.

### 5. Köken iddialarını işaretle ve doğrula
Kelimenin kökeni, hangi dilden geldiği, ne zaman girdiği hakkındaki her cümle bir iddiadır.
- Her iddianın sonuna `[KAYNAK: Kaynak adı — madde]` koy (hafıza: `kaynak-ekranda`).
- Kaynakları `hafiza/guvenilir-sozlukler.md`'deki sırayla ara.
- **Her dil etiketini ikinci bir kaynakla doğrula** (hafıza: `hata-2026-10-kitap-dil-etiketi`).
- Kaynak bulamadığın iddiayı sil ya da "kesin değil" diye yeniden yaz; ikisini de bana göster (hafıza: `emin-degilsek-soyle`).
- Tarihleri yüzyıl olarak ver (hafıza: `tarih-verme`).

### 6. Duraklamaları işaretle
Şaka ya da şaşırtıcı bilgiden önceki duraklamaları `[DUR]` ile işaretle; sessizlik kesme aracı bunları korur.

### 7. Bana göster
Şunları birlikte göster:
- Metnin tamamı.
- `[YENİDEN YAZILDI]` işaretli cümlelerin listesi.
- Kaynak bulunamayan ya da kaynakları ayrışan iddiaların listesi.

Onay gelmeden metni "bitti" sayma.

### 8. Kaydet
- `videolar/<video>/metin.md`'ye yaz.
- `durum.md`'de "Metin" adımını işaretle.
- Commit: `metin: <video> metni hazır` + `Ajan: <araç adı>`.
