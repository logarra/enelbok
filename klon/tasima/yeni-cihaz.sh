#!/usr/bin/env bash
# Kök klonunu yeni bir bilgisayarda kurar ya da eksiklerini tamamlar.
# Tekrar çalıştırmak güvenlidir: var olana dokunmaz, eksik olanı söyler.
#
# Kullanım:  bash tasima/yeni-cihaz.sh
# Ayarlar:   KLON_DRIVE  rclone uzak adı ve yolu (varsayılan: drive:Kok/medya)

set -euo pipefail
cd "$(dirname "$0")/.."
DRIVE="${KLON_DRIVE:-drive:Kok/medya}"
eksik=0

adim() { printf '\n— %s\n' "$1"; }
tamam() { printf '  tamam: %s\n' "$1"; }
eksik() { printf '  EKSİK: %s\n' "$1"; eksik=$((eksik + 1)); }

adim "Git"
git pull --ff-only || eksik "git pull başarısız; elle bak"
git config core.hooksPath .githooks && tamam "commit imza kontrolü açık (.githooks/commit-msg)"

adim "Programlar"
for p in ffmpeg ffprobe python3 rclone fc-match; do
  if command -v "$p" >/dev/null; then tamam "$p"; else eksik "$p kurulu değil"; fi
done

adim "Python ortamı"
if [ ! -d .venv ]; then python3 -m venv .venv; fi
# shellcheck disable=SC1091
. .venv/bin/activate
pip install -q -r araclar/gereksinimler.txt && tamam "araclar/gereksinimler.txt"

adim "Yazı tipleri (hafiza/hata-2026-12-font-eksik.md)"
for f in "Fraunces" "Inter" "Noto Naskh Arabic" "Noto Serif"; do
  if fc-list : family | grep -qi "^$f"; then tamam "$f"; else eksik "$f — Google Fonts'tan kur (marka/yazi.md)"; fi
done

adim "Drive bağlantısı"
uzak="${DRIVE%%:*}"
if rclone listremotes 2>/dev/null | grep -q "^${uzak}:$"; then
  tamam "rclone uzak adı: $uzak"
  rclone copy "$DRIVE/_ortak" medya/_ortak --quiet && tamam "ortak medya (motif, mühür sesi)"
  for d in videolar/*/durum.md; do
    if grep -q '^Durum: devam' "$d"; then
      v="$(basename "$(dirname "$d")")"
      rclone copy "$DRIVE/$v" "medya/$v" --quiet && tamam "devam eden video medyası: $v"
    fi
  done
else
  eksik "rclone'da '$uzak' yok. Bir kere 'rclone config' ile kur; rclone.conf repoya girmez."
fi

adim "Hafıza"
python3 araclar/hafiza_kontrol.py || eksik "hafıza kontrolü hata verdi"

printf '\n'
if [ "$eksik" -eq 0 ]; then
  echo "Kurulum tamam. Ajana klasörü açıp 'Bu klasör ne?' diye sorabilirsin."
else
  echo "$eksik eksik var. Yukarıdaki EKSİK satırlarını tamamla, sonra bu scripti tekrar çalıştır."
  exit 2
fi
