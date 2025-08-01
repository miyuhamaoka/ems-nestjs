# 詳細設計書 - 従業員管理システム（NestJS版）

## 1. 概要

本ドキュメントは「従業員管理システム（NestJS版）」の詳細設計書です。基本設計書を基に、クラス設計、メソッド仕様、状態遷移、エラーハンドリングポリシーを定義します。

## 2. クラス設計

### 2.1 バックエンドクラス設計

#### 2.1.1 AuthService クラス

**責任**: ユーザー認証・認可の管理

**メソッド仕様**:

| メソッド名 | 引数 | 戻り値 | 例外 | 処理概要 |
|-----------|------|--------|------|----------|
| `register()` | `RegisterDto` | `Promise<AuthResponse>` | `ConflictException`, `ValidationException` | 新規ユーザー登録、パスワードハッシュ化、JWTトークン生成 |
| `login()` | `LoginDto` | `Promise<AuthResponse>` | `UnauthorizedException`, `ValidationException` | ログイン認証、JWTトークン生成 |
| `validateUser()` | `email: string, password: string` | `Promise<User \| null>` | なし | ユーザー認証情報の検証 |
| `generateToken()` | `user: User` | `string` | なし | JWTトークンの生成 |

**状態管理**: ステートレス（JWTトークンベース）

#### 2.1.2 EmployeesService クラス

**責任**: 従業員データの管理

**メソッド仕様**:

| メソッド名 | 引数 | 戻り値 | 例外 | 処理概要 |
|-----------|------|--------|------|----------|
| `create()` | `CreateEmployeeDto` | `Promise<Employee>` | `ConflictException`, `ValidationException`, `NotFoundException` | 従業員新規作成、メール重複チェック、部署存在確認 |
| `findAll()` | `SearchEmployeeDto` | `Promise<PaginatedResult<Employee>>` | `ValidationException` | 従業員一覧取得、検索・フィルタリング・ページネーション |
| `findOne()` | `id: number` | `Promise<Employee>` | `NotFoundException` | 従業員詳細取得、関連データ（部署・出勤履歴）含む |
| `update()` | `id: number, UpdateEmployeeDto` | `Promise<Employee>` | `NotFoundException`, `ConflictException`, `ValidationException` | 従業員情報更新、メール重複チェック |
| `remove()` | `id: number` | `Promise<void>` | `NotFoundException`, `ConflictException` | 従業員論理削除、出勤記録存在チェック |
| `search()` | `query: string, filters: SearchFilters` | `Promise<Employee[]>` | `ValidationException` | 名前・メールによる検索 |

**ビジネスルール**:
- メールアドレスの一意性保証
- 部署削除時の従業員チェック
- 論理削除による履歴保持

#### 2.1.3 DepartmentsService クラス

**責任**: 部署データの管理

**メソッド仕様**:

| メソッド名 | 引数 | 戻り値 | 例外 | 処理概要 |
|-----------|------|--------|------|----------|
| `create()` | `CreateDepartmentDto` | `Promise<Department>` | `ConflictException`, `ValidationException` | 部署新規作成、名前重複チェック |
| `findAll()` | なし | `Promise<Department[]>` | なし | 部署一覧取得、所属従業員数含む |
| `findOne()` | `id: number` | `Promise<Department>` | `NotFoundException` | 部署詳細取得、所属従業員一覧含む |
| `update()` | `id: number, UpdateDepartmentDto` | `Promise<Department>` | `NotFoundException`, `ConflictException` | 部署情報更新、名前重複チェック |
| `remove()` | `id: number` | `Promise<void>` | `NotFoundException`, `ConflictException` | 部署削除、所属従業員存在チェック |
| `getEmployeeCount()` | `id: number` | `Promise<number>` | `NotFoundException` | 部署別従業員数取得 |

#### 2.1.4 AttendanceService クラス

**責任**: 出勤データの管理

**メソッド仕様**:

| メソッド名 | 引数 | 戻り値 | 例外 | 処理概要 |
|-----------|------|--------|------|----------|
| `clockIn()` | `ClockInDto` | `Promise<Attendance>` | `ConflictException`, `NotFoundException` | 出勤記録、重複チェック、従業員存在確認 |
| `clockOut()` | `ClockOutDto` | `Promise<Attendance>` | `NotFoundException`, `ConflictException` | 退勤記録、出勤記録存在確認、勤務時間計算 |
| `findByEmployee()` | `employeeId: number, dateRange: DateRange` | `Promise<Attendance[]>` | `NotFoundException` | 従業員別出勤履歴取得 |
| `findByDate()` | `date: Date` | `Promise<Attendance[]>` | なし | 日付別出勤一覧取得 |
| `calculateWorkingHours()` | `clockIn: Time, clockOut: Time` | `number` | `ValidationException` | 勤務時間計算 |
| `getMonthlyStats()` | `employeeId: number, month: string` | `Promise<AttendanceStats>` | `NotFoundException` | 月次出勤統計取得 |

