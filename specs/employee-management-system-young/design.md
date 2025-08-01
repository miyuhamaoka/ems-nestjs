# 設計書

## 概要

このドキュメントでは、若手エンジニアが80時間で実装可能な従業員管理システムの設計について説明します。システムは従業員の基本情報管理、部署管理、および簡易的な勤怠管理機能を提供します。

## アーキテクチャ

システムは以下の3層アーキテクチャで構成されます：

1. **プレゼンテーション層**：React.jsを使用したSPA（Single Page Application）
2. **ビジネスロジック層**：Node.js + Express.jsによるRESTful API
3. **データアクセス層**：PostgreSQLデータベース

```mermaid
graph TD
    Client[クライアント] --> Frontend[フロントエンド: React.js]
    Frontend --> API[バックエンド: Node.js + Express]
    API --> DB[データベース: PostgreSQL]
```

## コンポーネントとインターフェース

### バックエンド（Node.js + Express）

#### 主要コンポーネント

1. **認証コンポーネント**：ユーザー認証と権限管理を担当
2. **従業員管理コンポーネント**：従業員情報のCRUD操作を担当
3. **部署管理コンポーネント**：部署情報のCRUD操作と従業員の部署割り当てを担当
4. **勤怠管理コンポーネント**：勤怠記録の登録と検索を担当

#### APIエンドポイント

1. **認証API**
   - POST /api/auth/register - ユーザー登録
   - POST /api/auth/login - ログイン
   - POST /api/auth/logout - ログアウト

2. **従業員API**
   - GET /api/employees - 従業員一覧取得
   - GET /api/employees/:id - 特定従業員の詳細取得
   - POST /api/employees - 新規従業員登録
   - PUT /api/employees/:id - 従業員情報更新
   - DELETE /api/employees/:id - 従業員情報削除

3. **部署API**
   - GET /api/departments - 部署一覧取得
   - GET /api/departments/:id - 特定部署の詳細取得
   - GET /api/departments/:id/employees - 部署に所属する従業員一覧取得
   - POST /api/departments - 新規部署登録
   - PUT /api/departments/:id - 部署情報更新
   - DELETE /api/departments/:id - 部署情報削除
   - POST /api/departments/:id/employees - 従業員を部署に割り当て

4. **勤怠API**
   - GET /api/attendance - 勤怠記録一覧取得（フィルタリング可能）
   - GET /api/attendance/:id - 特定勤怠記録の詳細取得
   - POST /api/attendance/clock-in - 出勤記録
   - POST /api/attendance/clock-out - 退勤記録
   - GET /api/attendance/employee/:id - 特定従業員の勤怠記録取得

### フロントエンド（React.js）

#### 主要コンポーネント

1. **認証コンポーネント**：ログイン/登録フォーム
2. **従業員管理コンポーネント**：従業員一覧、詳細表示、登録/編集フォーム
3. **部署管理コンポーネント**：部署一覧、詳細表示、登録/編集フォーム
4. **勤怠管理コンポーネント**：勤怠記録、出勤/退勤ボタン、勤怠履歴表示

#### 画面構成

1. **ログイン/登録画面**
2. **ダッシュボード画面**
3. **従業員一覧/詳細画面**
4. **従業員登録/編集画面**
5. **部署一覧/詳細画面**
6. **部署登録/編集画面**
7. **勤怠記録画面**
8. **勤怠履歴画面**

## データモデル

### ユーザーモデル（User）

```
User {
  id: number (主キー)
  username: string (一意)
  password: string (ハッシュ化)
  role: string (admin/user)
  createdAt: datetime
  updatedAt: datetime
}
```

### 従業員モデル（Employee）

```
Employee {
  id: number (主キー)
  firstName: string
  lastName: string
  email: string (一意)
  phone: string
  address: string
  birthDate: date
  hireDate: date
  departmentId: number (外部キー)
  position: string
  isActive: boolean
  createdAt: datetime
  updatedAt: datetime
}
```

### 部署モデル（Department）

```
Department {
  id: number (主キー)
  name: string
  description: string
  createdAt: datetime
  updatedAt: datetime
}
```

### 勤怠モデル（Attendance）

```
Attendance {
  id: number (主キー)
  employeeId: number (外部キー)
  clockInTime: datetime
  clockOutTime: datetime
  date: date
  createdAt: datetime
  updatedAt: datetime
}
```

## エラー処理

1. **バリデーションエラー**：入力データが不正な場合、400 Bad Requestとエラーメッセージを返す
2. **認証エラー**：認証に失敗した場合、401 Unauthorizedを返す
3. **権限エラー**：権限がない操作を試みた場合、403 Forbiddenを返す
4. **リソース不在エラー**：要求されたリソースが存在しない場合、404 Not Foundを返す
5. **サーバーエラー**：サーバー側でエラーが発生した場合、500 Internal Server Errorを返す

## テスト戦略

1. **単体テスト**：Jest を使用して各コンポーネントの機能をテスト
2. **APIテスト**：Supertest を使用してAPIエンドポイントをテスト
3. **フロントエンドテスト**：React Testing Library を使用してUIコンポーネントをテスト

## セキュリティ対策

1. **認証**：JWT（JSON Web Token）を使用した認証
2. **パスワード**：bcrypt を使用したパスワードのハッシュ化
3. **入力検証**：すべてのユーザー入力に対する適切なバリデーション
4. **CORS設定**：適切なCORS（Cross-Origin Resource Sharing）ポリシーの実装