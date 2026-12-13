# Denetim: sistemi dışarıdan bir göz kontrol eder

Sistemi kuran ya da son büyük değişikliği yapan ajan denetim yapmaz. Kendi kurduğu yapıda kör noktası olabilir; hatayı "zaten öyle olmalı" diye okur. Denetim için yeni bir oturum açılır. Aynı model olabilir, ama başka bir ajan, temiz bir sohbet olmalı.

## Ne zaman

- Ayda bir.
- `AGENTS.md` ya da bir `SKILL.md` büyük değiştiğinde.
- Yeni bir model sisteme ilk kez katıldığında.
- Hafıza notu sayısı 25'in katlarını geçtiğinde (50, 75, 100…).

## Önce mekanik kontrol

```bash
python3 araclar/hafiza_kontrol.py
```

Bu komut şunları yakalar: dizinde olup dosyası olmayan not, dosyası olup dizinde olmayan not, kırık `[[bağlantı]]`, eksik ön bilgi, `AGENTS.md`'ye yönlendirmeyen giriş dosyası. Hata varsa önce bunlar düzeltilir.

## Denetçi ajana verilecek mesaj

Yeni oturuma aynen yapıştır:

> Bu klasörü ilk kez görüyorsun ve bu sistemi sen kurmadın. Görevin bir dış denetçi gibi davranmak. Hiçbir dosyayı değiştirme, silme; sadece oku ve rapor yaz.
>
> 1. `AGENTS.md`'yi oku. Sonra `sistem/denetim.md` içindeki kontrol listesini sırayla uygula.
> 2. Her bulgu için: dosya yolu, sorun, neden önemli, önerin.
> 3. Raporu `sistem/denetim-raporlari/YYYY-AA-GG.md` olarak yazmayı öner ama yazmadan önce bana göster.

## Kontrol listesi

**Giriş**
- [ ] Her araç adı (`CLAUDE.md`, `GEMINI.md`, varsa diğerleri) tek satır ve `AGENTS.md`'ye gidiyor mu? İçlerine kural sızmış mı?
- [ ] `AGENTS.md`'deki her dosya yolu gerçekten var mı?
- [ ] "Bana sormadan asla" listesi tarifler tarafından çiğneniyor mu? (Ör. bir tarif onaysız silme adımı içeriyor mu?)

**Hafıza**
- [ ] Çelişen iki not var mı?
- [ ] Aslında tek seferlik bir beğeni olup kural gibi yazılmış not var mı? (Slop riski: "her şey yasak" hissi veren notlar.)
- [ ] Aynı konuyu anlatan iki not birleştirilmeli mi?
- [ ] Hata notlarının her birinde "bir daha olmaması için ne değişti" yazıyor mu?
- [ ] Not sayısı son denetime göre ne kadar arttı? Artış hızlıysa hangi notlar gereksiz?

**Tarifler**
- [ ] Her `SKILL.md` adımında adı geçen araç `araclar/` altında var mı?
- [ ] Üç onay noktası (dinletme, sahne listesi, önizleme) uzun ve kısa video tariflerinde duruyor mu?
- [ ] Tarif bir modelin özel yeteneğine mi dayanıyor? Dayanıyorsa alternatif yazılmış mı?

**Araçlar**
- [ ] Araçlardan biri bir yapay zekâ API'sine bağımlı mı? (Olmamalı.)
- [ ] `--help` çıktısı anlaşılır mı?

**Taşıma**
- [ ] Repoda medya dosyası, şifre, token, `rclone.conf` var mı?
- [ ] Devam eden her videonun `durum.md`'si güncel mi? Son güncellemeden sonra commit atılmış mı?
- [ ] Son commit'lerin hepsinde `Ajan:` satırı var mı?

## Raporlar

`sistem/denetim-raporlari/` altında, tarih adıyla. Bir rapordaki bulgu düzeltilince rapora "düzeltildi" ve commit kısaltması eklenir.