### 2.2 フロントエンドコンポーネント設計

#### 2.2.1 AuthContext

**責任**: 認証状態の管理

**状態**:
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}
```

**メソッド**:
- `login(credentials: LoginCredentials): Promise<void>`
- `logout(): void`
- `register(userData: RegisterData): Promise<void>`
- `refreshToken(): Promise<void>`

#### 2.2.2 EmployeeList コンポーネント

**Props**:
```typescript
interface EmployeeListProps {
  employees: Employee[];
  loading: boolean;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onSearch: (query: string) => void;
}
```

**状態管理**:
- 検索クエリ
- ソート設定
- ページネーション状態

## 3. 状態遷移図

### 3.1 ユーザー認証フロー

```mermaid
stateDiagram-v2
    [*] --> 未認証
    未認証 --> ログイン中 : ログイン要求
    未認証 --> 登録中 : 新規登録要求
    
    ログイン中 --> 認証済み : 認証成功
    ログイン中 --> 未認証 : 認証失敗
    
    登録中 --> 認証済み : 登録成功
    登録中 --> 未認証 : 登録失敗
    
    認証済み --> 未認証 : ログアウト
    認証済み --> 未認証 : トークン期限切れ
    
    認証済み : ダッシュボード表示
    認証済み : 各機能へのアクセス可能
```

### 3.2 出勤打刻フロー

```mermaid
stateDiagram-v2
    [*] --> 未出勤
    未出勤 --> 出勤処理中 : 出勤ボタン押下
    出勤処理中 --> 出勤中 : 出勤記録成功
    出勤処理中 --> 未出勤 : 出勤記録失敗
    
    出勤中 --> 退勤処理中 : 退勤ボタン押下
    退勤処理中 --> 退勤済み : 退勤記録成功
    退勤処理中 --> 出勤中 : 退勤記録失敗
    
    退勤済み --> [*]
    
    出勤中 : 退勤ボタン表示
    出勤中 : 勤務時間リアルタイム表示
```

### 3.3 従業員管理フロー

```mermaid
stateDiagram-v2
    [*] --> 一覧表示
    一覧表示 --> 検索中 : 検索実行
    一覧表示 --> 詳細表示 : 詳細ボタン押下
    一覧表示 --> 新規作成 : 新規作成ボタン押下
    
    検索中 --> 一覧表示 : 検索完了
    
    詳細表示 --> 編集中 : 編集ボタン押下
    詳細表示 --> 一覧表示 : 戻るボタン押下
    
    新規作成 --> 一覧表示 : 作成完了/キャンセル
    編集中 --> 詳細表示 : 更新完了/キャンセル
    
    編集中 : バリデーション実行
    編集中 : 保存前確認
```

## 4. シーケンス図

### 4.1 ユーザー登録シーケンス

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: 登録フォーム入力
    F->>F: クライアント側バリデーション
    F->>B: POST /auth/register
    B->>B: サーバー側バリデーション
    B->>DB: メール重複チェック
    DB-->>B: 結果返却
    
    alt メール重複なし
        B->>B: パスワードハッシュ化
        B->>DB: ユーザー作成
        DB-->>B: ユーザー情報返却
        B->>B: JWTトークン生成
        B-->>F: 201 Created + トークン
        F->>F: 認証状態更新
        F-->>U: ダッシュボードへリダイレクト
    else メール重複あり
        B-->>F: 409 Conflict
        F-->>U: エラーメッセージ表示
    end
```

### 4.2 出勤打刻シーケンス

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: 出勤ボタン押下
    F->>F: ローディング状態表示
    F->>B: POST /attendance/clock-in
    B->>B: 認証チェック
    B->>DB: 当日出勤記録チェック
    DB-->>B: 結果返却
    
    alt 未出勤
        B->>DB: 出勤記録作成
        DB-->>B: 出勤記録返却
        B-->>F: 201 Created + 出勤記録
        F->>F: UI状態更新（退勤ボタン表示）
        F-->>U: 出勤完了メッセージ
    else 既出勤
        B-->>F: 409 Conflict
        F-->>U: 既に出勤済みエラー
    end
