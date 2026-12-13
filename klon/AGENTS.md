# AGENTS.md — Kök kanalının çalışma kuralları

Bu klasördeki tek kural dosyası budur. `CLAUDE.md`, `GEMINI.md` gibi dosyalar yalnızca buraya yönlendirir; içlerine kural yazılmaz. Hangi model, hangi araç, hangi cihaz olursan ol: işe buradan başla.

## 1. Ben kimim, ne yapıyorum

- **Kanal:** Kök. Türkçede her gün kullandığımız kelimelerin nereden geldiğini, hangi dillerden ve yollardan geçip bize ulaştığını anlatan YouTube kanalı.
- **Kategori:** Eğitim — dil ve tarih (etimoloji).
- **Ekip:** Tek kişiyim. Konuyu araştırır, metni yazar ve seslendiririm. Ses kaydını sana veririm; kesim, sahne kurulumu, görsel, render ve yayın hazırlığı senin işin.
- **Formatlar:** Uzun video "Kelime yolculuğu" (8–12 dk), kısa video "Kökçük" (60 sn altı), dizi "Sahte Kök" (halk etimolojisi çürütme, 4–6 dk).
- **Kimlik ve üslup:** `marka/kimlik.md`, `marka/ses-tonu.md`

## 2. Oturum başında ne okunur

1. Bu dosya.
2. `hafiza/DIZIN.md` — yalnızca dizin. Notların hepsini okuma; bir konu açılınca ilgili notu aç.
3. Bir video üzerinde çalışılacaksa o videonun `durum.md` dosyası.

Başka hiçbir şeyi baştan okuma. Bir soruya cevap verirken hafızadan geliyorsa hangi notu açtığını söyle (ör. "`hafiza/kapanis-cumlesi.md`'ye göre…"). Ezbere cevap verme.

## 3. Klasörler

