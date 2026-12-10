#!/usr/bin/env bash
set -euo pipefail
# Run as root on the existing Ubuntu host. Requires git, curl, flock, and a configured nginx vhost.
[[ ${EUID} -eq 0 ]] || { echo 'Run with sudo' >&2; exit 1; }
ref="${1:-main}"
[[ "$ref" =~ ^[a-zA-Z0-9._/-]+$ && "$ref" != -* ]] || { echo 'Invalid git ref' >&2; exit 1; }
root=/var/www/ideoscope
install -d -m 0755 "$root/releases"
exec 9>"$root/.deploy.lock"
flock -n 9 || { echo 'Deployment already running' >&2; exit 1; }
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone --quiet https://github.com/ZJY-HSBL/Ideoscope.git "$tmp/repo"
git -C "$tmp/repo" checkout --quiet "$ref"
sha=$(git -C "$tmp/repo" rev-parse HEAD)
dest="$root/releases/$sha"
if [[ ! -d "$dest" ]]; then
  stage=$(mktemp -d "$root/releases/.stage.XXXXXX")
  for f in index.html style.css app.js engine.js data.js logo.svg; do
    install -m 0644 "$tmp/repo/$f" "$stage/$f"
  done
  chmod 0755 "$stage"
  mv "$stage" "$dest"
fi
for f in index.html style.css app.js engine.js data.js logo.svg; do test -s "$dest/$f"; done
ln -s "$dest" "$root/.next.$$"
mv -Tf "$root/.next.$$" "$root/current"
echo "Installed $sha at $dest. nginx configuration unchanged."
