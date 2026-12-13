# medya/

Bu klasör git'e girmez. İçeriği Google Drive'daki `Santra/medya/` ile senkronlanır (`tasima/README.md`).

Repoda sadece bu dosya durur; klasörün yerini ve düzenini göstermek için.

```
medya/
  _deneme/                     model deneme klibi (sistem/model-denemesi.md)
  _ornekler/                   render.mjs --ornekler çıktısı; Drive'a gitmez
  2026-11-ofsayt/              yayınlandı; yerelden arşivlenebilir
  2026-12-presin-anatomisi/    devam ediyor
    ham.wav                    ham kayıt
    kesik.wav                  sessizlikleri alınmış (araclar/sessizlik_kes.py)
    kesimler.json
    yazi.json, yazi.srt        kelime zamanları ve altyazı (araclar/yaziya_dok.py)
    render/                    onizleme.mp4, son.mp4, kapak.png, kare-*.png
```

Görsel klasörü yok: her kare `videolar/<video>/sahneler.json`'dan kodla yeniden çizilir. Kaybolan bir render yeniden alınabilir; kaybolan bir ses kaydı alınamaz. Bu yüzden Drive'da en önemli dosya `ham.wav`.

Yayınlanmış videoların medyası yerelden kaldırılır, Drive'da kalır: `bash tasima/medya.sh arsivle <video>`.
