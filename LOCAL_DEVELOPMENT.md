# ローカル開発環境セットアップガイド

このガイドでは、Dockerを使わずにローカル環境で開発する方法を説明します。

## 📋 前提条件

### 必須ソフトウェア
- **Node.js**: 18.0.0以上
- **npm**: 9.0.0以上
- **PostgreSQL**: 13以上

### PostgreSQLのインストール

#### Ubuntu/Debian
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### macOS (Homebrew)
```bash
brew install postgresql
brew services start postgresql
```

#### Windows
1. [PostgreSQL公式サイト](https://www.postgresql.org/download/windows/)からインストーラーをダウンロード
2. インストーラーを実行してセットアップ
3. PostgreSQLサービスを開始

## 🚀 セットアップ手順

### 1. プロジェクトのクローン
```bash
git clone <repository-url>
cd ems-nestjs
```

### 2. データベースのセットアップ
```bash
# 自動セットアップスクリプトを実行
./setup-database.sh
```

このスクリプトは以下を実行します：
- PostgreSQLサービスの確認
- データベース `ems_nestjs` の作成
- ユーザー設定
- `.env` ファイルの作成

### 3. 依存関係のインストール
```bash
# 全ての依存関係をインストール
npm run install:all
```

### 4. 環境変数の確認・編集
```bash
# .envファイルを確認
cat backend/.env

# 必要に応じて編集
nano backend/.env
```

### 5. アプリケーションの起動
```bash
# 簡単起動（推奨）
./start-servers.sh
```

## 🛠️ 開発コマンド

### サーバー管理
```bash
# サーバー起動
./start-servers.sh

# サーバー停止
./stop-servers.sh

# 手動起動
npm run dev

# 個別起動
npm run start:backend   # バックエンドのみ
npm run start:frontend  # フロントエンドのみ
```

### データベース管理
```bash
# マイグレーション実行
cd backend && npm run migration:run

# マイグレーション取り消し
cd backend && npm run migration:revert

# 初期データ投入
cd backend && npm run db:seed

# データベースリセット
cd backend && npm run db:reset
```

### テスト実行
```bash
# 全テスト実行
npm run test

# カバレッジ付きテスト
npm run test:coverage

# テスト監視モード
npm run test:watch

# E2Eテスト
npm run test:e2e

# 品質チェック
npm run qa:full
```

### ビルド
```bash
# 開発ビルド
npm run build

# 本番ビルド
npm run build:prod
```

## 🔧 トラブルシューティング

### PostgreSQLに接続できない場合

1. **サービスが起動しているか確認**
   ```bash
   # Ubuntu/Debian
   sudo systemctl status postgresql
   
   # macOS
   brew services list | grep postgresql
   
   # 汎用的な確認
   pg_isready -h localhost -p 5432
   ```

2. **データベースが存在するか確認**
   ```bash
   psql -h localhost -U postgres -l
   ```

3. **認証設定の確認**
   ```bash
   # PostgreSQL設定ファイルの場所を確認
   psql -h localhost -U postgres -c "SHOW config_file;"
   ```

### ポートが使用中の場合

1. **使用中のプロセスを確認**
   ```bash
   # ポート3000を使用しているプロセス
   lsof -i :3000
   
   # ポート3001を使用しているプロセス
   lsof -i :3001
   ```

2. **プロセスを終了**
   ```bash
   # 特定のポートのプロセスを終了
   lsof -ti:3000 | xargs kill -9
   lsof -ti:3001 | xargs kill -9
   ```

### Node.jsのバージョン問題

1. **Node.jsバージョン確認**
   ```bash
   node --version
   npm --version
   ```

2. **nvmを使用したバージョン管理**
   ```bash
   # nvmのインストール（未インストールの場合）
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   
   # Node.js 18をインストール
   nvm install 18
   nvm use 18
   ```

### 依存関係の問題

1. **node_modulesをクリア**
   ```bash
   npm run clean:all
   npm run install:all
   ```

2. **キャッシュをクリア**
   ```bash
   npm cache clean --force
   ```

## 📊 ログとモニタリング

### ログファイルの確認
```bash
# バックエンドログ
tail -f backend.log

# フロントエンドログ
tail -f frontend.log

# リアルタイムログ監視
tail -f backend.log frontend.log
```

### データベースログ
```bash
# PostgreSQLログの場所（Ubuntu/Debian）
sudo tail -f /var/log/postgresql/postgresql-*.log

# macOS（Homebrew）
tail -f /usr/local/var/log/postgres.log
```

## 🔍 デバッグ

### バックエンドデバッグ
```bash
# デバッグモードで起動
cd backend && npm run start:debug
```

### フロントエンドデバッグ
- ブラウザの開発者ツールを使用
- React DevTools拡張機能を使用

### データベースデバッグ
```bash
# データベースに直接接続
psql -h localhost -U postgres -d ems_nestjs

# テーブル一覧
\dt

# テーブル構造確認
\d table_name
```

## 📚 参考資料

- [Node.js公式ドキュメント](https://nodejs.org/docs/)
- [PostgreSQL公式ドキュメント](https://www.postgresql.org/docs/)
- [NestJS公式ドキュメント](https://docs.nestjs.com/)
- [React公式ドキュメント](https://react.dev/)

## 💡 開発のベストプラクティス

1. **環境変数の管理**
   - `.env`ファイルは`.gitignore`に含まれています
   - 本番環境では異なる設定を使用してください

2. **データベースマイグレーション**
   - スキーマ変更時は必ずマイグレーションを作成
   - 本番環境への適用前にテスト環境で確認

3. **テスト駆動開発**
   - 新機能実装前にテストを作成
   - カバレッジ80%以上を目標

4. **コード品質**
   - ESLintとPrettierの設定に従う
   - コミット前に`npm run qa:full`を実行

5. **セキュリティ**
   - 定期的に`npm audit`を実行
   - 依存関係を最新に保つ