```

### 4.3 従業員検索シーケンス

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: 検索条件入力
    F->>F: デバウンス処理（300ms）
    F->>B: GET /employees/search?query=xxx
    B->>B: クエリパラメータ検証
    B->>DB: 検索クエリ実行
    DB-->>B: 検索結果返却
    B-->>F: 200 OK + 従業員一覧
    F->>F: 一覧表示更新
    F-->>U: 検索結果表示
```

## 5. エラーハンドリング詳細設計

### 5.1 エラーコード体系

| エラーコード | HTTPステータス | 説明 | ユーザー表示メッセージ |
|-------------|---------------|------|---------------------|
| AUTH_001 | 401 | 認証失敗 | メールアドレスまたはパスワードが正しくありません |
| AUTH_002 | 401 | トークン無効 | セッションが期限切れです。再度ログインしてください |
| AUTH_003 | 403 | 権限不足 | この操作を実行する権限がありません |
| VALIDATION_001 | 400 | 必須項目未入力 | {項目名}は必須項目です |
| VALIDATION_002 | 400 | 形式エラー | {項目名}の形式が正しくありません |
| VALIDATION_003 | 400 | 文字数制限 | {項目名}は{最大文字数}文字以内で入力してください |
| CONFLICT_001 | 409 | メール重複 | このメールアドレスは既に使用されています |
| CONFLICT_002 | 409 | 部署名重複 | この部署名は既に存在します |
| CONFLICT_003 | 409 | 出勤記録重複 | 本日は既に出勤記録があります |
| NOT_FOUND_001 | 404 | 従業員未発見 | 指定された従業員が見つかりません |
| NOT_FOUND_002 | 404 | 部署未発見 | 指定された部署が見つかりません |
| BUSINESS_001 | 400 | 部署削除不可 | 従業員が所属している部署は削除できません |
| BUSINESS_002 | 400 | 退勤前出勤なし | 出勤記録がないため退勤できません |

### 5.2 エラーハンドリングポリシー

#### 5.2.1 バックエンドエラーレスポンス形式

```typescript
interface ErrorResponse {
  statusCode: number;
  errorCode: string;
  message: string;
  details?: string[];
  timestamp: string;
  path: string;
}
```

**例**:
```json
{
  "statusCode": 409,
  "errorCode": "CONFLICT_001",
  "message": "このメールアドレスは既に使用されています",
  "timestamp": "2024-02-01T12:00:00.000Z",
  "path": "/employees"
}
```

#### 5.2.2 フロントエンドエラー表示戦略

| エラー種別 | 表示方法 | 表示時間 | リトライ戦略 |
|-----------|----------|----------|-------------|
| 認証エラー | モーダルダイアログ | 手動閉じるまで | ログイン画面へリダイレクト |
| バリデーションエラー | フォーム下部にインライン表示 | 入力修正まで | なし |
| 権限エラー | トーストメッセージ | 5秒 | なし |
| ネットワークエラー | トーストメッセージ + リトライボタン | 手動閉じるまで | 手動リトライ |
| サーバーエラー | エラーページ | - | ページリロード |

#### 5.2.3 フォームバリデーション表示方針

**リアルタイムバリデーション**:
- フォーカス離脱時（onBlur）に実行
- エラー時は該当フィールドを赤枠表示
- エラーメッセージをフィールド下部に表示

**サブミット時バリデーション**:
- 全項目の検証を実行
- 最初のエラー項目にフォーカス移動
- エラーサマリーをフォーム上部に表示

## 6. データフロー設計

### 6.1 認証データフロー

```mermaid
flowchart TD
    A[ログインフォーム] --> B[AuthContext.login()]
    B --> C[API: POST /auth/login]
    C --> D{認証成功?}
    D -->|Yes| E[トークン保存]
    D -->|No| F[エラー表示]
    E --> G[ユーザー情報更新]
    G --> H[ダッシュボードへ遷移]
    F --> A
```

### 6.2 従業員管理データフロー

```mermaid
flowchart TD
    A[従業員一覧画面] --> B[検索条件変更]
    B --> C[API: GET /employees/search]
    C --> D[従業員データ取得]
    D --> E[一覧表示更新]
    
    A --> F[新規作成ボタン]
    F --> G[従業員作成フォーム]
    G --> H[API: POST /employees]
    H --> I{作成成功?}
    I -->|Yes| J[成功メッセージ]
    I -->|No| K[エラー表示]
    J --> A
    K --> G
```

### 6.3 出勤管理データフロー

```mermaid
flowchart TD
    A[出勤管理画面] --> B[現在時刻表示]
    B --> C[出勤状態チェック]
    C --> D{出勤済み?}
    D -->|No| E[出勤ボタン表示]
    D -->|Yes| F[退勤ボタン表示]
    
    E --> G[出勤ボタン押下]
    G --> H[API: POST /attendance/clock-in]
    H --> I[出勤記録作成]
    I --> J[UI状態更新]
    
    F --> K[退勤ボタン押下]
    K --> L[API: POST /attendance/clock-out]
    L --> M[勤務時間計算]
    M --> N[UI状態更新]
```

