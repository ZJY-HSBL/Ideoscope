# Ubuntu / Nginx deployment

Prerequisites: DNSPod A record `ideoscope` pointing to the existing web server; ports 80/443 available; sudo access; git and nginx installed. Do not alter existing vhosts.

```bash
git clone https://github.com/ZJY-HSBL/Ideoscope.git /tmp/ideoscope-setup
sudo install -m 0755 /tmp/ideoscope-setup/deploy/ideoscope-deploy.sh /usr/local/sbin/ideoscope-deploy
sudo ideoscope-deploy main
sudo install -m 0644 /tmp/ideoscope-setup/deploy/ideoscope.conf /etc/nginx/sites-available/ideoscope.conf
sudo ln -s /etc/nginx/sites-available/ideoscope.conf /etc/nginx/sites-enabled/ideoscope.conf
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d ideoscope.haishengbulang.cn
curl -fsS https://ideoscope.haishengbulang.cn/ | head
```

Before the vhost install, confirm there is no existing vhost for this hostname. If a symlink already exists, inspect it rather than replacing it. Certbot requires DNS to resolve and HTTP challenge accessibility. Subsequent updates: `sudo ideoscope-deploy main` or specify a commit/tag. Releases are retained and the current symlink is switched atomically. This script does not configure DNS, issue certificates, modify other services, or store credentials.
