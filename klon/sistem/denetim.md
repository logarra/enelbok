# Denetim: sistemi dışarıdan bir göz kontrol eder

Sistemi kuran ya da son büyük değişikliği yapan ajan denetim yapmaz. Kendi kurduğu yapıda kör noktası olabilir; hatayı "zaten öyle olmalı" diye okur. Denetim için yeni bir oturum açılır. Aynı model olabilir, ama başka bir ajan, temiz bir sohbet olmalı.

## Ne zaman

- Ayda bir.
- `AGENTS.md` ya da bir `SKILL.md` büyük değiştiğinde.
- Sahne motoru ya da kataloğu değiştiğinde (yeni sahne, `STIL` değişikliği).
- Yeni bir model sisteme ilk kez katıldığında.
- Hafıza notu sayısı 25'in katlarını geçtiğinde (50, 75, 100…).

## Önce mekanik kontrol

```bash
python3 araclar/hafiza_kontrol.py
node araclar/sahne_kontrol.mjs --katalog
for v in videolar/20*/; do node araclar/sahne_kontrol.mjs "$v"; done
node araclar/render.mjs --ornekler
```

- `hafiza_kontrol.py`: dizinde olup dosyası olmayan not, dosyası olup dizinde olmayan not, kırık `[[bağlantı]]`, eksik ön bilgi, `AGENTS.md`'ye yönlendirmeyen giriş dosyası.
- `sahne_kontrol.mjs --katalog`: koddaki her sahnenin `KATALOG.md`'de bölümü var mı, belgede olup kodda olmayan sahne var mı.
- Her video için sahne kontrolü: eski videolar yeni kurallarla hâlâ geçiyor mu.
- `--ornekler`: her sahnenin örnek karesi. Gözle bakılır.

Hata varsa önce bunlar düzeltilir.

## Belirlenim testi

Aynı kare iki kez render edilir ve karşılaştırılır:

```bash
node araclar/render.mjs videolar/_deneme --kare s02@1.5
cp medya/_deneme/render/kare-s02-1.5.png /tmp/a.png
node araclar/render.mjs videolar/_deneme --kare s02@1.5
cmp /tmp/a.png medya/_deneme/render/kare-s02-1.5.png && echo aynı
```

Farklıysa bir sahne saate ya da `Math.random()`'a bağlı demektir (`hafiza/belirlenim.md`). Hangi sahne olduğu `--ornekler` ile her sahne için tekrarlanarak bulunur.

## Denetçi ajana verilecek mesaj

Yeni oturuma aynen yapıştır:

> Bu klasörü ilk kez görüyorsun ve bu sistemi sen kurmadın. Görevin bir dış denetçi gibi davranmak. Hiçbir dosyayı değiştirme, silme; sadece oku, mekanik kontrolleri çalıştır ve rapor yaz.
>
> 1. `AGENTS.md`'yi oku. Sonra `sistem/denetim.md` içindeki kontrol listesini sırayla uygula.
> 2. Her bulgu için: dosya yolu, sorun, neden önemli, önerin.
> 3. Raporu `sistem/denetim-raporlari/YYYY-AA-GG.md` olarak yazmayı öner ama yazmadan önce bana göster.

## Kontrol listesi

**Giriş**
- [ ] Her araç adı (`CLAUDE.md`, `GEMINI.md`, varsa diğerleri) tek satır ve `AGENTS.md`'ye gidiyor mu? İçlerine kural sızmış mı?
- [ ] `AGENTS.md`'deki her dosya yolu gerçekten var mı?
- [ ] "Bana sormadan asla" listesi tarifler tarafından çiğneniyor mu? (Ör. bir tarif onaysız silme ya da onaysız yeni sahne yazma adımı içeriyor mu?)

**Hafıza**
- [ ] Çelişen iki not var mı?
- [ ] Aslında tek seferlik bir beğeni olup kural gibi yazılmış not var mı? (Slop riski: "her şey yasak" hissi veren notlar.)
- [ ] Bir videonun konusu kural olarak sızmış mı? (Ör. "ofsayt anlatırken…" diye başlayan genel kural. Kanal her konuyu anlatır; kurallar konudan bağımsız olmalı.)
- [ ] Aynı konuyu anlatan iki not birleştirilmeli mi?
- [ ] Hata notlarının her birinde "bir daha olmaması için ne değişti" yazıyor mu?
- [ ] Notta yazan bir sayı kodda da varsa (sessizlik eşiği, 7 kelime, 2,5 sn, 6 çubuk) ikisi aynı mı?

**Tarifler**
- [ ] Her `SKILL.md` adımında adı geçen araç `araclar/` altında var mı?
- [ ] Üç onay noktası (dinletme, sahne listesi, önizleme) uzun ve kısa video tariflerinde duruyor mu?
- [ ] Tarif bir modelin özel yeteneğine mi dayanıyor? (Görsel üretim, belli bir eklenti.) Dayanmamalı.

**Sahne motoru**
- [ ] Bir sahne `STIL` dışında renk ya da yazı tipi kullanıyor mu?
- [ ] Bir sahne ağdan bir şey çekiyor mu? (`fetch`, CDN adresi, uzak doku.)
- [ ] Belirlenim testi geçiyor mu?
- [ ] Örnek kareler aynı kanalın sahneleri gibi duruyor mu? Biri ötekilerden kopmuş mu?
- [ ] Kullanıcı metni `innerHTML` ile mi basılıyor? (`textContent` olmalı.)

**Araçlar**
- [ ] Araçlardan biri bir yapay zekâ API'sine bağımlı mı? (Olmamalı.)
- [ ] `--help` ya da kullanım mesajı anlaşılır mı?

**Taşıma**
- [ ] Repoda medya dosyası, `node_modules`, şifre, token, `rclone.conf` var mı?
- [ ] Devam eden her videonun `durum.md`'si güncel mi? Son güncellemeden sonra commit atılmış mı?
- [ ] Son commit'lerin hepsinde `Ajan:` satırı var mı?

## Raporlar

`sistem/denetim-raporlari/` altında, tarih adıyla. Bir rapordaki bulgu düzeltilince rapora "düzeltildi" ve commit kısaltması eklenir.