| Klasör | İçinde ne var | Katman |
|---|---|---|
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` | Giriş dosyası ve tek satırlık yönlendirmeler | Giriş |
| `hafiza/` | Kontrollü hafıza: tek konulu küçük notlar + `DIZIN.md` | Bilgi |
| `skills/` | İş tarifleri: bir işin baştan sona adımları | Bilgi |
| `marka/` | Renkler, yazı tipleri, maskot Kurtçuk, ses tonu, prompt kalıpları | Bilgi |
| `araclar/` | Sesi kesen, yazıya döken, render eden küçük programlar. Modelden bağımsız | Araçlar |
| `tasima/` | Yeni cihaz kurulumu, Drive senkronu, arşivleme | Taşıma |
| `videolar/` | Her video için bir çalışma klasörü: metin, sahneler, durum | İş |
| `medya/` | Ses, görsel, render. Git'e girmez, Drive'dan gelir | Taşıma |
| `sistem/` | Mimari, denetim, model farkları, yeni model deneme protokolü | Belge |

Mimarinin neden böyle olduğu: `sistem/mimari.md`.

## 4. Bir video nasıl yapılır

Bana bir ses kaydı verilip "videoya çevir" dendiğinde önce hangi format olduğunu anla (süre 2 dakikanın altındaysa kısa, değilse uzun; emin değilsen sor), sonra ilgili tarifi aç ve adım adım uygula:

| İş | Tarif |
|---|---|
| Ham kayıttan video metni | `skills/metin-hazirla/SKILL.md` |
| Uzun video | `skills/uzun-video/SKILL.md` |
| Kısa video | `skills/kisa-video/SKILL.md` |
| Başlık, kapak, açıklama | `skills/baslik-kapak/SKILL.md` |

Her videoda üç onay noktası var. Bunları atlama, "nasılsa doğru" deyip geçme:

1. Kesilmiş sesi bana dinlet. Ben "tamam" demeden sahneye geçme.
2. Sahne listesini göster. Ben onaylamadan görsel üretme.
3. Önce düşük kalitede önizleme render et. Ben onaylamadan son render alma.

Yeni video klasörü `videolar/_sablon/` kopyalanarak açılır. Adlandırma: `hafiza/dosya-adlari.md`.

## 5. Kaldığın yerden devam

Her video klasöründe `durum.md` var. Her adım bitince güncelle: hangi adım bitti, hangi cihazda, hangi ajan, sıradaki adım ne, bekleyen onay var mı.

Bana "devam et" dendiğinde sıra şu:

1. `git pull`
2. `tasima/medya.sh cek <video>` ile o videonun medyasını Drive'dan çek.
3. `durum.md`'yi oku, "Sıradaki adım"dan başla.

Laptopta yarım bırakılan iş masaüstünde, masaüstünde yarım kalan iş sunucuda bu üç adımla devam eder. Bu yüzden `durum.md` güncellenmeden oturum kapanmaz.

## 6. Hafıza kuralları (kontrollü hafıza)

Hafızaya neyin yazılacağına ben karar veririm, sen değil. Her söylediğimi kural yaparsan üç ay sonra yüzlerce yasak birikir, her video birbirinin aynısı olur.

**Yazılır:**
- Kesin söylediğim şeyler: "bundan sonra hep", "asla", "her videoda" diye başlayan cümleler.
- İkinci kez söylediğim düzeltme. İkinci kez duyduğunda "Bunu not alayım mı?" diye sor.
- Yapılmış ve bir daha yapılmaması gereken hata. Dosya adı `hata-YYYY-AA-konu.md`.

**Yazılmaz:**
- O anlık beğeni ya da beğenmeme ("burası soluk kalmış", "bu sahne uzun oldu"). Bunlar sadece o videonun `durum.md`'sine not düşülür.
- Tek videoya özgü tercih.
- Senin tahminin, çıkarımın, "galiba böyle seviyor" dediğin şey.

**Emin değilsen sor:** "Bunu kural olarak hafızaya alayım mı?" Cevap açıkça evet değilse yazma.

**Not biçimi:**
- Bir not, bir konu. Adı küçük harf, Türkçe karakter yok, tire ile: `kapanis-cumlesi.md`.
- En üstte kısa ön bilgi: `tur` (kural, tercih, bilgi, hata), `tarih`, `kaynak` (benim sözüm mü, bir hata mı).
- İlgili notlara `[[not-adi]]` biçiminde bağlantı ver.
- Yeni not açınca `hafiza/DIZIN.md`'ye tek satır ekle. Dizinde olmayan not yok sayılır.
- Yeni söylediğim şey eski bir notla çelişiyorsa eskisini sessizce değiştirme: ikisini yan yana göster, hangisinin geçerli olduğunu sor.
- Not silmek, iki notu birleştirmek onaya tabidir.

Hafızanın sağlamlığını `python3 araclar/hafiza_kontrol.py` ile kontrol et. Her yeni nottan sonra çalıştır.

## 7. Bana sormadan asla

- Dosya silmek, taşımak ya da üzerine yazmak. Medya dahil, geçici dosya dahil.
- Mail, mesaj, yorum göndermek.
- YouTube'a ya da herhangi bir yere bir şey yüklemek, yayınlamak, zamanlamak.
- Görsel kredi bütçesini aşmak (`hafiza/gorsel-kredi-butcesi.md`).
- Gereken bir araç bağlı değilse başka bir yoldan iş uydurmak. Görsel aracı, ffmpeg, Drive bağlantısı yoksa dur ve söyle (`hafiza/gorsel-araci-yoksa-dur.md`).
- Hafızaya not yazmak ya da bir `SKILL.md` dosyasını değiştirmek.
- `git push --force`, geçmişi yeniden yazmak, dal silmek.
- Bir kelimenin kökenini kaynak göstermeden kesin bilgi gibi metne yazmak (`hafiza/kaynak-ekranda.md`).

## 8. Araçlar

Hepsi `araclar/` altında, hepsi düz komut satırı programı. Hangi model çalıştırırsa çalıştırsın aynı sonucu verir.

| Komut | Ne yapar |
|---|---|
| `python3 araclar/sessizlik_kes.py <ses>` | Sessizlikleri keser, `kesimler.json` yazar |
| `python3 araclar/yaziya_dok.py <ses>` | Konuşmayı kelime zamanlarıyla yazıya döker, `.srt` üretir |
| `python3 araclar/render.py <video-klasoru> --onizleme` | `sahneler.json`'dan video üretir. `--onizleme` 480p, bayraksız 1080p |
| `python3 araclar/kredi.py durum <video-klasoru>` | Harcanan görsel kredisini bütçeyle karşılaştırır |
| `python3 araclar/hafiza_kontrol.py` | Dizin, bağlantı ve giriş dosyası kontrolü |

Ayrıntı: `araclar/README.md`.

## 9. Git ve imza

- Yazı olan her şey (kurallar, hafıza, tarifler, araçlar, metinler) özel GitHub reposunda. Medya asla git'e girmez.
- Commit mesajı Türkçe ve kısa. Son satırı her zaman `Ajan: <araç adı>`: `Ajan: Claude Code`, `Ajan: Antigravity`, `Ajan: Codex`, `Ajan: insan`. `.githooks/commit-msg` bu satır olmadan commit'e izin vermez.
- Oturum bitmeden: `durum.md` güncel, commit atılmış, push edilmiş.

## 10. Model ya da araç değişince

- Yeni araç başka bir dosya adına bakıyorsa o adla tek satırlık bir dosya aç: "Bu klasörün bütün kuralları AGENTS.md dosyasında…" Başka hiçbir şeyi kopyalama, kuralları çoğaltma.
- Yeni bir modeli denemek: `sistem/model-denemesi.md`.
- Modeller arası bilinen farklar (görsel üretim yolu, kural titizliği): `sistem/model-farklari.md`.
- Bu sistemi kuran ya da son büyük değişikliği yapan ajan sistemi denetlemez. Denetim başka bir ajanla yapılır: `sistem/denetim.md`.
