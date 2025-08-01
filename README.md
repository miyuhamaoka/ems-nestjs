# Employee Management System (NestJS版)

従業員管理システムのNestJS + React実装版です。

## 🎯 開発チャレンジ課題

**⚠️ 重要: このプロジェクトは学習目的の開発課題です**

現在のシステムには**意図的に未完成の機能やバグ**が含まれています。あなたの任務は、これらの問題を特定し、修正して完全に動作するシステムを完成させることです。

### 📋 課題概要
- **対象レベル**: 中級〜上級エンジニア
- **推定作業時間**: 8-12時間
- **主な修正箇所**: 出勤管理、検索機能、認証、バリデーション、エラーハンドリング

### 🚨 修正が必要な主要課題
1. **出勤管理機能の実装不備** - 重複チェック、バリデーション、月次レポート
2. **従業員検索機能のバグ** - 部分一致検索、ページネーション、ソート
3. **認証状態管理の不備** - トークン管理、エラーハンドリング、クリーンアップ
4. **部署管理のバリデーション不備** - 重複チェック、削除時の従業員チェック
5. **エラーハンドリングの改善** - UI改善、リトライ機能

詳細な課題内容は以下のファイルを参照してください：
- 📖 **[CHALLENGE.md](./CHALLENGE.md)** - 課題の概要と進め方
- 🔧 **[CHALLENGE_TASKS.md](./CHALLENGE_TASKS.md)** - 具体的な修正箇所と解決方法

## 🚀 機能概要

### 認証・認可
- JWT認証によるセキュアなログイン
- ロールベースアクセス制御（管理者/一般ユーザー）
- パスワードハッシュ化（bcrypt）

### 従業員管理
- 従業員情報のCRUD操作
- 検索・フィルタリング・ソート機能
- ページネーション対応
- 部署との関連付け

### 部署管理
- 部署情報の管理
- 従業員の部署割り当て
- 部署別統計表示

### 出勤管理
- 出勤・退勤記録
- 勤務時間の自動計算
- 出勤履歴の検索・表示
- 統計情報の表示

### ダッシュボード
- 管理者向け：システム全体の統計
- ユーザー向け：個人の出勤統計とプロフィール

## 🛠 技術スタック

### バックエンド
- **Framework**: NestJS 10.x
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT + Passport
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, Rate Limiting, Input Sanitization

### フロントエンド
- **Framework**: React 18.x
- **Language**: JavaScript (ES6+)
- **UI Library**: Bootstrap 5
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **State Management**: React Context API

### 開発・運用
- **Testing**: Jest, React Testing Library
- **Code Quality**: ESLint, Prettier
- **Process Management**: PM2
- **Containerization**: Docker
- **CI/CD**: GitHub Actions (設定例あり)

## 📋 前提条件

- Node.js 18.0.0以上
- npm 9.0.0以上
- PostgreSQL 13以上
- Git

## 🚀 クイックスタート

### 前提条件
- Node.js 18.0.0以上
- npm 9.0.0以上
- PostgreSQL 13以上（ローカルインストール）

### 1. リポジトリのクローン
```bash
git clone https://github.com/your-org/employee-management-system-nestjs.git
cd ems-nestjs
```

### 2. データベースのセットアップ
```bash
# PostgreSQLデータベースの自動セットアップ
./setup-database.sh
```

### 3. 依存関係のインストール
```bash
# 全ての依存関係をインストール
npm run install:all
```

### 4. アプリケーションの起動
```bash
# 簡単起動（推奨）
./start-servers.sh

# または手動起動
npm run dev

# 個別起動する場合
npm run start:backend  # http://localhost:3001
npm run start:frontend # http://localhost:3000
```

### 5. アプリケーションの停止
```bash
# サーバーを停止
./stop-servers.sh

# または Ctrl+C で停止
```

### 📋 利用可能なURL
- 📱 **フロントエンド**: http://localhost:3000
- 🔧 **バックエンドAPI**: http://localhost:3001
- 📚 **API仕様書**: http://localhost:3001/api-docs
- ❤️ **ヘルスチェック**: http://localhost:3001/health

## 📚 API仕様書

アプリケーション起動後、以下のURLでSwagger UIにアクセスできます：
- 開発環境: http://localhost:3001/api
- 本番環境: https://your-domain.com/api

### 主要エンドポイント

#### 認証
- `POST /auth/register` - ユーザー登録
- `POST /auth/login` - ログイン
- `GET /auth/profile` - プロフィール取得

#### 従業員管理
- `GET /employees/search` - 従業員検索
- `POST /employees` - 従業員作成
- `GET /employees/:id` - 従業員詳細取得
- `PUT /employees/:id` - 従業員更新
- `DELETE /employees/:id` - 従業員削除

#### 部署管理
- `GET /departments` - 部署一覧取得
- `POST /departments` - 部署作成
- `GET /departments/:id` - 部署詳細取得
- `PUT /departments/:id` - 部署更新
- `DELETE /departments/:id` - 部署削除

