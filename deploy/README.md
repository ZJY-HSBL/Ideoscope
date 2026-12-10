# Deployment

GitHub Actions tests and publishes a static ZIP, SHA-256 checksum and standalone installer on main pushes. Releases use immutable build tags.

## First install (Ubuntu)

DNS: ideoscope A record pointing to the server, ports 80/443 accessible. Requires Nginx, curl, Python 3, flock and sha256sum. Download the installer from [Releases](https://github.com/ZJY-HSBL/Ideoscope/releases/latest), inspect it, then run:

```bash
curl -fL --http1.1 --retry 3 --connect-timeout 15 https://github.com/ZJY-HSBL/Ideoscope/releases/latest/download/ideoscope-deploy.sh -o /tmp/ideoscope-deploy.sh
bash -n /tmp/ideoscope-deploy.sh && sudo bash /tmp/ideoscope-deploy.sh --setup
curl -I http://ideoscope.haishengbulang.cn/
sudo certbot --nginx -d ideoscope.haishengbulang.cn
```

The installer creates only the Ideoscope vhost if no existing configuration is found. It does not overwrite existing vhosts or issue certificates automatically. Inspect existing configuration if reported. Verify HTTPS after Certbot.

## Future updates

`sudo ideoscope-deploy` downloads the latest release (no git clone). A specific build tag can be supplied to roll back. Site files are validated and atomically activated; no Nginx reload needed for ordinary updates.

## Optional automatic updates (existing Mihomo server)

After the release containing `ideoscope-auto-update.sh` is published, download and inspect that helper, then run:

```bash
curl -fL --http1.1 --proxy http://127.0.0.1:7890 --retry 3 https://github.com/ZJY-HSBL/Ideoscope/releases/latest/download/ideoscope-auto-update.sh -o /tmp/ideoscope-auto-update.sh
sudo bash /tmp/ideoscope-auto-update.sh --install
sudo systemctl start ideoscope-pull.service
systemctl list-timers ideoscope-pull.timer
sudo journalctl -u ideoscope-pull.service -n 20 --no-pager
```

The timer checks the latest release checksum after boot and two minutes after each check completes. Unchanged releases do not download the ZIP or query the GitHub API. Changed releases use the existing deploy script and its exclusive lock, archive validation and atomic switch. The check and download use the local Mihomo HTTP proxy. Network failures leave the current site in place and are retried on the next timer run. No Nginx, certificate, or other project configuration is changed. The helper is not self-updating.

To pause automatic updates before manual rollback: `sudo systemctl disable --now ideoscope-pull.timer`. Re-enable with `sudo systemctl enable --now ideoscope-pull.timer` when ready to track latest again. The timer is only installed by the server operator; CI cannot activate it remotely.

## Network fallback

If the server cannot reach GitHub, download the three release assets in a browser and upload them to the server with FinalShell/SFTP, then run:

```bash
sudo bash /home/ubuntu/ideoscope-deploy.sh --setup --local /home/ubuntu/ideoscope-site.zip /home/ubuntu/ideoscope-site.zip.sha256
```

For later offline updates, upload the ZIP and matching checksum from the same release and use `sudo ideoscope-deploy --local /home/ubuntu/ideoscope-site.zip /home/ubuntu/ideoscope-site.zip.sha256`. No SSH credentials are stored in the repository. Actual live activation requires operator access.
