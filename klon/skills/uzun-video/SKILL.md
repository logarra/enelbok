---
name: uzun-video
description: Bir ses kaydından Kök kanalının uzun videosunu (8–12 dk, "Kelime yolculuğu") baştan sona üretir. Sessizlik kesme, dinletme, sahne listesi, görsel üretim, önizleme ve son render adımlarını üç onay noktasıyla yürütür. Kullanıcı "bu sesi videoya çevir" dediğinde ve kayıt 2 dakikadan uzunsa kullanılır.
---

# Uzun video

**Girdi:** `medya/<video>/ham.wav`
**Çıktı:** `medya/<video>/render/son.mp4`, `videolar/<video>/sahneler.json`, güncel `durum.md`

Bu tarifte üç onay noktası var. Hiçbirini atlama.

## 0. Hazırlık
1. Video klasörü yoksa `videolar/_sablon/`'u `videolar/<YYYY-AA-kelime>/` olarak kopyala (hafıza: `dosya-adlari`).
2. Varsa `durum.md`'yi oku ve "Sıradaki adım"dan başla.
3. Gerekenleri kontrol et: `ffmpeg -version`, görsel üretim yolu (`sistem/model-farklari.md`). Biri yoksa dur ve söyle (hafıza: `gorsel-araci-yoksa-dur`).

## 1. Metin
`videolar/<video>/metin.md` yoksa önce `skills/metin-hazirla/SKILL.md`'yi uygula. Sahneler metindeki `[KAYNAK: …]` işaretlerine dayanır.

## 2. Sessizliği kes
```bash
python3 araclar/sessizlik_kes.py medya/<video>/ham.wav
```
Ayarlar araçta varsayılan (hafıza: `sessizlik-ayari`). Metinde `[DUR]` işaretleri varsa her birinin zamanını ham kaydın `yazi.json`'ından bul ve `--koru <saniye>` olarak ekle. Çıktı: `medya/<video>/kesik.wav` ve `medya/<video>/kesimler.json`.

## 3. ONAY 1 — bana dinlet
Kesik sesi dinlet. Kesim sayısını, süre değişimini ve şüpheli kesimleri söyle (hafıza: `dinlemeden-devam-yok`). "Tamam" gelmeden devam etme. `durum.md`'ye "Bekleyen onay: kesim" yaz.

## 4. Kelime zamanları
```bash
python3 araclar/yaziya_dok.py medya/<video>/kesik.wav
```
Kesik ses üzerinden yeniden yazıya dök; sahne zamanları bu dosyadan çıkar.

## 5. Sahne listesi
`videolar/<video>/sahneler.json`'ı kur. Her sahne:

```json
{ "id": "s04", "bas": 41.2, "son": 45.0, "tur": "gorsel", "dosya": "gorsel/s04.png",
  "yazi": "qahwa", "kaynak": "Nişanyan Sözlük — kahve", "prompt": "..." }
```

Sahne türleri: `kelime` (boş sayfada günün kelimesi), `gorsel` (üretilecek illüstrasyon), `harita`, `pasaport`, `yazi` (sadece metin), `kurtcuk`.

Kurallar:
- Görüntü en fazla 4 saniye aynı kalır (hafıza: `tempo`).
- Metindeki her `[KAYNAK]` bir kaynak kartı olur, en az 2,5 saniye (hafıza: `kaynak-ekranda`).
- "Yol" bölümünde en az bir harita (hafıza: `harita-kurallari`), "Dönüş" bölümünde pasaport (hafıza: `pasaport-sayfasi`).
- Yazılar 7 kelimeyi geçmez (hafıza: `ekran-yazisi`), yabancı yazılar transliterasyonlu (hafıza: `yabanci-yazi`).
- `gorsel` sahnelerinin prompt'ları `marka/gorsel-promptlari.md` kalıplarından.

## 6. ONAY 2 — sahne listesini göster
Tablo olarak göster: zaman, tür, ekrandaki yazı, kaynak, üretilecek görsel sayısı ve tahmini kredi. Onay gelmeden görsel üretme.

## 7. Görselleri üret
- Sadece `gorsel` ve `kurtcuk` sahneleri üretilir; harita ve pasaport render aracıyla çizilir, kredi harcamaz.
- Her üretimden sonra: `python3 araclar/kredi.py ekle videolar/<video> <miktar> "<sahne id>"`
- Her beş görselde bir: `python3 araclar/kredi.py durum videolar/<video>`. Komut 2 ile çıkarsa bütçe aşılacak demektir: dur, sor (hafıza: `gorsel-kredi-butcesi`).
- Görseller `medya/<video>/gorsel/` altına.
- `durum.md`'de kaçıncı görselde olduğunu güncel tut; iş yarıda kalırsa başka cihazda buradan devam edilir.

## 8. ONAY 3 — önizleme
```bash
python3 araclar/render.py videolar/<video> --onizleme
```
480p önizleme `medya/<video>/render/onizleme.mp4`. Bana izlet. Notlarımı al:
- O videoya özel olanları `durum.md`'ye yaz.
- Kural gibi duranlar için sor: "Bunu hafızaya alayım mı?" (`AGENTS.md`, bölüm 6).

## 9. Son render
```bash
python3 araclar/render.py videolar/<video>
```
Ses seviyeleri araçta (hafıza: `ses-seviyesi`). Çıktı: `medya/<video>/render/son.mp4`.

## 10. Kapat
- Başlık ve kapak için `skills/baslik-kapak/SKILL.md`.
- `bash tasima/medya.sh gonder <video>` ile medyayı Drive'a gönder.
- `durum.md`: bütün adımlar işaretli, "Sıradaki adım: yayın (kullanıcı)".
- Commit + push. Yüklemeyi ben yaparım.
