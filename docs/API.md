# API仕様書

Employee Management System API v1.0.0

## 概要

このAPIは従業員管理システムのバックエンドサービスを提供します。RESTful APIとして設計され、JSON形式でデータを送受信します。

### ベースURL
- 開発環境: `http://localhost:3001`
- 本番環境: `https://your-domain.com`

### 認証
JWT (JSON Web Token) を使用した Bearer Token 認証を採用しています。

```
Authorization: Bearer <your-jwt-token>
```

### レスポンス形式
すべてのAPIレスポンスは以下の統一形式を使用します：

#### 成功レスポンス
```json
{
  "success": true,
  "data": {
    // レスポンスデータ
  },
  "message": "操作が成功しました"
}
```

#### エラーレスポンス
```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "errorCode": "VALIDATION_ERROR",
    "message": "バリデーションエラーが発生しました",
    "details": ["具体的なエラー内容"],
    "timestamp": "2023-12-01T10:00:00.000Z",
    "path": "/api/endpoint"
  }
}
```

## 認証エンドポイント

### POST /auth/register
新規ユーザーを登録します。

#### リクエスト
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "太郎",
  "lastName": "田中",
  "role": "user"
}
```

#### レスポンス (201)
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "太郎",
      "lastName": "田中",
      "role": "user",
      "isActive": true,
      "createdAt": "2023-12-01T10:00:00.000Z",
      "updatedAt": "2023-12-01T10:00:00.000Z"
    }
  }
}
```

### POST /auth/login
ユーザーログインを行います。

#### リクエスト
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "太郎",
      "lastName": "田中",
      "role": "user",
      "isActive": true
    }
  }
}
```

### GET /auth/profile
認証済みユーザーのプロフィールを取得します。

#### ヘッダー
```
Authorization: Bearer <token>
```

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "太郎",
    "lastName": "田中",
    "role": "user",
    "isActive": true,
    "createdAt": "2023-12-01T10:00:00.000Z",
    "updatedAt": "2023-12-01T10:00:00.000Z"
  }
}
```

## 従業員管理エンドポイント

### GET /employees/search
従業員を検索します。

#### クエリパラメータ
- `search` (string, optional): 名前・メールでの検索
- `departmentId` (number, optional): 部署IDでフィルタ
- `position` (string, optional): 職位でフィルタ
- `isActive` (boolean, optional): アクティブ状態でフィルタ (default: true)
- `page` (number, optional): ページ番号 (default: 1)
- `limit` (number, optional): 1ページあたりの件数 (default: 10, max: 100)
- `sortBy` (string, optional): ソートフィールド (default: firstName)
- `sortOrder` (string, optional): ソート順 ASC/DESC (default: ASC)

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "firstName": "太郎",
        "lastName": "田中",
        "email": "taro.tanaka@example.com",
        "phone": "090-1234-5678",
        "position": "エンジニア",
        "hireDate": "2023-01-15",
        "salary": 5000000,
        "isActive": true,
        "department": {
          "id": 1,
          "name": "開発部",
          "description": "ソフトウェア開発部門"
        },
        "createdAt": "2023-01-15T09:00:00.000Z",
        "updatedAt": "2023-01-15T09:00:00.000Z"
      }
    ],
    "meta": {
      "currentPage": 1,
      "itemsPerPage": 10,
      "totalItems": 25,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}
```

### POST /employees
新しい従業員を作成します。

#### リクエスト
```json
{
  "firstName": "花子",
  "lastName": "佐藤",
  "email": "hanako.sato@example.com",
  "phone": "090-9876-5432",
  "position": "デザイナー",
  "hireDate": "2023-12-01",
  "salary": 4500000,
  "departmentId": 2
}
```

#### レスポンス (201)
```json
{
  "success": true,
  "data": {
    "id": 2,
    "firstName": "花子",
    "lastName": "佐藤",
    "email": "hanako.sato@example.com",
    "phone": "090-9876-5432",
    "position": "デザイナー",
    "hireDate": "2023-12-01",
    "salary": 4500000,
    "isActive": true,
    "department": {
      "id": 2,
      "name": "デザイン部",
      "description": "UI/UXデザイン部門"
    },
    "createdAt": "2023-12-01T10:00:00.000Z",
    "updatedAt": "2023-12-01T10:00:00.000Z"
  }
}
```

### GET /employees/:id
特定の従業員の詳細を取得します。

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "firstName": "太郎",
    "lastName": "田中",
    "email": "taro.tanaka@example.com",
    "phone": "090-1234-5678",
    "position": "エンジニア",
    "hireDate": "2023-01-15",
    "salary": 5000000,
    "isActive": true,
    "department": {
      "id": 1,
      "name": "開発部",
      "description": "ソフトウェア開発部門"
    },
    "createdAt": "2023-01-15T09:00:00.000Z",
    "updatedAt": "2023-01-15T09:00:00.000Z"
  }
}
```

### PUT /employees/:id
従業員情報を更新します。

