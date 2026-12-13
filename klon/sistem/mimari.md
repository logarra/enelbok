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
│ 2  ARAÇLAR   araclar/                        │  ← kesen, yazıya döken, render eden
├──────────────────────────────────────────────┤
│ 1  TAŞIMA    GitHub + Drive + yerel disk     │  ← dosyalar nerede, nasıl taşınır
└──────────────────────────────────────────────┘
```

## Katmanlar tek tek

### 1. Taşıma
Dosyalar nerede duruyor, bir bilgisayardan ötekine nasıl gidiyor?
- **GitHub (özel repo):** yazı olan her şey. Her değişikliğin geçmişi tutulur; bir şey bozulursa dünkü haline dönülür.
- **Google Drive:** ses, görsel, video. Büyük dosyalar git'e sığmaz, mantığına da ters.
- **Yerel disk:** ikisinin birleşmiş hali. İş her zaman yerel diskte yapılır, daha hızlı.
- Klasör: `tasima/`

### 2. Araçlar
Sesi kesen, konuşmayı yazıya döken, videoyu render eden küçük programlar. Yapay zekâyla ilgileri yok: hangi model çalıştırırsa çalıştırsın aynı girdiden aynı çıktı.
- Klasör: `araclar/`

### 3. Bilgi
- **Hafıza** (`hafiza/`): "ben kimim" sorusunun cevabı. Tek konulu küçük notlar ve her nota tek satır ayıran bir dizin.
- **Tarifler** (`skills/`): "bu iş nasıl yapılır" sorusunun cevabı. Bir işin baştan sona adımları.
- **Marka** (`marka/`): renkler, yazı, maskot, ses tonu. Hafıza notları ayrıntı için buraya bağlanır.

### 4. Giriş
Tek dosya: `AGENTS.md`. Araçlar klasörü açınca belli bir dosya adına bakar; kendi adına bakan araç için tek satırlık yönlendirme dosyası açılır (`CLAUDE.md`, `GEMINI.md`). Dosyanın adı araca ait, içi bana.

### 5. Model
Claude, Gemini, GPT, yarın çıkacak olan. Değiştirdiğimde altındaki hiçbir şey değişmez.

## Ne değişince hangi katman etkilenir

| Değişen | Dokunulan | Dokunulmayan |
|---|---|---|
| Yeni bir model çıktı | Model. Gerekirse tek satırlık bir giriş dosyası | Hafıza, tarifler, araçlar, taşıma |
| Video tarzı değişti | Bir iki `SKILL.md` ve birkaç araç | Hafıza, kurallar, dosyaların yeri |
| Yeni bilgisayar | Hiçbiri. `tasima/yeni-cihaz.sh` çalışır | Hepsi |
| Görsel üretim aracı değişti | `hafiza/gorsel-araci-yoksa-dur.md`, `sistem/model-farklari.md` | Tarifin adımları |
| Telefondan çalışmak | Hiçbiri. Ajan sunucuda aynı repoyla çalışır | Hepsi |

## İlkeler

1. **Akıl modelde değil, dosyada.** Model her sohbette sıfırdan başlar; hatırlama dediğimiz şey oturum başında bir dosyayı yeniden okumaktan ibaret. Dosya benimse akıl da benim.
2. **Hiçbir ad bir araca ait olmaz.** Klasör adı `klon`, kural dosyası `AGENTS.md`.
3. **Bir kural tek yerde yazılır.** Yönlendirme dosyaları kural taşımaz, sadece yol gösterir.
4. **Araçlar yapay zekâ çağırmaz.** Görsel üretim gibi model gerektiren işler araçlarda değil, tariflerde ve model katmanında.
5. **Hafıza kontrollüdür.** Neyin not olacağına insan karar verir (`AGENTS.md`, bölüm 6).
6. **Kuran denetlemez.** Sistemi kuran ajan kendi hatasını göremeyebilir (`sistem/denetim.md`).
