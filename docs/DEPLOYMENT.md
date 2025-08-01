# デプロイメントガイド

Employee Management System のデプロイメント手順書

## 🚀 デプロイメント概要

このシステムは以下の構成でデプロイできます：
- **開発環境**: ローカル開発用
- **ステージング環境**: テスト・検証用
- **本番環境**: 実運用環境

## 📋 前提条件

### システム要件
- **OS**: Ubuntu 20.04 LTS以上 / CentOS 8以上
- **Node.js**: 18.0.0以上
- **npm**: 9.0.0以上
- **PostgreSQL**: 13以上
- **メモリ**: 最低2GB、推奨4GB以上
- **ストレージ**: 最低10GB、推奨20GB以上

### 必要なソフトウェア
```bash
# Node.js (NodeSource repository)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib

# PM2 (プロセス管理)
sudo npm install -g pm2

# Nginx (リバースプロキシ)
sudo apt-get install -y nginx

# SSL証明書 (Let's Encrypt)
sudo apt-get install -y certbot python3-certbot-nginx
```

## 🔧 環境設定

### 1. データベースセットアップ

```bash
# PostgreSQLユーザー作成
sudo -u postgres createuser --interactive --pwprompt ems_user

# データベース作成
sudo -u postgres createdb -O ems_user employee_management

# 接続テスト
psql -h localhost -U ems_user -d employee_management
```

### 2. アプリケーションデプロイ

```bash
# アプリケーションディレクトリ作成
sudo mkdir -p /var/www/employee-management
sudo chown $USER:$USER /var/www/employee-management

# リポジトリクローン
cd /var/www/employee-management
git clone https://github.com/your-org/employee-management-system-nestjs.git .

# 依存関係インストール
npm run install:all
```

### 3. 環境変数設定

#### バックエンド環境変数 (`backend/.env`)
```bash
# データベース設定
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=ems_user
DB_PASSWORD=your_secure_password
DB_DATABASE=employee_management

# JWT設定
JWT_SECRET=your_super_secure_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# アプリケーション設定
NODE_ENV=production
PORT=3001
LOG_LEVEL=info

# セキュリティ設定
BCRYPT_SALT_ROUNDS=10
RATE_LIMIT_TTL=60
RATE_LIMIT_LIMIT=100

# データベース接続プール
DB_POOL_MAX=20
DB_POOL_MIN=5
DB_CONNECTION_TIMEOUT=30000
DB_QUERY_TIMEOUT=30000

# キャッシュ設定
DB_CACHE_DURATION=30000

# 監視設定
DB_SLOW_QUERY_THRESHOLD=1000
DB_RETRY_ATTEMPTS=3
DB_RETRY_DELAY=3000
```

#### フロントエンド環境変数 (`frontend/.env`)
```bash
REACT_APP_ENV=production
REACT_APP_API_URL=https://your-domain.com/api
REACT_APP_VERSION=1.0.0
```

### 4. アプリケーションビルド

```bash
# 本番用ビルド
npm run build:prod

# データベースマイグレーション
npm run db:migrate

# 初期データ投入（必要に応じて）
npm run db:seed
```

## 🔄 PM2によるプロセス管理

### PM2設定ファイル (`ecosystem.config.js`)

```javascript
module.exports = {
  apps: [
    {
      name: 'ems-backend',
      cwd: './backend',
      script: 'dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/var/log/pm2/ems-backend-error.log',
      out_file: '/var/log/pm2/ems-backend-out.log',
      log_file: '/var/log/pm2/ems-backend.log',
      time: true,
      max_memory_restart: '1G',
      node_args: '--max-old-space-size=1024'
    },
    {
      name: 'ems-frontend',
      cwd: './frontend',
      script: 'serve',
      args: '-s build -l 3000',
      instances: 1,
      env: {
        NODE_ENV: 'production'
      },
      error_file: '/var/log/pm2/ems-frontend-error.log',
      out_file: '/var/log/pm2/ems-frontend-out.log',
      log_file: '/var/log/pm2/ems-frontend.log',
      time: true
    }
  ]
};
```

### PM2コマンド

```bash
# アプリケーション起動
pm2 start ecosystem.config.js

# ステータス確認
pm2 status

# ログ確認
pm2 logs

# 再起動
pm2 restart all

# 停止
pm2 stop all

# 自動起動設定
pm2 startup
pm2 save
```

## 🌐 Nginxリバースプロキシ設定

