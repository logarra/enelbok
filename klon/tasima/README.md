# Taşıma katmanı

Dosyalar nerede duruyor, bir cihazdan ötekine nasıl gidiyor?

| Nerede | Ne | Neden |
|---|---|---|
| GitHub, özel repo | Yazı olan her şey: kurallar, hafıza, tarifler, araçlar, sahne motoru, metinler | Her değişikliğin geçmişi var; bozulursa dünkü haline dönülür |
| Google Drive | Ses ve render edilmiş video | Büyük dosyalar git'e sığmaz, mantığına da ters |
| Yerel disk | İkisinin birleşmiş hali ve `araclar/node_modules/` | İş her zaman yerelde yapılır, daha hızlı |

Görsel taşınmaz: her kare koddan yeniden çizilebilir. Drive'da sadece ses ve son çıktılar durur.

## Yerel düzen

```
~/klon/                     ← git reposu
~/klon/araclar/node_modules ← npm install ile gelir (three.js, yazı tipleri). Git görmez
~/klon/medya/               ← Drive'dan senkron (git görmez, .gitignore)
    2026-12-presin-anatomisi/
        ham.wav  kesik.wav  kesimler.json  yazi.json  yazi.srt
        render/  onizleme.mp4  son.mp4  kapak.png
    _ornekler/              ← render.mjs --ornekler çıktısı, yerelde kalır
```

Drive tarafında aynı düzen: `Santra/medya/<video>/`.

## Komutlar

| Durum | Komut |
|---|---|
| Yeni bilgisayar | `bash tasima/yeni-cihaz.sh` |
| Bir videonun medyasını çek | `bash tasima/medya.sh cek 2026-12-presin-anatomisi` |
| Bir videonun medyasını gönder | `bash tasima/medya.sh gonder 2026-12-presin-anatomisi` |
| Yayınlanmış videoyu yerelden kaldır | `bash tasima/medya.sh arsivle 2026-11-ofsayt` |

`arsivle` önce Drive'daki kopyanın tam olduğunu kontrol eder, sonra yereldeki medyayı silmeden önce onay ister. Yazılar repoda kalır; disk boşalır, hiçbir şey kaybolmaz.

## Cihazlar arası devam

Laptopta yarım bırakılan video masaüstünde:

```bash
cd ~/klon && git pull
bash tasima/medya.sh cek 2026-12-presin-anatomisi
```

Sonra ajana "pres videosuna devam et" demek yeter. Ajan `videolar/2026-12-presin-anatomisi/durum.md`'yi okur, sıradaki adımdan başlar (`AGENTS.md`, bölüm 5). Sahne motoru aynı `sahneler.json`'dan iki bilgisayarda da aynı kareleri çizer (`hafiza/belirlenim.md`).

## Telefondan

Ajan bir sunucuda (ya da bulut oturumunda) aynı repoyla çalışır; medya Drive'dan oraya çekilir, render orada alınır. Telefondan sadece konuşulur: "pres videosunun sahne listesini göster", "s07'nin bir karesini at", "onaylıyorum". Onay noktaları aynıdır.

## Gizli bilgiler

Drive erişimi `rclone` ile. `rclone.conf` repoda durmaz (`.gitignore`), her cihazda bir kere `rclone config` ile kurulur. Token, şifre, API anahtarı hiçbir dosyaya yazılmaz. Sahne motorunun anahtara ihtiyacı yok.
