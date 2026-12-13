---
name: metin-hazirla
description: Ham ses kaydından Santra kanalının video metnini hazırlar. Kaydı yazıya döker, anlatılan konunun türünü (kural, taktik, maç, oyuncu, kulüp ve tarih, veri, gündem) belirler, yapısı bozuk cümleleri düzeltir, rakam ve kuralları kaynakla doğrular, metni bölümlere ayırır. Kullanıcı "metni hazırla", "kaydı metne çevir" dediğinde ya da uzun/kısa video tarifi metin istediğinde kullanılır.
---

# Video metni hazırlama

**Girdi:** `medya/<video>/ham.wav`
**Çıktı:** `videolar/<video>/metin.md`

Konuyu kullanıcı seçer ve kayıtta anlatır. Bu tarif konunun ne olduğunu bulur; konu uydurmaz, eklemez.

## 1. Durumu oku
`videolar/<video>/durum.md` varsa oku. Metin daha önce başlamışsa kaldığı yerden devam et.

## 2. Yazıya dök
```bash
python3 araclar/yaziya_dok.py medya/<video>/ham.wav
```
Çıktı: `medya/<video>/yazi.json` ve `yazi.srt`. Bunlar medya klasöründe kalır.

## 3. Konunun türünü bul
Yazıya dökülmüş kaydı baştan sona oku ve konunun türünü belirle (hafıza: `konu-turleri`):

- Kural, taktik, maç, oyuncu, kulüp ve tarih, veri, gündem ve transfer.
- Kayıt birden fazla türe giriyorsa hangi bölümün hangi türde olduğunu yaz.
- Gerçek kulüp, oyuncu, maç, tarih geçiyorsa listele: bunlar doğrulanacak.

Metnin en üstüne yaz:

```markdown
Konu: Presin anatomisi
Tür: taktik (2:40–4:10 arası maç)
Geçenler: 4-3-3, 4-4-2, PPDA
```

Türü kullanıcıya söyle: "Bunu taktik videosu olarak anladım." Emin değilsen sor.

## 4. Düzelt — ama sadece yapıyı
- Yarım kalmış, tekrarlanmış, yapısı bozuk cümleleri düzelt.
- Konuşma dilini koru. Kelime değiştirme, kendi fikrini ekleme, konuyu genişletme.
- Bir cümleyi tamamen yeniden yazman gerekiyorsa işaretle: `[YENİDEN YAZILDI: eski hali]`.
- Terimler ilk geçtiğinde açıklanmış mı bak (hafıza: `terim-kullanimi`). Açıklanmamışsa ekleme; kullanıcıya söyle.
- Üslup: `marka/ses-tonu.md`.

## 5. Bölümlere ayır
Uzun videoda dört bölüm: `## Başlama düdüğü`, `## Kural kitabı`, `## Sahada`, `## Uzatmalar` (hafıza: `anlatim-iskeleti`). Kısa videoda bölüm yok.

## 6. Doğrula ve kaynak işaretle
Her rakam, kural maddesi, tarih, skor, transfer bedeli için:
- Kaynağı bul (hafıza: `guvenilir-kaynaklar`). Cümlenin sonuna `[KAYNAK: Kaynak adı · bölüm ya da tarih]` ekle.
- Bulamazsan `[KAYNAK YOK]` yaz ve kullanıcıya listele. Kaynaksız rakam render'a giremez (hafıza: `kaynak-ekranda`).
- Kaynaklar uyuşmuyorsa: `emin-degilsek-soyle`. Söylentiyse: `soylenti-etiketi`.
- Kayıtta söylenen bir rakam kaynakla tutmuyorsa düzeltme; işaretle: `[KONTROL: kayıtta 47 bin, maç raporunda 41.233]`. Kararı kullanıcı verir.

## 7. İşaretler
| İşaret | Anlamı |
|---|---|
| `[KAYNAK: …]` | Bu cümle kaynak kartı alır |
| `[DUR]` | Bu duraklama kesilmez (hafıza: `sessizlik-ayari`) |
| `[SAHNE: saha3d]` | Kullanıcı burada belli bir sahne istedi |
| `[KONTROL: …]` | Kayıtla kaynak uyuşmuyor |

## 8. Göster
Metni, türü, `[KAYNAK YOK]` ve `[KONTROL]` listesini göster. `durum.md`: "Metin hazır, onay bekliyor".
