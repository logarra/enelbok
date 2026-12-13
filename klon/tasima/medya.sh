#!/usr/bin/env bash
# Bir videonun medyasını Drive ile yerel disk arasında taşır.
#
#   bash tasima/medya.sh cek     <video>   Drive → yerel
#   bash tasima/medya.sh gonder  <video>   yerel → Drive
#   bash tasima/medya.sh arsivle <video>   Drive'daki kopya tamsa yereldeki medyayı siler (onay ister)
#
# <video> klasör adıdır: 2026-12-presin-anatomisi

set -euo pipefail
cd "$(dirname "$0")/.."
DRIVE="${KLON_DRIVE:-drive:Santra/medya}"
komut="${1:-}"; video="${2:-}"

if [ -z "$komut" ] || [ -z "$video" ]; then
  sed -n '2,8p' "$0"; exit 1
fi
if [ ! -d "videolar/$video" ]; then
  echo "videolar/$video yok. Klasör adını kontrol et." >&2; exit 1
fi

case "$komut" in
  cek)
    rclone copy "$DRIVE/$video" "medya/$video" --progress ;;
  gonder)
    rclone copy "medya/$video" "$DRIVE/$video" --progress ;;
  arsivle)
    echo "Drive'daki kopya kontrol ediliyor…"
    if ! rclone check "medya/$video" "$DRIVE/$video" --one-way; then
      echo "Drive'da eksik dosya var. Önce: bash tasima/medya.sh gonder $video" >&2; exit 2
    fi
    boyut="$(du -sh "medya/$video" | cut -f1)"
    echo "Drive'daki kopya tam. Yereldeki medya/$video ($boyut) silinecek."
    echo "Yazılar (videolar/$video) repoda kalır."
    read -r -p "Silmek için 'evet' yaz: " cevap
    if [ "$cevap" = "evet" ]; then
      rm -rf "medya/$video" && echo "Silindi. Gerekirse: bash tasima/medya.sh cek $video"
    else
      echo "Vazgeçildi, hiçbir şey silinmedi."
    fi ;;
  *)
    echo "Bilinmeyen komut: $komut (cek | gonder | arsivle)" >&2; exit 1 ;;
esac
