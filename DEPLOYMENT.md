# Deployment Guide

This guide covers deploying the Web Push Notification POC to production environments.

## Table of Contents

- [Vercel (Recommended)](#vercel-recommended)
- [Docker](#docker)
- [Self-Hosted](#self-hosted)
- [Production Checklist](#production-checklist)

---

## Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

### Prerequisites

- GitHub account
- Vercel account (free at https://vercel.com)

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/webpush-poc.git
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure project:
   - Framework: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: `.next`

### Step 3: Set Environment Variables

In Vercel dashboard:

1. Go to Settings → Environment Variables
2. Add all variables from `.env.local`:
   ```
   DATABASE_URL
   JWT_SECRET
   NEXT_PUBLIC_FIREBASE_API_KEY
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
   NEXT_PUBLIC_FIREBASE_PROJECT_ID
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
   NEXT_PUBLIC_FIREBASE_APP_ID
   NEXT_PUBLIC_FIREBASE_VAPID_KEY
   FIREBASE_PROJECT_ID
   FIREBASE_PRIVATE_KEY
   FIREBASE_CLIENT_EMAIL
   ```

### Step 4: Configure Database

For production database, you have options:

#### Option A: Use Vercel PostgreSQL (Recommended)

1. In Vercel dashboard, go to Storage → Create Database → Postgres
2. Vercel will automatically set DATABASE_URL
3. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

#### Option B: Use SQLite (Not recommended for production)

1. Keep SQLite but needs file persistence
2. Configure persistent storage (see below)

#### Option C: Use External Database

1. Use services like PlanetScale, Supabase, or others
2. Set DATABASE_URL to your database connection string

### Step 5: Deploy

1. Click "Deploy"
2. Vercel will automatically:
   - Build the app
   - Run migrations if needed
   - Deploy to global CDN

### Step 6: Run Migrations

After first deployment:

```bash
vercel env pull  # Download env variables locally
npm run prisma:push  # Push schema to production database
```

Or use Vercel CLI:

```bash
vercel
npm run prisma:push
```

---

## Docker

Deploy using Docker containers.

### Prerequisites

- Docker installed
- Docker Hub account (optional, for registry)

### Step 1: Create Dockerfile

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src
COPY public ./public
COPY next.config.ts tsconfig.json ./

# Generate Prisma client
RUN npm run prisma:generate

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Set environment
ENV NODE_ENV=production

# Run migrations and start app
CMD ["sh", "-c", "npm run prisma:push && npm run start"]
```

### Step 2: Create .dockerignore

Create `.dockerignore`:

```
node_modules
.next
.git
.gitignore
README.md
.env.local
.env
.DS_Store
```

### Step 3: Build Docker Image

```bash
docker build -t webpush-poc:latest .
```

### Step 4: Run Container

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="your-database-url" \
  -e JWT_SECRET="your-secret" \
  -e NEXT_PUBLIC_FIREBASE_API_KEY="key" \
  -e NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="domain" \
  -e NEXT_PUBLIC_FIREBASE_PROJECT_ID="project" \
  -e NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="bucket" \
  -e NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="sender-id" \
  -e NEXT_PUBLIC_FIREBASE_APP_ID="app-id" \
  -e NEXT_PUBLIC_FIREBASE_VAPID_KEY="vapid" \
  -e FIREBASE_PROJECT_ID="project" \
  -e FIREBASE_PRIVATE_KEY="key" \
  -e FIREBASE_CLIENT_EMAIL="email" \
  webpush-poc:latest
```

### Step 5: Push to Docker Registry

```bash
docker tag webpush-poc:latest yourusername/webpush-poc:latest
docker login
docker push yourusername/webpush-poc:latest
```

### Docker Compose (for local development with database)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: "postgresql://user:password@db:5432/webpush"
      JWT_SECRET: "your-secret-key"
      NEXT_PUBLIC_FIREBASE_API_KEY: "key"
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "domain"
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "project"
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "bucket"
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "sender-id"
      NEXT_PUBLIC_FIREBASE_APP_ID: "app-id"
      NEXT_PUBLIC_FIREBASE_VAPID_KEY: "vapid"
      FIREBASE_PROJECT_ID: "project"
      FIREBASE_PRIVATE_KEY: "key"
      FIREBASE_CLIENT_EMAIL: "email"
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: webpush
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run with:
```bash
docker-compose up
```

---

## Self-Hosted

Deploy on your own server.

### Prerequisites

- Ubuntu/Linux server
- Node.js 18+
- PostgreSQL database
- Nginx or Apache for reverse proxy

### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

### Step 2: Clone Repository

```bash
cd /opt
sudo git clone https://github.com/yourusername/webpush-poc.git
cd webpush-poc
sudo chown -R $USER:$USER .
```

### Step 3: Setup Database

```bash
# Login to PostgreSQL
sudo -u postgres psql

# Create database and user
CREATE DATABASE webpush_db;
CREATE USER webpush_user WITH PASSWORD 'strong_password';
ALTER ROLE webpush_user SET client_encoding TO 'utf8';
ALTER ROLE webpush_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE webpush_user SET default_transaction_deferrable TO on;
ALTER ROLE webpush_user SET default_time_zone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE webpush_db TO webpush_user;
\q
```

### Step 4: Install & Configure Application

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your values
nano .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://webpush_user:strong_password@localhost:5432/webpush_db"
JWT_SECRET="your-strong-secret-key"
# ... other Firebase config
```

### Step 5: Build & Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Push database schema
npm run prisma:push

# Build for production
npm run build
```

### Step 6: Setup PM2

Create `/opt/webpush-poc/ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'webpush-poc',
      script: 'npm',
      args: 'run start',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
```

Start with PM2:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Step 7: Configure Nginx

Create `/etc/nginx/sites-available/webpush`:

```nginx
upstream webpush_backend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    location / {
        proxy_pass http://webpush_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/webpush /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 8: Setup SSL with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com
```

### Step 9: Setup Auto-Updates

Create cron job for automatic updates:

```bash
crontab -e
```

Add:
```
0 3 * * 0 cd /opt/webpush-poc && git pull origin main && npm install && npm run build && pm2 restart webpush-poc
```

---

## Production Checklist

Before going live:

### Security
- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET (use `openssl rand -base64 32`)
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Implement rate limiting on API endpoints
- [ ] Add request validation
- [ ] Enable security headers (Helmet.js)
- [ ] Setup WAF (Web Application Firewall)
- [ ] Regular security audits

### Performance
- [ ] Enable caching headers
- [ ] Setup CDN for static assets
- [ ] Enable database connection pooling
- [ ] Optimize images
- [ ] Monitor database performance
- [ ] Setup load balancing for multiple instances

### Monitoring & Logging
- [ ] Setup error tracking (Sentry)
- [ ] Configure logging (ELK Stack, Datadog, etc.)
- [ ] Monitor application performance (APM)
- [ ] Setup uptime monitoring
- [ ] Create alerts for errors

### Database
- [ ] Regular backups
- [ ] Test backup restoration
- [ ] Monitor disk usage
- [ ] Optimize slow queries
- [ ] Setup replication for HA

### Maintenance
- [ ] Keep dependencies updated
- [ ] Regular security patches
- [ ] Monitor error logs
- [ ] Capacity planning
- [ ] Disaster recovery plan

---

## Monitoring Commands

```bash
# Check application status
pm2 status

# View logs
pm2 logs webpush-poc

# Restart application
pm2 restart webpush-poc

# Monitor resources
pm2 monit

# Check database
psql -U webpush_user -d webpush_db -c "SELECT datname, pg_size_pretty(pg_database_size(datname)) FROM pg_database WHERE datname = 'webpush_db';"
```

---

## Rollback Procedure

If something goes wrong:

```bash
# Revert to previous commit
git revert HEAD

# Rebuild
npm run build

# Restart application
pm2 restart webpush-poc

# Restore database from backup
psql -U webpush_user -d webpush_db < backup.sql
```

---

## Support

For deployment issues, check:
- Application logs: `pm2 logs`
- Nginx logs: `/var/log/nginx/error.log`
- System logs: `journalctl -u app-name`
- Database logs: `tail -f /var/log/postgresql/postgresql.log`

---

Last Updated: November 2024
