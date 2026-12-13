# Mimari: beş katman

Ağların çalışmasını anlatan OSI modelindeki fikirden alındı: her katman kendi işini yapar, altındakinin nasıl çalıştığını bilmek zorunda değildir. Bir katmanı değiştirince diğerleri etkilenmez. Sistem modüler olduğu için yeni bir şey denemekten korkmuyorum.

```
┌──────────────────────────────────────────────┐
│ 5  MODEL     Claude · Gemini · GPT · yarınki │  ← takılıp çıkarılan parça
├──────────────────────────────────────────────┤
│ 4  GİRİŞ     AGENTS.md                       │  ← ajan klasörü açınca ilk bunu okur
├──────────────────────────────────────────────┤
│ 3  BİLGİ     hafiza/  skills/  marka/        │  ← ben kimim, iş nasıl yapılır
├──────────────────────────────────────────────┤
│ 2  ARAÇLAR   araclar/  · sahne motoru        │  ← kesen, yazıya döken, çizen, render eden
├──────────────────────────────────────────────┤
│ 1  TAŞIMA    GitHub + Drive + yerel disk     │  ← dosyalar nerede, nasıl taşınır
└──────────────────────────────────────────────┘
```

## Katmanlar tek tek

### 1. Taşıma
Dosyalar nerede duruyor, bir bilgisayardan ötekine nasıl gidiyor?
- **GitHub (özel repo):** yazı olan her şey; sahne motorunun kodu dahil. Her değişikliğin geçmişi tutulur; bir şey bozulursa dünkü haline dönülür.
- **Google Drive:** ses ve render edilmiş video. Büyük dosyalar git'e sığmaz, mantığına da ters.
- **Yerel disk:** ikisinin birleşmiş hali. İş her zaman yerel diskte yapılır, daha hızlı.
- Klasör: `tasima/`

### 2. Araçlar
Sesi kesen, konuşmayı yazıya döken, sahneleri çizen ve videoyu render eden programlar. Yapay zekâyla ilgileri yok: hangi model çalıştırırsa çalıştırsın aynı girdiden aynı çıktı.

Bu katmanın kalbi **sahne motoru** (`araclar/sahne/`): three.js ile yazılmış on sahne. Her biri bir JSON parçası alıp onu bir gece maçı sahasında çizer. Kanalın bütün görsel stili (renk, yazı tipi, ışık, hareket) burada, kodda durur.
- Klasör: `araclar/`, sahne listesi: `araclar/sahne/KATALOG.md`

### 3. Bilgi
- **Hafıza** (`hafiza/`): "ben kimim" sorusunun cevabı. Tek konulu küçük notlar ve her nota tek satır ayıran bir dizin.
- **Tarifler** (`skills/`): "bu iş nasıl yapılır" sorusunun cevabı. Bir işin baştan sona adımları.
- **Marka** (`marka/`): renkler, yazı, hareket, sahne stili, ses tonu. Kodun neden öyle yazıldığının insan diliyle hali.

### 4. Giriş
Tek dosya: `AGENTS.md`. Araçlar klasörü açınca belli bir dosya adına bakar; kendi adına bakan araç için tek satırlık yönlendirme dosyası açılır (`CLAUDE.md`, `GEMINI.md`). Dosyanın adı araca ait, içi bana.

### 5. Model
Claude, Gemini, GPT, yarın çıkacak olan. Değiştirdiğimde altındaki hiçbir şey değişmez.

## Model ne yapar, kod ne yapar

Bu sistemde model hiçbir kare çizmez. İşi bölüşmek şöyle:

| Model (değişebilir) | Kod (değişmez) |
|---|---|
| Kaydı dinler, konunun türünü anlar | Sessizliği keser, yazıya döker |
| Metni düzeltir, kaynakları bulur | Sahne listesini kontrol eder |
| Hangi cümlede hangi sahnenin olacağına karar verir, `sahneler.json` yazar | `sahneler.json`'dan her kareyi çizer |
| Başlık ve kapak fikri önerir | Kapağı çizer, videoyu render eder |

Sonuç: aynı `sahneler.json`'u hangi model yazarsa yazsın video aynı görünür. Modelin farkı sadece sahne seçiminde ve metindedir (`sistem/model-farklari.md`).

## Konu değişir, stil değişmez

Kanalın konusu futbolla ilgili her şey; her video başka bir konu. Konuyu ses kaydı belirler, model kaydı dinleyip türünü anlar (`hafiza/konu-turleri.md`). Stil ise kodda sabit: `STIL` nesnesi (`araclar/sahne/motor.js`) ve `marka/` dosyaları.

## Ne değişince hangi katman etkilenir

| Değişen | Dokunulan | Dokunulmayan |
|---|---|---|
| Yeni bir model çıktı | Model. Gerekirse tek satırlık bir giriş dosyası | Hafıza, tarifler, araçlar, taşıma, videonun görünüşü |
| Yeni bir konu | Hiçbiri. Kayıt değişir, sahneler aynı | Hepsi |
| Katalogda olmayan bir görüntü gerekti | Bir sahne modülü (`skills/sahne-yaz`), onayla | Stil, hafıza, diğer sahneler |
| Kanalın rengi ya da yazısı değişti | `STIL` ve `marka/`. Bütün videolar aynı anda değişir | Tarifler, hafıza kuralları |
| Yeni bilgisayar | Hiçbiri. `tasima/yeni-cihaz.sh` çalışır | Hepsi |
| Telefondan çalışmak | Hiçbiri. Ajan sunucuda aynı repoyla çalışır | Hepsi |

## İlkeler

1. **Akıl modelde değil, dosyada.** Model her sohbette sıfırdan başlar; hatırlama dediğimiz şey oturum başında bir dosyayı yeniden okumaktan ibaret. Dosya benimse akıl da benim.
2. **Hiçbir ad bir araca ait olmaz.** Klasör adı `klon`, kural dosyası `AGENTS.md`.
3. **Bir kural tek yerde yazılır.** Yönlendirme dosyaları kural taşımaz, sadece yol gösterir. Kodda da öyle: bir sayı hem notta hem kodda geçiyorsa kodun yorumunda notun adı yazar.
4. **Görseli kod çizer.** Araçlar yapay zekâ çağırmaz, görsel üretmez. Model sadece karar verir ve JSON yazar (`hafiza/kod-disi-gorsel-yok.md`).
5. **Aynı girdi, aynı çıktı.** Önizlemede onaylanan kare son videoda aynıdır (`hafiza/belirlenim.md`).
6. **Hafıza kontrollüdür.** Neyin not olacağına insan karar verir (`AGENTS.md`, bölüm 6).
7. **Kuran denetlemez.** Sistemi kuran ajan kendi hatasını göremeyebilir (`sistem/denetim.md`).
