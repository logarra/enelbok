---
name: baslik-kapak
description: Kök kanalının bir videosu için başlık seçenekleri, kapak fikirleri ve açıklama metni hazırlar; seçilen kapağı üretir. Video render edildikten sonra ya da kullanıcı "başlık bul", "kapak yap", "açıklama yaz" dediğinde kullanılır.
---

# Başlık, kapak, açıklama

**Girdi:** `videolar/<video>/metin.md`, `videolar/<video>/sahneler.json`
**Çıktı:** `videolar/<video>/yayin.md`, `medya/<video>/kapak/`

## 1. Videoyu tanı
- Metni oku; kancayı ve videonun en sağlam bilgisini bul.
- Yayın gününü kontrol et (hafıza: `yayin-takvimi`); `yayin.md`'ye planlanan tarihi yaz.

## 2. Başlık — 5 seçenek
Kurallar: hafıza `baslik-kalibi`. Kısaca: 55 karakter, günün kelimesi geçer, soru biçimi tercih edilir, kesin olmayan bilgi yok, bağırma yok.
- Her seçeneğin yanına karakter sayısını yaz.
- Seçenekler birbirinin kopyası olmasın: biri soru, biri tespit, biri karşılaştırma ("Kahve ile şarabın ortak adı"), biri doğrudan kelime ("Kahve"), biri serbest.
- Ben seçerim. Seçmeden `yayin.md`'de "seçilen" alanını doldurma.

## 3. Kapak — 3 fikir
Kurallar: hafıza `kapak-kalibi`.
- Her fikir için: ekrandaki kelime(ler), tek nesne, Kurtçuk'un yeri ve ifadesi, zemin rengi.
- Önce yazılı fikir; görsel üretme.

## 4. Seçilen kapağı üret
- Prompt: `marka/gorsel-promptlari.md` → "Kapak" kalıbı.
- Kelime görsel üretimle değil, render aracında yazı olarak eklenir (yazı tipleri doğru çıksın diye).
- Kredi kaydı: `python3 araclar/kredi.py ekle videolar/<video> <miktar> "kapak"`.
- Üç denemede olmazsa dur, prompt'u göster (hafıza: `gorsel-kredi-butcesi`).

## 5. Açıklama
- İlk iki satır: videonun sorusu ve cevabın ipucu. Bağırmadan.
- Ardından **Kaynaklar** başlığı: metindeki bütün `[KAYNAK]`'lar, tekrarsız, sözlük adı ve madde (hafıza: `kaynak-ekranda`).
- Bölümler için zaman damgaları: `sahneler.json`'daki bölüm başlangıçlarından.
- Abone çağrısı yok (hafıza: `sevmediklerim`).

## 6. Kaydet
`yayin.md`'yi doldur, commit at. Yükleme, zamanlama ve yayın benim işim: bunları asla yapma (`AGENTS.md`, bölüm 7).
