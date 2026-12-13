# Taşıma katmanı

Dosyalar nerede duruyor, bir cihazdan ötekine nasıl gidiyor?

| Nerede | Ne | Neden |
|---|---|---|
| GitHub, özel repo | Yazı olan her şey: kurallar, hafıza, tarifler, araçlar, metinler | Her değişikliğin geçmişi var; bozulursa dünkü haline dönülür |
| Google Drive | Ses, görsel, video | Büyük dosyalar git'e sığmaz, mantığına da ters |
| Yerel disk | İkisinin birleşmiş hali | İş her zaman yerelde yapılır, daha hızlı |

## Yerel düzen

```
~/klon/                ← git reposu
~/klon/medya/          ← Drive'dan senkron (git görmez, .gitignore)
    2026-11-kahve/
        ham.wav  kesik.wav  kesimler.json  yazi.json  yazi.srt
        gorsel/  kapak/  render/
    _ortak/            ← kök motifi, mühür sesi, kâğıt dokusu
```

Drive tarafında aynı düzen: `Kok/medya/<video>/`.

## Komutlar

| Durum | Komut |
|---|---|
| Yeni bilgisayar | `bash tasima/yeni-cihaz.sh` |
| Bir videonun medyasını çek | `bash tasima/medya.sh cek 2026-12-yogurt` |
| Bir videonun medyasını gönder | `bash tasima/medya.sh gonder 2026-12-yogurt` |
| Yayınlanmış videoyu yerelden kaldır | `bash tasima/medya.sh arsivle 2026-11-kahve` |

`arsivle` önce Drive'daki kopyanın tam olduğunu kontrol eder, sonra yereldeki medyayı silmeden önce onay ister. Yazılar repoda kalır; disk boşalır, hiçbir şey kaybolmaz.

## Cihazlar arası devam

Laptopta yarım bırakılan video masaüstünde:

```bash
cd ~/klon && git pull
bash tasima/medya.sh cek 2026-12-yogurt
```

Sonra ajana "yoğurt videosuna devam et" demek yeter. Ajan `videolar/2026-12-yogurt/durum.md`'yi okur, sıradaki adımdan başlar (`AGENTS.md`, bölüm 5).

## Telefondan

Ajan bir sunucuda (ya da bulut oturumunda) aynı repoyla çalışır; medya Drive'dan oraya çekilir. Telefondan sadece konuşulur: "kahve videosunun sahne listesini göster", "onaylıyorum". Onay noktaları aynıdır.

## Gizli bilgiler

Drive erişimi `rclone` ile. `rclone.conf` repoda durmaz (`.gitignore`), her cihazda bir kere `rclone config` ile kurulur. Token, şifre, API anahtarı hiçbir dosyaya yazılmaz.
