# 設計書 - 従業員管理システム（NestJS版）

## 概要

本設計書は、NestJS 10.x とReact 18.x を使用した包括的な従業員管理システム（EMS）のアーキテクチャと実装詳細を定義します。システムは、企業環境における従業員、部署、出勤追跡、ユーザー認証を管理するための、モダンでスケーラブルなソリューションを提供します。

### 設計原則
- **モジュラーアーキテクチャ**: NestJSのモジュールシステムを活用した疎結合設計
- **セキュリティファースト**: JWT認証、ロールベースアクセス制御、データ保護
- **スケーラビリティ**: ステートレス設計による水平スケーリング対応
- **保守性**: TypeScript strict mode、包括的テスト、明確な責任分離
- **ユーザビリティ**: レスポンシブUI、直感的なナビゲーション、適切なフィードバック

## アーキテクチャ

### システム全体構成

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │    │   NestJS API    │    │   PostgreSQL    │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   (Database)    │
│                 │    │                 │    │                 │
│ - React 18.x    │    │ - NestJS 10.x   │    │ - PostgreSQL    │
│ - TypeScript    │    │ - TypeScript    │    │   15.x          │
│ - Bootstrap 5.x │    │ - TypeORM 0.3.x │    │ - TypeORM       │
│ - Axios         │    │ - JWT + bcrypt  │    │   Migrations    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### バックエンドアーキテクチャ

NestJSのモジュラーアーキテクチャに基づく4つの主要モジュール：

```
src/
├── auth/                 # 認証・認可モジュール
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   ├── strategies/
│   │   ├── jwt.strategy.ts
│   │   └── local.strategy.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   └── dto/
├── employees/            # 従業員管理モジュール
│   ├── employees.controller.ts
│   ├── employees.service.ts
│   ├── employees.module.ts
│   └── dto/
├── departments/          # 部署管理モジュール
│   ├── departments.controller.ts
│   ├── departments.service.ts
│   ├── departments.module.ts
│   └── dto/
├── attendance/           # 出勤管理モジュール
│   ├── attendance.controller.ts
│   ├── attendance.service.ts
│   ├── attendance.module.ts
│   └── dto/
├── entities/             # データベースエンティティ
│   ├── user.entity.ts
│   ├── employee.entity.ts
│   ├── department.entity.ts
│   └── attendance.entity.ts
├── common/               # 共通機能
│   ├── decorators/
│   ├── filters/
│   ├── interceptors/
│   └── pipes/
└── config/               # 設定管理
    ├── database.config.ts
    └── jwt.config.ts
```

### フロントエンドアーキテクチャ

React 18.xベースのSPA構成：

```
src/
├── components/           # 再利用可能コンポーネント
│   ├── common/
│   │   ├── LoadingSpinner.js
│   │   ├── ErrorBoundary.js
│   │   └── Navbar.js
│   ├── employees/
│   │   ├── EmployeeList.js
│   │   ├── EmployeeForm.js
│   │   └── EmployeeDetail.js
│   ├── departments/
│   │   ├── DepartmentList.js
│   │   ├── DepartmentForm.js
│   │   └── DepartmentDetail.js
│   └── attendance/
│       ├── AttendanceForm.js
│       ├── AttendanceList.js
│       └── AttendanceStats.js
├── pages/                # ページコンポーネント
│   ├── Login.js
│   ├── Register.js
│   ├── Dashboard.js
│   ├── Employees.js
│   ├── Departments.js
│   └── Attendance.js
├── services/             # API通信・状態管理
│   ├── api.js
│   ├── authService.js
│   └── AuthContext.js
├── utils/                # ユーティリティ
│   ├── validation.js
│   ├── dateUtils.js
│   └── constants.js
└── hooks/                # カスタムフック
    ├── useAuth.js
    ├── useApi.js
    └── usePagination.js
```

## コンポーネントとインターフェース

### 認証・認可システム

#### JWT認証戦略
```typescript
// JWT設定
{
  algorithm: 'HS256',
  expiresIn: '24h',
  secret: process.env.JWT_SECRET
}

// トークンペイロード
interface JwtPayload {
  sub: number;        // ユーザーID
  email: string;      // メールアドレス
  role: UserRole;     // ユーザーロール
  iat: number;        // 発行時刻
  exp: number;        // 有効期限
}
```

**設計判断**: JWT選択理由
- ステートレス認証によるスケーラビリティ
- マイクロサービス間での認証情報共有が容易
- クライアントサイドでの認証状態管理が簡単

