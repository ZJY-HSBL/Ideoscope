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

## Network fallback

If the server cannot reach GitHub, download the three release assets in a browser and upload them to the server with FinalShell/SFTP, then run:

```bash
sudo bash /home/ubuntu/ideoscope-deploy.sh --setup --local /home/ubuntu/ideoscope-site.zip /home/ubuntu/ideoscope-site.zip.sha256
```

For later offline updates, upload the ZIP and matching checksum from the same release and use `sudo ideoscope-deploy --local /home/ubuntu/ideoscope-site.zip /home/ubuntu/ideoscope-site.zip.sha256`. No SSH credentials are stored in the repository. Actual live activation requires operator access.