### Nginx設定ファイル (`/etc/nginx/sites-available/employee-management`)

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL証明書
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # SSL設定
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # セキュリティヘッダー
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip圧縮
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # フロントエンド（React）
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # タイムアウト設定
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # バックエンドAPI
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # タイムアウト設定
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # ファイルアップロード制限
        client_max_body_size 10M;
    }

    # ヘルスチェック
    location /health {
        proxy_pass http://localhost:3001/health;
        access_log off;
    }

    # 静的ファイルキャッシュ
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Nginx有効化

```bash
# 設定ファイルリンク作成
sudo ln -s /etc/nginx/sites-available/employee-management /etc/nginx/sites-enabled/

# 設定テスト
sudo nginx -t

# Nginx再起動
sudo systemctl restart nginx
```

## 🔒 SSL証明書設定

```bash
# Let's Encrypt証明書取得
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 自動更新設定
sudo crontab -e
# 以下を追加
0 12 * * * /usr/bin/certbot renew --quiet
```

## 📊 監視とログ

### ログローテーション設定

```bash
# /etc/logrotate.d/employee-management
/var/log/pm2/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 root root
    postrotate
        pm2 reloadLogs
    endscript
}
```

### システム監視

```bash
# システムリソース監視
pm2 install pm2-server-monit

# アプリケーション監視
pm2 monitor
```

## 🔄 デプロイメント自動化

### デプロイスクリプト (`deploy.sh`)

```bash
#!/bin/bash

set -e

echo "🚀 Starting deployment..."

# 変数設定
APP_DIR="/var/www/employee-management"
BACKUP_DIR="/var/backups/employee-management"
DATE=$(date +%Y%m%d_%H%M%S)

# バックアップ作成
echo "📦 Creating backup..."
sudo mkdir -p $BACKUP_DIR
sudo tar -czf $BACKUP_DIR/backup_$DATE.tar.gz -C $APP_DIR .

# 最新コード取得
echo "📥 Pulling latest code..."
cd $APP_DIR
git pull origin main

# 依存関係更新
echo "📦 Installing dependencies..."
npm run install:all

# ビルド
echo "🔨 Building application..."
npm run build:prod

# データベースマイグレーション
echo "🗄️ Running database migrations..."
npm run db:migrate

# アプリケーション再起動
echo "🔄 Restarting application..."
pm2 restart all

# ヘルスチェック
echo "🏥 Health check..."
sleep 10
curl -f http://localhost:3001/health || exit 1

echo "✅ Deployment completed successfully!"
```

### GitHub Actions CI/CD

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm run install:all
    
    - name: Run tests
      run: npm run test
    
    - name: Build application
      run: npm run build:prod
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /var/www/employee-management
          ./deploy.sh
```

## 🔧 トラブルシューティング

### よくある問題と解決方法

#### 1. データベース接続エラー
```bash
# PostgreSQL状態確認
sudo systemctl status postgresql

# 接続テスト
psql -h localhost -U ems_user -d employee_management

# ログ確認
sudo tail -f /var/log/postgresql/postgresql-13-main.log
```

#### 2. PM2プロセスエラー
```bash
# プロセス状態確認
pm2 status

# ログ確認
pm2 logs ems-backend --lines 100

# プロセス再起動
pm2 restart ems-backend
```

#### 3. Nginxエラー
```bash
# Nginx状態確認
sudo systemctl status nginx

# 設定テスト
sudo nginx -t

# エラーログ確認
sudo tail -f /var/log/nginx/error.log
```

#### 4. SSL証明書エラー
```bash
# 証明書状態確認
sudo certbot certificates

# 証明書更新
sudo certbot renew --dry-run
```

### パフォーマンス最適化

#### データベース最適化
```sql
-- インデックス確認
SELECT schemaname, tablename, attname, n_distinct, correlation 
FROM pg_stats 
WHERE tablename IN ('users', 'employees', 'departments', 'attendances');

-- スロークエリ確認
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

#### アプリケーション最適化
```bash
# メモリ使用量確認
pm2 monit

# CPU使用率確認
top -p $(pgrep -f "ems-backend")
```

## 📋 チェックリスト

### デプロイ前チェック
- [ ] 環境変数設定完了
- [ ] データベース接続確認
- [ ] SSL証明書設定完了
- [ ] バックアップ作成
- [ ] テスト実行完了

### デプロイ後チェック
- [ ] アプリケーション起動確認
- [ ] ヘルスチェック通過
- [ ] ログエラーなし
- [ ] 機能動作確認
- [ ] パフォーマンス確認

## 📞 サポート

デプロイメントに関する問題やサポートが必要な場合：
- **GitHub Issues**: https://github.com/your-org/employee-management-system-nestjs/issues
- **Email**: devops@your-domain.com
- **Slack**: #employee-management-support