#### ロールベースアクセス制御（RBAC）
```typescript
enum UserRole {
  ADMIN = 'admin',
  USER = 'user'
}

// 権限マトリックス
const PERMISSIONS = {
  [UserRole.ADMIN]: [
    'employees:create', 'employees:read', 'employees:update', 'employees:delete',
    'departments:create', 'departments:read', 'departments:update', 'departments:delete',
    'attendance:read', 'attendance:update'
  ],
  [UserRole.USER]: [
    'attendance:own:read', 'attendance:own:update',
    'employees:own:read', 'departments:read'
  ]
};
```

### API設計

#### RESTful エンドポイント設計
```
認証関連:
POST   /auth/register     - ユーザー登録
POST   /auth/login        - ログイン
GET    /auth/profile      - プロフィール取得

従業員管理:
GET    /employees         - 従業員一覧（検索・フィルタ・ページネーション）
POST   /employees         - 従業員作成
GET    /employees/:id     - 従業員詳細
PUT    /employees/:id     - 従業員更新
DELETE /employees/:id     - 従業員削除

部署管理:
GET    /departments       - 部署一覧
POST   /departments       - 部署作成
GET    /departments/:id   - 部署詳細
PUT    /departments/:id   - 部署更新
DELETE /departments/:id   - 部署削除

出勤管理:
GET    /attendance        - 出勤記録一覧
POST   /attendance/clock-in    - 出勤記録
POST   /attendance/clock-out   - 退勤記録
GET    /attendance/stats       - 出勤統計
GET    /attendance/employee/:id - 従業員別出勤履歴
```

#### 統一レスポンス形式
```typescript
// 成功レスポンス
interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

// エラーレスポンス
interface ApiError {
  success: false;
  error: {
    statusCode: number;
    errorCode: string;
    message: string;
    timestamp: string;
    path: string;
    details?: any;
  };
}
```

**設計判断**: 統一レスポンス形式採用理由
- フロントエンドでの一貫したエラーハンドリング
- API仕様の明確化
- デバッグとログ分析の効率化

## データモデル

### エンティティ関係図（ERD）

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│      User       │    │    Employee     │    │   Department    │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ id (PK)         │    │ id (PK)         │    │ id (PK)         │
│ email (UNIQUE)  │    │ firstName       │    │ name (UNIQUE)   │
│ firstName       │    │ lastName        │    │ description     │
│ lastName        │    │ email (UNIQUE)  │    │ isActive        │
│ password        │    │ phone           │    │ createdAt       │
│ role            │    │ position        │    │ updatedAt       │
│ isActive        │    │ hireDate        │    └─────────────────┘
│ createdAt       │    │ salary          │             │
│ updatedAt       │    │ isActive        │             │
└─────────────────┘    │ departmentId(FK)│◄────────────┘
                       │ createdAt       │
                       │ updatedAt       │
                       └─────────────────┘
                                │
                                │ 1:N
                                ▼
                       ┌─────────────────┐
                       │   Attendance    │
                       ├─────────────────┤
                       │ id (PK)         │
                       │ employeeId (FK) │
                       │ date            │
                       │ clockIn         │
                       │ clockOut        │
                       │ status          │
                       │ hoursWorked     │
                       │ notes           │
                       │ createdAt       │
                       │ updatedAt       │
                       └─────────────────┘
