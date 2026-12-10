#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
root=/var/www/ideoscope
deploy=/usr/local/sbin/ideoscope-deploy
proxy=http://127.0.0.1:7890
[[ -x "$deploy" && -L "$root/current" ]] || { echo "Install Ideoscope first." >&2; exit 1; }
if [[ ${1:-} == --install ]]; then
  command -v systemctl >/dev/null
  bash -n "$0"
  if [[ "$(readlink -f "$0")" != /usr/local/sbin/ideoscope-auto-update ]]; then
    install -m 0755 "$0" /usr/local/sbin/ideoscope-auto-update
  fi
  cat > /etc/systemd/system/ideoscope-pull.service <<'UNIT'
[Unit]
Description=Check and deploy tested Ideoscope releases
Wants=network-online.target
After=network-online.target mihomo.service

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/ideoscope-auto-update
TimeoutStartSec=15min
UMask=0077
UNIT
  cat > /etc/systemd/system/ideoscope-pull.timer <<'UNIT'
[Unit]
Description=Check Ideoscope for updates every two minutes

[Timer]
OnBootSec=1min
OnUnitInactiveSec=2min
AccuracySec=10s
Unit=ideoscope-pull.service

[Install]
WantedBy=timers.target
UNIT
  systemctl daemon-reload
  systemctl enable --now ideoscope-pull.timer
  echo "Automatic updates enabled. Run: sudo systemctl start ideoscope-pull.service"
  exit 0
fi
[[ $# -eq 0 ]] || { echo "Usage: ideoscope-auto-update [--install]" >&2; exit 2; }
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
# A small release checksum request avoids repeated API polling and ZIP downloads.
curl --fail --location --http1.1 --proxy "$proxy" --noproxy "" --retry 2 --retry-delay 2 --connect-timeout 10 --max-time 30 --silent --show-error https://github.com/ZJY-HSBL/Ideoscope/releases/latest/download/ideoscope-site.zip.sha256 -o "$tmp"
read -r expected filename < "$tmp"
[[ "$expected" =~ ^[a-fA-F0-9]{64}$ && "$filename" == ideoscope-site.zip ]] || { echo "Invalid release checksum; leaving current site unchanged." >&2; exit 1; }
current=$(readlink -f "$root/current")
if [[ "$current" == "$root/releases/${expected,,}" ]]; then
  echo "Already current: ${expected,,}"
  exit 0
fi
echo "New tested release detected; delegating verified installation."
# The existing deploy command owns the deployment lock, validates the release
# and atomically switches current only after all required files are staged.
HTTPS_PROXY="$proxy" https_proxy="$proxy" NO_PROXY= no_proxy= "$deploy"
echo "Active release: $(readlink -f "$root/current")"
