#!/usr/bin/env bash
# Santra klonunu yeni bir bilgisayarda kurar ya da eksiklerini tamamlar.
# Tekrar çalıştırmak güvenlidir: var olana dokunmaz, eksik olanı söyler.
#
# Kullanım:  bash tasima/yeni-cihaz.sh
# Ayarlar:   KLON_DRIVE  rclone uzak adı ve yolu (varsayılan: drive:Santra/medya)

set -euo pipefail
cd "$(dirname "$0")/.."
DRIVE="${KLON_DRIVE:-drive:Santra/medya}"
eksik=0

adim() { printf '\n— %s\n' "$1"; }
tamam() { printf '  tamam: %s\n' "$1"; }
eksik() { printf '  EKSİK: %s\n' "$1"; eksik=$((eksik + 1)); }

adim "Git"
git pull --ff-only || eksik "git pull başarısız; elle bak"
git config core.hooksPath .githooks && tamam "commit imza kontrolü açık (.githooks/commit-msg)"

adim "Programlar"
for p in ffmpeg ffprobe python3 node npm rclone; do
  if command -v "$p" >/dev/null; then tamam "$p"; else eksik "$p kurulu değil"; fi
done
if command -v node >/dev/null; then
  ana="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$ana" -ge 18 ]; then tamam "Node $ana"; else eksik "Node 18 ya da üstü gerekli (şu an $ana)"; fi
fi

adim "Python ortamı (ses kesme, yazıya dökme)"
if [ ! -d .venv ]; then python3 -m venv .venv; fi
# shellcheck disable=SC1091
. .venv/bin/activate
pip install -q -r araclar/gereksinimler.txt && tamam "araclar/gereksinimler.txt"

adim "Sahne motoru (three.js, yazı tipleri, başsız tarayıcı)"
if command -v npm >/dev/null; then
  # Yazı tipleri de buradan gelir; sisteme kurulmaz (hafiza/hata-2026-12-font-yuklenmeden.md)
  (cd araclar && npm install --no-audit --no-fund --silent) && tamam "araclar/node_modules"
  (cd araclar && npx --yes playwright install chromium >/dev/null) && tamam "Chromium (render için)"
  for f in three @fontsource/barlow @fontsource/barlow-condensed; do
    if [ -d "araclar/node_modules/$f" ]; then tamam "$f"; else eksik "$f kurulmadı"; fi
  done
  node araclar/sahne_kontrol.mjs --katalog >/dev/null && tamam "katalog ile kod aynı" || eksik "sahne kataloğu kontrolü hata verdi"
else
  eksik "npm yok; sahne motoru kurulamadı"
fi

adim "Drive bağlantısı"
uzak="${DRIVE%%:*}"
if command -v rclone >/dev/null && rclone listremotes 2>/dev/null | grep -q "^${uzak}:$"; then
  tamam "rclone uzak adı: $uzak"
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
  echo "Kurulum tamam. Sahnelere bakmak için: node araclar/render.mjs --ornekler"
  echo "Ajana klasörü açıp 'Bu klasör ne?' diye sorabilirsin."
else
  echo "$eksik eksik var. Yukarıdaki EKSİK satırlarını tamamla, sonra bu scripti tekrar çalıştır."
  exit 2
fi