```

### データベーススキーマ詳細

#### User エンティティ
```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  password: string; // bcrypt ハッシュ化

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Employee エンティティ
```typescript
@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;

  @Column()
  position: string;

  @Column({ type: 'date' })
  hireDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  salary: number;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Department, department => department.employees)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column()
  departmentId: number;

  @OneToMany(() => Attendance, attendance => attendance.employee)
  attendances: Attendance[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Department エンティティ
```typescript
@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Employee, employee => employee.department)
  employees: Employee[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Attendance エンティティ
```typescript
@Entity('attendance')
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, employee => employee.attendances)
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @Column()
  employeeId: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time', nullable: true })
  clockIn: string;

  @Column({ type: 'time', nullable: true })
  clockOut: string;

  @Column({ type: 'enum', enum: AttendanceStatus, default: AttendanceStatus.PRESENT })
  status: AttendanceStatus;

  @Column({ type: 'decimal', precision: 4, scale: 2, nullable: true })
  hoursWorked: number;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Index(['employeeId', 'date'], { unique: true })
  static employeeDateIndex: any;
}
```

**設計判断**: TypeORM選択理由
- TypeScriptとの優れた統合
- デコレーターベースの直感的なエンティティ定義
- マイグレーション機能による安全なスキーマ変更
- リレーション管理の自動化

### インデックス戦略

```sql
-- パフォーマンス最適化のためのインデックス
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_department_id ON employees(department_id);
CREATE INDEX idx_departments_name ON departments(name);
CREATE UNIQUE INDEX idx_attendance_employee_date ON attendance(employee_id, date);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_attendance_employee_id ON attendance(employee_id);
```

## エラーハンドリング

### 例外階層設計

```typescript
// カスタム例外クラス
export class BusinessException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus,
    errorCode: string,
    details?: any
  ) {
    super({
      statusCode,
      errorCode,
      message,
      timestamp: new Date().toISOString(),
      details
    }, statusCode);
  }
}

// 具体的な例外クラス
export class UserNotFoundException extends BusinessException {
  constructor(userId: number) {
    super(
      `User with ID ${userId} not found`,
      HttpStatus.NOT_FOUND,
      'USER_NOT_FOUND',
      { userId }
    );
  }
}

export class DuplicateEmailException extends BusinessException {
  constructor(email: string) {
    super(
      `Email ${email} is already in use`,
      HttpStatus.CONFLICT,
      'DUPLICATE_EMAIL',
      { email }
    );
  }
}
```

### グローバル例外フィルター

```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: any = {
      success: false,
      error: {
        statusCode: status,
        errorCode: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
        timestamp: new Date().toISOString(),
        path: request.url,
      }
    };

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object') {
        errorResponse.error = {
          ...errorResponse.error,
          ...exceptionResponse,
          statusCode: status
        };
      }
    }

    response.status(status).json(errorResponse);
  }
}
```

**設計判断**: 統一エラーハンドリング採用理由
- 一貫したエラーレスポンス形式
- デバッグ情報の構造化
- フロントエンドでの効率的なエラー処理

## テスト戦略

### テスト構成

```
テストピラミッド:
┌─────────────────────────────────┐
│        E2E Tests (5%)           │  ← 全体フロー検証
├─────────────────────────────────┤
│    Integration Tests (15%)      │  ← API・DB統合テスト
├─────────────────────────────────┤
│      Unit Tests (80%)           │  ← サービス・コンポーネント
└─────────────────────────────────┘
```

#### バックエンドテスト戦略

```typescript
// ユニットテスト例（AuthService）
describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  describe('validateUser', () => {
    it('should return user data when credentials are valid', async () => {
      // テスト実装
    });

    it('should return null when credentials are invalid', async () => {
      // テスト実装
    });
  });
});

// 統合テスト例（AuthController）
describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/login (POST)', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.access_token).toBeDefined();
      });
  });
});
```

#### フロントエンドテスト戦略

```javascript
// コンポーネントテスト例（EmployeeList）
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import EmployeeList from '../EmployeeList';
import { AuthContext } from '../../services/AuthContext';

const renderWithProviders = (component) => {
  const authValue = {
    user: { role: 'admin' },
    token: 'mock-token'
  };

  return render(
    <BrowserRouter>
      <AuthContext.Provider value={authValue}>
        {component}
      </AuthContext.Provider>
    </BrowserRouter>
  );
};

describe('EmployeeList', () => {
  it('should display employee list', async () => {
    renderWithProviders(<EmployeeList />);
    
    await waitFor(() => {
      expect(screen.getByText('従業員一覧')).toBeInTheDocument();
    });
  });

  it('should handle search functionality', async () => {
    // テスト実装
  });
});
```

### テストカバレッジ目標

- **バックエンド**: 80%以上（サービス層90%以上）
- **フロントエンド**: 70%以上（コンポーネント80%以上）
- **統合テスト**: 主要APIエンドポイント100%カバー

**設計判断**: テスト戦略選択理由
- Jest + React Testing Libraryによる効率的なテスト作成
- テストピラミッドによるバランスの取れたテスト構成
- CI/CDパイプラインでの自動テスト実行

## セキュリティ設計

### 認証・認可セキュリティ

#### パスワードセキュリティ
```typescript
// bcrypt設定
const SALT_ROUNDS = 10;

export class PasswordService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
```

#### JWT セキュリティ
```typescript
// JWT設定
export const jwtConfig = {
  secret: process.env.JWT_SECRET, // 256bit以上の強力な秘密鍵
  signOptions: {
    expiresIn: '24h',
    algorithm: 'HS256',
    issuer: 'ems-api',
    audience: 'ems-client'
  }
};
```

### データ保護

#### 入力検証・サニタイゼーション
```typescript
// DTOバリデーション例
export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  @Matches(/^[a-zA-Z\s]+$/, { message: 'First name must contain only letters' })
  firstName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsOptional()
  @Length(0, 500)
  @Transform(({ value }) => sanitizeHtml(value))
  notes?: string;
}
```

#### SQLインジェクション対策
- TypeORMによる自動エスケープ
- パラメータ化クエリの使用
- 動的クエリ構築時の厳格な検証

### セキュリティミドルウェア

```typescript
// セキュリティ設定
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// CORS設定
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

// レート制限
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15分
  max: 100, // リクエスト数制限
  message: 'Too many requests from this IP'
}));
```

**設計判断**: セキュリティ対策選択理由
- 多層防御によるセキュリティ強化
- 業界標準のセキュリティプラクティス採用
- OWASP Top 10対策の実装

## パフォーマンス最適化

### データベース最適化

#### クエリ最適化戦略
```typescript
// N+1問題の解決
@Injectable()
export class EmployeesService {
  async findAllWithDepartments(): Promise<Employee[]> {
    return this.employeeRepository.find({
      relations: ['department'], // eager loading
      where: { isActive: true }
    });
  }

  // ページネーション最適化
  async findWithPagination(page: number, limit: number) {
    const [employees, total] = await this.employeeRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['department'],
      order: { createdAt: 'DESC' }
    });

    return {
      data: employees,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}
```

#### 接続プール設定
```typescript
// データベース接続設定
export const databaseConfig = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  extra: {
    max: 20,        // 最大接続数
    min: 5,         // 最小接続数
    idle: 10000,    // アイドルタイムアウト
    acquire: 30000, // 接続取得タイムアウト
  }
};
```

### フロントエンド最適化

#### React最適化戦略
```javascript
// メモ化によるレンダリング最適化
const EmployeeList = React.memo(({ employees, onEdit, onDelete }) => {
  const memoizedEmployees = useMemo(() => {
    return employees.filter(emp => emp.isActive);
  }, [employees]);

  const handleEdit = useCallback((id) => {
    onEdit(id);
  }, [onEdit]);

  return (
    <div>
      {memoizedEmployees.map(employee => (
        <EmployeeCard 
          key={employee.id}
          employee={employee}
          onEdit={handleEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
});

// 遅延ローディング
const LazyEmployeeDetail = React.lazy(() => import('./EmployeeDetail'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <LazyEmployeeDetail />
    </Suspense>
  );
}
```

#### バンドル最適化
```javascript
// webpack設定（Create React App使用時はeject後）
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
      },
    },
  },
};
```

**設計判断**: パフォーマンス最適化戦略選択理由
- データベースレベルでの効率的なクエリ実行
- フロントエンドでの不要なレンダリング防止
- ネットワーク通信の最小化

## 運用・監視

### ヘルスチェック機能

```typescript
@Controller('health')
export class HealthController {
  constructor(
    @InjectConnection() private connection: Connection
  ) {}

  @Get()
  async check(): Promise<any> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version
    };
  }

  @Get('db')
  async checkDatabase(): Promise<any> {
    try {
      await this.connection.query('SELECT 1');
      return {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new ServiceUnavailableException('Database connection failed');
    }
  }
}
```

### ログ機能

```typescript
// 構造化ログ設定
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

const logger = WinstonModule.createLogger({
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      )
    }),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      )
    })
  ]
});
```

### 監視メトリクス

```typescript
// カスタムメトリクス収集
@Injectable()
export class MetricsService {
  private readonly requestCount = new Map<string, number>();
  private readonly responseTime = new Map<string, number[]>();

  recordRequest(endpoint: string, responseTime: number) {
    // リクエスト数カウント
    const count = this.requestCount.get(endpoint) || 0;
    this.requestCount.set(endpoint, count + 1);

    // レスポンス時間記録
    const times = this.responseTime.get(endpoint) || [];
    times.push(responseTime);
    this.responseTime.set(endpoint, times);
  }

  getMetrics() {
    const metrics = {};
    for (const [endpoint, count] of this.requestCount) {
      const times = this.responseTime.get(endpoint) || [];
      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      
      metrics[endpoint] = {
        requestCount: count,
        averageResponseTime: avgTime,
        maxResponseTime: Math.max(...times),
        minResponseTime: Math.min(...times)
      };
    }
    return metrics;
  }
}
```

**設計判断**: 運用・監視機能選択理由
- プロダクション環境での安定運用
- 問題の早期発見と対応
- パフォーマンス分析とボトルネック特定

この設計書は、要件定義書で定義された全ての機能要件を満たし、スケーラブルで保守性の高いシステムアーキテクチャを提供します。モジュラー設計により、将来的な機能拡張や技術スタックの変更にも柔軟に対応できる構成となっています。