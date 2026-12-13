---
name: kisa-video
description: Kök kanalının 60 saniyenin altındaki dikey kısa videosunu ("Kökçük") üretir. Tek kelime, tek şaşırtıcı bilgi, 9:16, güvenli alan kurallarıyla. Ses kaydı 2 dakikadan kısaysa ya da kullanıcı "kısa", "Kökçük", "shorts" dediğinde kullanılır. Uzun bir videodan kısa kesmek için de kullanılır.
---

# Kısa video (Kökçük)

**Girdi:** `medya/<video>-kisa/ham.wav` ya da bir uzun videonun `kesik.wav`'ından seçilmiş aralık.
**Çıktı:** `medya/<video>-kisa/render/son.mp4` (1080×1920)

Uzun video tarifinden farkları: tek kelime, tek bilgi, bölüm yok, tempo daha hızlı, güvenli alan var. Üç onay noktası aynen geçerli.

## 1. Hazırlık
- Klasör: `videolar/<YYYY-AA-kelime>-kisa/` (`videolar/_sablon/`'dan).
- `durum.md` varsa oku.
- Uzun videodan kesiliyorsa: hangi aralığın kesileceğini sor. Kendin seçme.

## 2. Metin
Kısa metin de metindir: köken iddiası varsa `[KAYNAK]` işareti ve doğrulama şart (`skills/metin-hazirla/SKILL.md`, adım 5). Kısa diye kaynak kartı atlanmaz (hafıza: `kaynak-ekranda`).

## 3. Sessizlik kes — ONAY 1
```bash
python3 araclar/sessizlik_kes.py medya/<video>-kisa/ham.wav
```
Dinlet. Onay gelmeden devam etme.

## 4. Sahne listesi — ONAY 2
- İlk 1 saniyede günün kelimesi ekranda (hafıza: `acilis-kancasi`).
- Görüntü en fazla 1,5 saniye aynı kalır (hafıza: `tempo`).
- Bütün yazılar güvenli alanda (hafıza: `kisa-guvenli-alan`).
- Kaynak kartı güvenli alanın içinde, sağ altta değil alt-ortada.
- Son kare: kapanış cümlesi yazı olarak (hafıza: `kapanis-cumlesi`).

Listeyi tablo olarak göster, onay al.

## 5. Görseller
Bütçe kısa video için ayrı (hafıza: `gorsel-kredi-butcesi`). Uzun videodan kesiliyorsa o videonun görselleri yeniden kullanılır, yeni kredi harcanmaz.

## 6. ONAY 3 — önizleme
```bash
python3 araclar/render.py videolar/<video>-kisa --onizleme --dikey
```
Önizlemeyi telefonda izlememi iste: altyazı ve kaynak kartı düğmelerin altına giriyor mu (hafıza: `hata-2026-11-altyazi-tasmasi`). Onay gelmeden son render alma.

## 7. Son render ve kapanış
```bash
python3 araclar/render.py videolar/<video>-kisa --dikey
```
- `yayin.md`'ye tek başlık önerisi (kısa videoda 5 seçenek gerekmez, 2 yeter).
- `bash tasima/medya.sh gonder <video>-kisa`
- `durum.md`, commit, push.