#### 出勤管理
- `GET /attendance/search` - 出勤記録検索
- `POST /attendance` - 出勤記録作成
- `POST /attendance/clock-in` - 出勤
- `POST /attendance/clock-out` - 退勤

#### ヘルスチェック
- `GET /health` - 総合ヘルスチェック
- `GET /health/ready` - Readiness Probe
- `GET /health/live` - Liveness Probe
- `GET /health/metrics` - メトリクス

## 🧪 テスト

### 全テスト実行
```bash
npm run test
```

### カバレッジ付きテスト
```bash
npm run test:coverage
```

### ウォッチモード
```bash
npm run test:watch
```

### 個別テスト
```bash
# バックエンドのみ
npm run test:backend

# フロントエンドのみ
npm run test:frontend
```

## 🔧 開発

### コード品質チェック
```bash
# Lint + Format + Test
npm run precommit

# 個別実行
npm run lint        # ESLint実行
npm run format      # Prettier実行
npm run lint:check  # Lintチェックのみ
npm run format:check # Formatチェックのみ
```

### データベース操作
```bash
# マイグレーション作成
cd backend && npm run migration:generate -- -n CreateUserTable

# マイグレーション実行
npm run db:migrate

# マイグレーション取り消し
npm run db:migrate:revert

# データベースリセット
npm run db:reset
```

### セキュリティ
```bash
# 脆弱性チェック
npm run security:audit

# 脆弱性修正
npm run security:fix
```

## 🐳 Docker

### イメージビルド
```bash
npm run docker:build
```

### コンテナ起動
```bash
npm run docker:run
```

### Docker Compose
```bash
# 起動
docker-compose up -d

# 停止
npm run docker:down
```

## 📁 プロジェクト構造

```
ems-nestjs/
├── backend/                 # NestJSバックエンド
│   ├── src/
│   │   ├── auth/           # 認証モジュール
│   │   ├── employees/      # 従業員管理モジュール
│   │   ├── departments/    # 部署管理モジュール
│   │   ├── attendance/     # 出勤管理モジュール
│   │   ├── common/         # 共通モジュール
│   │   └── config/         # 設定ファイル
│   ├── test/               # E2Eテスト
│   └── migrations/         # データベースマイグレーション
├── frontend/               # Reactフロントエンド
│   ├── src/
│   │   ├── components/     # 再利用可能コンポーネント
│   │   ├── pages/          # ページコンポーネント
│   │   ├── contexts/       # React Context
│   │   ├── hooks/          # カスタムフック
│   │   └── utils/          # ユーティリティ
│   └── public/             # 静的ファイル
├── docs/                   # ドキュメント
├── docker-compose.yml      # Docker Compose設定
└── README.md              # このファイル
```

## 🔒 セキュリティ

### 実装済みセキュリティ機能
- JWT認証とリフレッシュトークン
- パスワードハッシュ化（bcrypt、salt rounds: 10）
- 入力値サニタイゼーション
- SQLインジェクション対策
- XSS対策
- CSRF対策
- レート制限
- セキュリティヘッダー（Helmet）
- 環境変数による機密情報管理

### セキュリティベストプラクティス
- 定期的な依存関係の更新
- セキュリティ監査の実行
- 最小権限の原則
- ログ監視とアラート

## 📊 パフォーマンス

### 最適化機能
- データベースインデックス
- クエリ最適化
- 接続プール設定
- フロントエンドコード分割
- APIレスポンスキャッシュ
- 画像最適化

### 監視
- ヘルスチェックエンドポイント
- メトリクス収集
- 構造化ログ
- パフォーマンス測定

## 🚀 デプロイ

### 本番環境設定
1. 環境変数の設定
2. データベースマイグレーション
3. アプリケーションビルド
4. プロセス管理（PM2）

### 推奨デプロイ環境
- **クラウド**: AWS, GCP, Azure
- **コンテナ**: Docker + Kubernetes
- **データベース**: Amazon RDS, Google Cloud SQL
- **CDN**: CloudFront, CloudFlare

## 🤝 コントリビューション

1. フォークを作成
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

### 開発ガイドライン
- TypeScript/ESLintルールに従う
- テストを書く（カバレッジ80%以上）
- コミットメッセージは明確に
- ドキュメントを更新

## 📝 ライセンス

このプロジェクトはMITライセンスの下で公開されています。詳細は[LICENSE](LICENSE)ファイルを参照してください。

## 📞 サポート

- **Issues**: [GitHub Issues](https://github.com/your-org/employee-management-system-nestjs/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/employee-management-system-nestjs/discussions)
- **Email**: support@your-domain.com

## 📈 ロードマップ

### v1.1.0 (予定)
- [ ] 多言語対応（i18n）
- [ ] ダークモード対応
- [ ] モバイルアプリ（React Native）
- [ ] レポート機能強化

### v1.2.0 (予定)
- [ ] リアルタイム通知
- [ ] ファイルアップロード機能
- [ ] 高度な権限管理
- [ ] 監査ログ機能

---

**開発チーム**: Employee Management System Team  
**最終更新**: 2023年12月  
**バージョン**: 1.0.0