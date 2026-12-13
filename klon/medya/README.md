# medya/

Bu klasör git'e girmez. İçeriği Google Drive'daki `Kok/medya/` ile senkronlanır (`tasima/README.md`).

Repoda sadece bu dosya durur; klasörün yerini ve düzenini göstermek için.

```
medya/
  _ortak/                kok-motifi.wav, muhur.wav, kagit-doku.png
  _deneme/               model deneme klibi (sistem/model-denemesi.md)
  2026-11-kahve/         yayınlandı; yerelden arşivlenebilir
  2026-12-yogurt/        devam ediyor
    ham.wav              ham kayıt
    kesik.wav            sessizlikleri alınmış (araclar/sessizlik_kes.py)
    kesimler.json
    yazi.json, yazi.srt  kelime zamanları (araclar/yaziya_dok.py)
    gorsel/              üretilen görseller, sahne kimliğiyle: s04.png
    kapak/
    render/              onizleme.mp4, son.mp4
```

Yayınlanmış videoların medyası yerelden kaldırılır, Drive'da kalır: `bash tasima/medya.sh arsivle <video>`.
