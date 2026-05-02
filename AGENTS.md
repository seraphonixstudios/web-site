# Agent Instructions

## Project Structure

```
/opt/
├── neural-os/                    # Neural-OS backend (Node.js)
│   ├── server.js                 # Main server (port 3077)
│   ├── security-endpoints.js     # Security API routes
│   ├── safe-security.js          # Security wrapper
│   └── security/                 # Security modules
│
├── backups/                      # Backup system
│   ├── RESTORE.sh               # Restore script
│   └── [service]/LATEST_BACKUP.tar.gz
│
└── genesis-models/              # (Optional) Local AI models

/var/www/
├── html/
│   ├── index.html               # Main site
│   └── neural-os-dashboard.html # Neural-OS UI
│
└── genesis-engine/
    ├── server.js                # Genesis backend (port 3000)
    ├── enhanced-api.js          # API v2 endpoints
    ├── index.html               # Genesis UI
    └── uploads/                 # Generated images

/etc/nginx/sites-enabled/
└── verilysovereign.org         # Nginx routing config
```

## Key Commands

```bash
# Check service status
pm2 status

# Restart services
pm2 restart genesis-engine
pm2 restart neural-os

# Test full pipeline
/opt/polished-pipeline-test.sh

# Check logs
pm2 logs genesis-engine --lines 50
pm2 logs neural-os --lines 50

# Nginx
nginx -t                          # Test config
nginx -s reload                   # Reload

# Backups
cd /opt/backups && ./RESTORE.sh [service|all]
```

## API Endpoints

### Genesis Engine (port 3000)
- All endpoints prefixed with `/genesis/api/v2/`
- Main endpoints: generate, batch, img2img, inpaint, upscale, controlnet
- Status endpoints: models, schedulers, styles, controlnet-types

### Neural-OS (port 3077)
- Auth: POST /api/auth/admin
- System: GET /api/system
- Security: GET /api/security/dashboard
- Files: GET/POST /api/files/*
- Terminal: POST /api/terminal/exec

## Critical Files (DO NOT DELETE)

1. `/opt/neural-os/server.js` - Main Neural-OS backend
2. `/var/www/genesis-engine/server.js` - Genesis backend
3. `/etc/nginx/sites-enabled/verilysovereign.org` - Nginx config
4. `/opt/backups/RESTORE.sh` - Emergency restore
5. SSL certificates in `/etc/letsencrypt/`

## Development Guidelines

1. **Always backup before changes:**
   ```bash
   cd /opt/backups && ./create_backup.sh
   ```

2. **Test after any change:**
   ```bash
   /opt/post-upgrade-test.sh
   ```

3. **Preserve existing endpoints** when adding new ones

4. **Mobile-first** for UI changes

5. **Git commit** after successful changes:
   ```bash
   cd /var/www/genesis-engine && git add . && git commit -m "description"
   cd /var/www/html && git add . && git commit -m "description"
   ```

## Testing Checklist

Before considering any task complete:
- [ ] All API endpoints respond correctly
- [ ] Authentication works
- [ ] UI loads on both desktop and mobile
- [ ] No console errors in browser
- [ ] PM2 processes are online
- [ ] Nginx config is valid
- [ ] Backup exists

## Emergency Procedures

### If server crashes:
1. `pm2 restart all`
2. Check logs: `pm2 logs`
3. If needed: restore from backup

### If nginx fails:
1. `nginx -t` to check config
2. Restore config from `/opt/backups/nginx/`
3. `nginx -s reload`

### If SSL expires:
1. `certbot renew`
2. `nginx -s reload`

## Security Notes

- Default admin password: `seraphadmin` (change in production!)
- JWT_SECRET in `/opt/neural-os/server.js` - keep secure
- API rate limits active
- IP blocking available via security dashboard
- Never commit `.env` files or secrets

## Environment

- OS: Ubuntu (VPS)
- Node.js: v20+ (via PM2)
- Python: 3.13 (for optional AI backends)
- Nginx: 1.28
- SSL: Let's Encrypt

## Contact

VPS: 76.13.242.128
Domain: verilysovereign.org