## 7. 画面状態管理設計

### 7.1 画面状態定義

#### 7.1.1 従業員一覧画面状態

```typescript
interface EmployeeListState {
  employees: Employee[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  filters: {
    departmentId: number | null;
    position: string;
  };
  pagination: {
    currentPage: number;
    itemsPerPage: number;
    totalItems: number;
  };
  sorting: {
    field: string;
    order: 'ASC' | 'DESC';
  };
}
```

#### 7.1.2 出勤管理画面状態

```typescript
interface AttendanceState {
  currentTime: Date;
  todayAttendance: Attendance | null;
  attendanceStatus: 'not_clocked_in' | 'clocked_in' | 'clocked_out';
  loading: boolean;
  error: string | null;
  workingHours: number;
}
```

### 7.2 状態変更トリガー

| 画面 | トリガー | 状態変更 | 副作用 |
|------|----------|----------|--------|
| 従業員一覧 | 検索実行 | loading: true → employees更新 | API呼び出し |
| 従業員一覧 | ページ変更 | currentPage更新 | API呼び出し |
| 従業員一覧 | ソート変更 | sorting更新 | API呼び出し |
| 出勤管理 | 出勤ボタン押下 | loading: true → attendanceStatus更新 | API呼び出し |
| 出勤管理 | 時刻更新 | currentTime更新 | 1秒間隔 |

## 8. セキュリティ設計詳細

### 8.1 認証・認可方式

#### 8.1.1 JWT認証フロー
- ログイン時にJWTトークンを発行
- トークンはHTTPヘッダーで送信
- サーバー側でトークンの有効性を検証
- トークン有効期限は24時間

#### 8.1.2 権限制御方式
- ロールベースアクセス制御（RBAC）を採用
- USER/ADMINの2段階権限
- エンドポイント単位での権限チェック

### 8.2 入力検証方式

#### 8.2.1 検証レイヤー
- フロントエンド: リアルタイムバリデーション
- バックエンド: DTOによる型安全な検証
- データベース: 制約による最終検証

#### 8.2.2 検証項目
- 必須項目チェック
- データ型・形式チェック
- 文字数・範囲チェック
- 一意性チェック

### 8.3 セキュリティ対策

#### 8.3.1 基本対策
- パスワードハッシュ化（bcrypt）
- SQLインジェクション対策（TypeORM）
- XSS対策（入力サニタイゼーション）
- CSRF対策（SameSite Cookie）

#### 8.3.2 通信セキュリティ
- HTTPS通信の強制
- CORS設定による制限
- セキュリティヘッダーの設定

## 9. 開発環境設定

### 9.1 ローカル開発環境

#### 9.1.1 必要なソフトウェア
- **Node.js**: 18.x以上
- **npm**: 9.x以上
- **PostgreSQL**: 15.x（またはSQLite for 開発）
- **Git**: バージョン管理

#### 9.1.2 環境変数設定
```bash
# 開発環境用 .env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=employee_management_dev
JWT_SECRET=your-development-secret-key
CORS_ORIGIN=http://localhost:3000
```

### 9.2 パフォーマンス要件

#### 9.2.1 データベース最適化
- ページネーション実装による大量データ対応
- 検索頻度の高いカラムへのインデックス設定
- N+1問題回避のためのeager loading使用

#### 9.2.2 フロントエンド最適化
- 不要な再レンダリング防止
- 計算結果のメモ化
- 動的インポートによるコード分割

## 10. 技術仕様

### 10.1 開発技術スタック

#### 10.1.1 バックエンド
- **フレームワーク**: NestJS 10.x
- **言語**: TypeScript 5.x
- **ORM**: TypeORM 0.3.x
- **データベース**: PostgreSQL 15.x
- **認証**: JWT + bcrypt

#### 10.1.2 フロントエンド
- **ライブラリ**: React 18.x
- **ルーティング**: React Router 6.x
- **HTTP通信**: Axios 1.x
- **UIフレームワーク**: Bootstrap 5.x

### 10.2 アーキテクチャ原則

#### 10.2.1 設計原則
- 単一責任の原則（SRP）
- 依存性逆転の原則（DIP）
- レイヤードアーキテクチャの採用
- RESTful API設計

#### 10.2.2 コーディング規約
- TypeScript strict mode使用
- ESLint/Prettierによるコード品質管理
- 統一されたネーミング規則
- 適切なコメント記述