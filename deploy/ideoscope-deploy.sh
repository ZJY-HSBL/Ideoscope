#!/usr/bin/env bash
set -euo pipefail
umask 022
[[ $EUID -eq 0 ]] || { echo 'Run with sudo.' >&2; exit 1; }
root=/var/www/ideoscope
host=ideoscope.haishengbulang.cn
repo=ZJY-HSBL/Ideoscope
setup=0
if [[ ${1:-} == --setup ]]; then setup=1; shift; fi
for cmd in curl python3 sha256sum flock; do command -v "$cmd" >/dev/null || { echo "Missing $cmd" >&2; exit 1; }; done
install -d -m 0755 "$root/releases"
exec 9>"$root/.deploy.lock"
flock -n 9 || { echo 'Deployment already running' >&2; exit 1; }
tmp=$(mktemp -d)
stage=
trap 'rm -rf "$tmp"; if [[ -n "$stage" ]]; then rm -rf "$stage"; fi' EXIT
download() { curl --fail --location --http1.1 --retry 3 --retry-delay 2 --connect-timeout 15 --max-time 120 --silent --show-error "$1" -o "$2"; }
if [[ ${1:-} == --local ]]; then
  [[ $# -eq 3 ]] || { echo 'Usage: ideoscope-deploy --local ZIP SHA256_FILE' >&2; exit 1; }
  cp -- "$2" "$tmp/ideoscope-site.zip"
  cp -- "$3" "$tmp/ideoscope-site.zip.sha256"
else
  [[ $# -le 1 ]] || exit 2
  tag="${1:-latest}"
  if [[ "$tag" == latest || "$tag" == main ]]; then
    download "https://api.github.com/repos/$repo/releases/latest" "$tmp/release.json"
    tag=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["tag_name"])' "$tmp/release.json")
  fi
  [[ "$tag" =~ ^build-[0-9a-f]{40}$ || "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+(-[a-zA-Z0-9.-]+)?$ ]] || { echo 'Invalid release tag' >&2; exit 1; }
  base="https://github.com/$repo/releases/download/$tag"
  download "$base/ideoscope-site.zip" "$tmp/ideoscope-site.zip"
  download "$base/ideoscope-site.zip.sha256" "$tmp/ideoscope-site.zip.sha256"
fi
read -r expected _ < "$tmp/ideoscope-site.zip.sha256"
[[ "$expected" =~ ^[a-fA-F0-9]{64}$ ]] || { echo 'Invalid checksum' >&2; exit 1; }
actual=$(sha256sum "$tmp/ideoscope-site.zip" | cut -d' ' -f1)
[[ "${expected,,}" == "$actual" ]] || { echo 'Checksum mismatch' >&2; exit 1; }
dest="$root/releases/$actual"
if [[ ! -d "$dest" ]]; then
  stage=$(mktemp -d "$root/releases/.stage.XXXXXX")
  python3 - "$tmp/ideoscope-site.zip" "$stage" <<'PY'
import pathlib, sys, zipfile
expected = {"index.html","style.css","app.js","engine.js","data.js","logo.svg"}
out = pathlib.Path(sys.argv[2])
with zipfile.ZipFile(sys.argv[1]) as z:
    if set(z.namelist()) != expected or len(z.namelist()) != len(expected):
        raise SystemExit("Unexpected archive contents")
    for info in z.infolist():
        if not 0 < info.file_size <= 20 * 1024 * 1024:
            raise SystemExit("Unexpected file size")
        (out / info.filename).write_bytes(z.read(info))
PY
  chmod 0755 "$stage"
  chmod 0644 "$stage/"*
  mv "$stage" "$dest"
  stage=
fi
for f in index.html style.css app.js engine.js data.js logo.svg; do test -s "$dest/$f"; done
ln -s "$dest" "$root/.next.$$"
mv -Tf "$root/.next.$$" "$root/current"
echo "Installed site: $actual"
if (( setup )); then
  command -v nginx >/dev/null || { echo 'Install Nginx first.' >&2; exit 1; }
  if [[ "$(readlink -f "$0")" != /usr/local/sbin/ideoscope-deploy ]]; then
    install -m 0755 "$0" /usr/local/sbin/ideoscope-deploy
  fi
  conf=/etc/nginx/sites-available/ideoscope.conf
  enabled=/etc/nginx/sites-enabled/ideoscope.conf
  nginx -t
  if [[ -e "$conf" || -L "$conf" || -e "$enabled" || -L "$enabled" ]]; then
    echo 'Existing Ideoscope vhost found; inspect before changing it.'
  elif nginx -T 2>&1 | grep -F "$host" >/dev/null; then
    echo 'Hostname already configured elsewhere; inspect Nginx before changing it.' >&2
    exit 1
  else
    cat > "$conf" <<'NGINX'
server {
    listen 80;
    server_name ideoscope.haishengbulang.cn;
    root /var/www/ideoscope/current;
    index index.html;
    location / { try_files $uri $uri/ =404; }
    location ~* \.(js|css|svg)$ { add_header Cache-Control "no-cache"; try_files $uri =404; }
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;
}
NGINX
    ln -s "$conf" "$enabled"
    if ! nginx -t || ! systemctl reload nginx; then
      rm -f "$enabled" "$conf"
      echo 'New Nginx configuration rolled back.' >&2
      exit 1
    fi
  fi
  echo "HTTP check: http://$host/"
  if command -v certbot >/dev/null; then
    echo 'To enable HTTPS after HTTP verification:'
    echo "sudo certbot --nginx -d $host"
  else
    echo 'Certbot not installed; HTTPS still needs configuration.'
  fi
fi
echo "Next update: sudo ideoscope-deploy"