#### リクエスト
```json
{
  "firstName": "太郎",
  "lastName": "田中",
  "position": "シニアエンジニア",
  "salary": 5500000
}
```

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "firstName": "太郎",
    "lastName": "田中",
    "email": "taro.tanaka@example.com",
    "phone": "090-1234-5678",
    "position": "シニアエンジニア",
    "hireDate": "2023-01-15",
    "salary": 5500000,
    "isActive": true,
    "department": {
      "id": 1,
      "name": "開発部",
      "description": "ソフトウェア開発部門"
    },
    "updatedAt": "2023-12-01T10:00:00.000Z"
  }
}
```

### DELETE /employees/:id
従業員を削除します（論理削除）。

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "message": "従業員が正常に削除されました",
    "employeeId": 1
  }
}
```

## 部署管理エンドポイント

### GET /departments
部署一覧を取得します。

#### レスポンス (200)
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "開発部",
      "description": "ソフトウェア開発部門",
      "isActive": true,
      "employeeCount": 5,
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

### POST /departments
新しい部署を作成します。

#### リクエスト
```json
{
  "name": "マーケティング部",
  "description": "マーケティング・広報部門"
}
```

### GET /departments/:id
特定の部署の詳細を取得します。

### PUT /departments/:id
部署情報を更新します。

### DELETE /departments/:id
部署を削除します。

## 出勤管理エンドポイント

### GET /attendance/search
出勤記録を検索します。

#### クエリパラメータ
- `employeeId` (number, optional): 従業員IDでフィルタ
- `startDate` (string, optional): 開始日 (YYYY-MM-DD)
- `endDate` (string, optional): 終了日 (YYYY-MM-DD)
- `status` (string, optional): 出勤ステータス
- `page` (number, optional): ページ番号
- `limit` (number, optional): 1ページあたりの件数
- `sortBy` (string, optional): ソートフィールド
- `sortOrder` (string, optional): ソート順

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "employee": {
          "id": 1,
          "firstName": "太郎",
          "lastName": "田中",
          "email": "taro.tanaka@example.com",
          "position": "エンジニア"
        },
        "date": "2023-12-01",
        "clockIn": "09:00",
        "clockOut": "18:00",
        "status": "PRESENT",
        "hoursWorked": 8.0,
        "notes": "通常勤務",
        "createdAt": "2023-12-01T09:00:00.000Z",
        "updatedAt": "2023-12-01T18:00:00.000Z"
      }
    ],
    "meta": {
      "currentPage": 1,
      "itemsPerPage": 10,
      "totalItems": 20,
      "totalPages": 2,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}
```

### POST /attendance
出勤記録を作成します。

#### リクエスト
```json
{
  "employeeId": 1,
  "date": "2023-12-01",
  "clockIn": "09:00",
  "clockOut": "18:00",
  "status": "PRESENT",
  "notes": "通常勤務"
}
```

### POST /attendance/clock-in
出勤を記録します。

#### リクエスト
```json
{
  "employeeId": 1,
  "notes": "早めに出勤"
}
```

### POST /attendance/clock-out
退勤を記録します。

#### リクエスト
```json
{
  "employeeId": 1,
  "notes": "作業完了"
}
```

## ヘルスチェックエンドポイント

### GET /health
システムの総合ヘルスチェックを行います。

#### レスポンス (200)
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2023-12-01T10:00:00.000Z",
    "uptime": 3600,
    "memory": {
      "rss": 50331648,
      "heapTotal": 20971520,
      "heapUsed": 15728640,
      "external": 1048576
    },
    "database": {
      "status": "connected",
      "responseTime": 5
    },
    "environment": "development",
    "version": "1.0.0",
    "dependencies": {
      "node": "v18.17.0",
      "npm": "9.6.7"
    }
  }
}
```

### GET /health/ready
Readiness Probe（Kubernetes用）

### GET /health/live
Liveness Probe（Kubernetes用）

### GET /health/metrics
基本的なメトリクスを取得します。

## エラーコード

| コード | 説明 |
|--------|------|
| VALIDATION_ERROR | バリデーションエラー |
| UNAUTHORIZED | 認証エラー |
| FORBIDDEN | 認可エラー |
| NOT_FOUND | リソースが見つからない |
| DUPLICATE_EMAIL | メールアドレスが重複 |
| INVALID_CREDENTIALS | 認証情報が無効 |
| DATABASE_ERROR | データベースエラー |
| INTERNAL_SERVER_ERROR | 内部サーバーエラー |

## レート制限

APIには以下のレート制限が適用されます：
- 一般的なエンドポイント: 100リクエスト/分
- 認証エンドポイント: 10リクエスト/分

制限に達した場合、HTTP 429 (Too Many Requests) が返されます。

## バージョニング

現在のAPIバージョンは v1.0.0 です。将来的な変更に備えて、以下の方針でバージョン管理を行います：

- メジャーバージョン: 破壊的変更
- マイナーバージョン: 後方互換性のある機能追加
- パッチバージョン: バグフィックス

## サポート

API仕様に関する質問やサポートが必要な場合は、以下にお問い合わせください：
- GitHub Issues: https://github.com/your-org/employee-management-system-nestjs/issues
- Email: api-support@your-domain.com