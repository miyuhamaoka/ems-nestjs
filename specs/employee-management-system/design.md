# 設計書

## 概要

従業員管理システムは、組織内の人事管理プロセスを効率化するための包括的なソリューションです。本システムは、従業員情報の管理から組織構造、勤怠管理、給与計算、評価管理、入退社プロセス、研修管理、個人情報保護、そしてレポーティングまでをカバーします。

本設計書では、システムの技術的アーキテクチャ、コンポーネント構成、データモデル、インターフェース設計、およびセキュリティ対策について詳細に説明します。

## アーキテクチャ

システムは3層アーキテクチャを採用し、フロントエンド（React）、バックエンド（Java）、データベース（PostgreSQL）の各層で構成されます。

### 全体アーキテクチャ図

```mermaid
graph TD
    Client[クライアント/ブラウザ] --> FE[フロントエンド - React]
    FE --> API[API層 - Java/Spring Boot]
    API --> DB[(データベース - PostgreSQL)]
    API --> Auth[認証サービス]
    API --> FileStorage[ファイルストレージ]
    API --> Notification[通知サービス]
```

### フロントエンドアーキテクチャ

フロントエンドはReactを使用し、以下のような構成で実装します：

```mermaid
graph TD
    App[App] --> Router[Router]
    Router --> Auth[認証モジュール]
    Router --> Dashboard[ダッシュボード]
    Router --> EmployeeModule[従業員管理モジュール]
    Router --> OrgModule[組織管理モジュール]
    Router --> AttendanceModule[勤怠管理モジュール]
    Router --> PayrollModule[給与管理モジュール]
    Router --> EvaluationModule[評価管理モジュール]
    Router --> OnboardingModule[入退社管理モジュール]
    Router --> TrainingModule[研修管理モジュール]
    Router --> ReportModule[レポートモジュール]
    Router --> AdminModule[管理者モジュール]
    
    subgraph "共通コンポーネント"
    UIComponents[UIコンポーネント]
    StateManagement[状態管理 - Redux]
    APIClient[APIクライアント]
    end
```

### バックエンドアーキテクチャ

バックエンドはJava/Spring Bootを使用し、以下のような構成で実装します：

```mermaid
graph TD
    APIGateway[APIゲートウェイ] --> AuthService[認証・認可サービス]
    APIGateway --> EmployeeService[従業員サービス]
    APIGateway --> OrgService[組織サービス]
    APIGateway --> AttendanceService[勤怠サービス]
    APIGateway --> PayrollService[給与サービス]
    APIGateway --> EvaluationService[評価サービス]
    APIGateway --> OnboardingService[入退社サービス]
    APIGateway --> TrainingService[研修サービス]
    APIGateway --> ReportService[レポートサービス]
    APIGateway --> NotificationService[通知サービス]
    APIGateway --> FileService[ファイル管理サービス]
    
    subgraph "共通コンポーネント"
    Security[セキュリティ]
    Logging[ロギング]
    ErrorHandling[エラーハンドリング]
    Validation[バリデーション]
    end
```

## コンポーネントとインターフェース

### 1. 認証・認可コンポーネント

**責任：**
- ユーザー認証
- ロールベースのアクセス制御
- セッション管理
- パスワードポリシー管理

**インターフェース：**
```java
public interface AuthenticationService {
    AuthResponse authenticate(String username, String password);
    boolean validateToken(String token);
    void logout(String token);
    boolean changePassword(String userId, String oldPassword, String newPassword);
}

public interface AuthorizationService {
    boolean hasPermission(String userId, String resource, String action);
    List<String> getUserRoles(String userId);
    void assignRole(String userId, String roleId);
    void revokeRole(String userId, String roleId);
}
```

### 2. 従業員管理コンポーネント

**責任：**
- 従業員基本情報の管理
- 扶養者情報の管理
- 緊急連絡先の管理
- 通勤経路の管理
- 従業員検索と一覧表示

**インターフェース：**
```java
public interface EmployeeService {
    Employee createEmployee(EmployeeDTO employeeDTO);
    Employee updateEmployee(String employeeId, EmployeeDTO employeeDTO);
    Employee getEmployee(String employeeId);
    void deleteEmployee(String employeeId);
    List<Employee> searchEmployees(EmployeeSearchCriteria criteria);
    
    Dependent addDependent(String employeeId, DependentDTO dependentDTO);
    EmergencyContact addEmergencyContact(String employeeId, EmergencyContactDTO contactDTO);
    CommuteRoute updateCommuteRoute(String employeeId, CommuteRouteDTO routeDTO);
}
```

### 3. 組織管理コンポーネント

**責任：**
- 組織構造の管理
- 部署の管理
- 役職の管理
- 人員配置の管理
- 組織変更履歴の追跡

**インターフェース：**
```java
public interface OrganizationService {
    Department createDepartment(DepartmentDTO departmentDTO);
    Department updateDepartment(String departmentId, DepartmentDTO departmentDTO);
    void deleteDepartment(String departmentId);
    
    Position createPosition(PositionDTO positionDTO);
    Position updatePosition(String positionId, PositionDTO positionDTO);
    
    void assignEmployeeToDepartment(String employeeId, String departmentId, Date effectiveDate);
    void assignManager(String departmentId, String managerId, Date effectiveDate);
    
    OrganizationChart getOrganizationChart(Date asOfDate);
    List<OrganizationChange> getOrganizationChangeHistory(Date fromDate, Date toDate);
}
```

### 4. 勤怠管理コンポーネント

**責任：**
- 出退勤記録の管理
- 休暇申請と承認
- 残業時間の計算
- 勤怠ルールの適用
- 勤怠レポートの生成

**インターフェース：**
```java
public interface AttendanceService {
    TimeRecord clockIn(String employeeId, Date timestamp);
    TimeRecord clockOut(String employeeId, Date timestamp);
    
    LeaveRequest createLeaveRequest(LeaveRequestDTO requestDTO);
    LeaveRequest approveLeaveRequest(String requestId, String approverId);
    LeaveRequest rejectLeaveRequest(String requestId, String approverId, String reason);
    
    List<TimeRecord> getEmployeeTimeRecords(String employeeId, Date fromDate, Date toDate);
    OvertimeReport calculateOvertime(String employeeId, Date fromDate, Date toDate);
    AttendanceSummary generateAttendanceSummary(String employeeId, Date fromDate, Date toDate);
}
```

### 5. 給与管理コンポーネント

**責任：**
- 給与計算
- 給与履歴の管理
- 賞与計算
- 手当と控除の管理
- 給与レポートの生成

**インターフェース：**
```java
public interface PayrollService {
    Salary updateSalary(String employeeId, SalaryDTO salaryDTO);
    Bonus calculateBonus(String employeeId, BonusCriteria criteria);
    
    Allowance addAllowance(String employeeId, AllowanceDTO allowanceDTO);
    Deduction addDeduction(String employeeId, DeductionDTO deductionDTO);
    
    PayrollRecord generatePayroll(String employeeId, Date payPeriodStart, Date payPeriodEnd);
    List<PayrollRecord> getPayrollHistory(String employeeId, Date fromDate, Date toDate);
    
    PayrollSummary generatePayrollSummary(DepartmentCriteria criteria, Date fromDate, Date toDate);
}
```

### 6. 評価管理コンポーネント

**責任：**
- 評価サイクルの管理
- 評価フォームの管理
- 評価プロセスの実行
- スキルと資格の管理
- 評価履歴の管理

**インターフェース：**
```java
public interface EvaluationService {
    EvaluationCycle createEvaluationCycle(EvaluationCycleDTO cycleDTO);
    EvaluationForm createEvaluationForm(EvaluationFormDTO formDTO);
    
    Evaluation startEvaluation(String employeeId, String evaluatorId, String formId);
    Evaluation submitEvaluation(String evaluationId, EvaluationDataDTO dataDTO);
    
    Skill addSkill(String employeeId, SkillDTO skillDTO);
    Certification addCertification(String employeeId, CertificationDTO certDTO);
    
    List<Evaluation> getEvaluationHistory(String employeeId);
    List<Employee> findEmployeesBySkills(List<String> skillIds);
}
```

### 7. 入退社管理コンポーネント

**責任：**
- 入社プロセスの管理
- 退職プロセスの管理
- 必要書類の管理
- 業務引継ぎの追跡
- 契約書の管理

**インターフェース：**
```java
public interface OnboardingService {
    OnboardingProcess startOnboarding(String employeeId);
    OnboardingTask completeOnboardingTask(String taskId, String completedBy);
    List<OnboardingTask> getOnboardingTasks(String employeeId);
    
    OffboardingProcess startOffboarding(String employeeId, Date lastWorkingDay);
    OffboardingTask completeOffboardingTask(String taskId, String completedBy);
    List<OffboardingTask> getOffboardingTasks(String employeeId);
    
    Document uploadDocument(String employeeId, DocumentType type, MultipartFile file);
    List<Document> getEmployeeDocuments(String employeeId);
}
```

### 8. 研修管理コンポーネント

**責任：**
- 研修プログラムの管理
- 研修参加の管理
- 研修成績の管理
- キャリアパスの管理
- 研修予算の管理

**インターフェース：**
```java
public interface TrainingService {
    TrainingProgram createTrainingProgram(TrainingProgramDTO programDTO);
    TrainingSession scheduleTrainingSession(TrainingSessionDTO sessionDTO);
    
    Enrollment enrollEmployee(String employeeId, String sessionId);
    Attendance recordAttendance(String enrollmentId, AttendanceStatus status);
    
    TrainingResult recordTrainingResult(String enrollmentId, TrainingResultDTO resultDTO);
    List<TrainingRecord> getEmployeeTrainingHistory(String employeeId);
    
    CareerPath createCareerPath(String employeeId, CareerPathDTO pathDTO);
    BudgetAllocation allocateTrainingBudget(BudgetAllocationDTO allocationDTO);
}
```

### 9. レポート・ダッシュボードコンポーネント

**責任：**
- ダッシュボードの生成
- カスタムレポートの作成
- データ分析
- データエクスポート
- グラフと可視化

**インターフェース：**
```java
public interface ReportService {
    Dashboard generateDashboard(DashboardCriteria criteria);
    Report generateReport(ReportTemplate template, ReportCriteria criteria);
    
    List<ReportTemplate> getAvailableReportTemplates();
    ReportTemplate createReportTemplate(ReportTemplateDTO templateDTO);
    
    byte[] exportReport(String reportId, ExportFormat format);
    AnalyticsResult performAnalytics(AnalyticsCriteria criteria);
}
```

## データモデル

### 主要エンティティ

#### 1. 従業員（Employee）

```
Employee {
    id: UUID (PK)
    employeeNumber: String (Unique)
    firstName: String
    lastName: String
    email: String
    phoneNumber: String
    address: Address (Embedded)
    birthDate: Date
    gender: Enum
    hireDate: Date
    employmentType: Enum (正社員、契約社員、パートタイム等)
    status: Enum (在職中、休職中、退職等)
    departmentId: UUID (FK)
    positionId: UUID (FK)
    managerId: UUID (FK, Self-reference)
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 2. 部署（Department）

```
Department {
    id: UUID (PK)
    name: String
    code: String (Unique)
    description: String
    parentDepartmentId: UUID (FK, Self-reference)
    managerId: UUID (FK -> Employee)
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 3. 役職（Position）

```
Position {
    id: UUID (PK)
    name: String
    code: String (Unique)
    description: String
    level: Integer
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 4. 扶養者（Dependent）

```
Dependent {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    firstName: String
    lastName: String
    relationship: Enum
    birthDate: Date
    isFinancialDependent: Boolean
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 5. 勤怠記録（TimeRecord）

```
TimeRecord {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    recordDate: Date
    clockInTime: Timestamp
    clockOutTime: Timestamp
    breakDuration: Integer (分)
    workDuration: Integer (分)
    overtimeDuration: Integer (分)
    status: Enum (通常、遅刻、早退等)
    notes: String
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 6. 休暇申請（LeaveRequest）

```
LeaveRequest {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    leaveType: Enum (年次有給、病気、特別休暇等)
    startDate: Date
    endDate: Date
    duration: Float (日数)
    reason: String
    status: Enum (申請中、承認済、却下等)
    approverId: UUID (FK -> Employee)
    approvedAt: Timestamp
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 7. 給与（Salary）

```
Salary {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    baseSalary: Decimal
    effectiveDate: Date
    endDate: Date
    currency: String
    paymentFrequency: Enum (月次、週次等)
    reason: String
    approvedBy: UUID (FK -> Employee)
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 8. 評価（Evaluation）

```
Evaluation {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    evaluatorId: UUID (FK -> Employee)
    cycleId: UUID (FK -> EvaluationCycle)
    formId: UUID (FK -> EvaluationForm)
    overallRating: Decimal
    submissionDate: Date
    status: Enum (下書き、提出済、確定等)
    comments: String
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 9. スキル（Skill）

```
Skill {
    id: UUID (PK)
    name: String
    category: String
    description: String
    createdAt: Timestamp
    updatedAt: Timestamp
}

EmployeeSkill {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    skillId: UUID (FK -> Skill)
    proficiencyLevel: Enum (初級、中級、上級等)
    acquiredDate: Date
    verifiedBy: UUID (FK -> Employee)
    verifiedAt: Timestamp
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 10. 研修プログラム（TrainingProgram）

```
TrainingProgram {
    id: UUID (PK)
    name: String
    description: String
    category: String
    durationHours: Integer
    cost: Decimal
    provider: String
    status: Enum (アクティブ、非アクティブ等)
    createdAt: Timestamp
    updatedAt: Timestamp
}

TrainingSession {
    id: UUID (PK)
    programId: UUID (FK -> TrainingProgram)
    startDate: Date
    endDate: Date
    location: String
    instructor: String
    maxParticipants: Integer
    status: Enum (予定、進行中、完了等)
    createdAt: Timestamp
    updatedAt: Timestamp
}

Enrollment {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    sessionId: UUID (FK -> TrainingSession)
    status: Enum (登録済、参加済、完了等)
    completionDate: Date
    score: Decimal
    certificate: String
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 11. 入退社プロセス（OnboardingOffboarding）

```
OnboardingProcess {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    startDate: Date
    targetCompletionDate: Date
    status: Enum (進行中、完了等)
    createdAt: Timestamp
    updatedAt: Timestamp
}

OnboardingTask {
    id: UUID (PK)
    processId: UUID (FK -> OnboardingProcess)
    name: String
    description: String
    category: String
    dueDate: Date
    assignedTo: UUID (FK -> Employee)
    status: Enum (未着手、進行中、完了等)
    completedBy: UUID (FK -> Employee)
    completedAt: Timestamp
    createdAt: Timestamp
    updatedAt: Timestamp
}

OffboardingProcess {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    startDate: Date
    lastWorkingDay: Date
    reason: Enum (退職、解雇、契約満了等)
    status: Enum (進行中、完了等)
    createdAt: Timestamp
    updatedAt: Timestamp
}

OffboardingTask {
    id: UUID (PK)
    processId: UUID (FK -> OffboardingProcess)
    name: String
    description: String
    category: String
    dueDate: Date
    assignedTo: UUID (FK -> Employee)
    status: Enum (未着手、進行中、完了等)
    completedBy: UUID (FK -> Employee)
    completedAt: Timestamp
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

#### 12. 文書（Document）

```
Document {
    id: UUID (PK)
    employeeId: UUID (FK -> Employee)
    type: Enum (契約書、証明書、ID等)
    title: String
    description: String
    filePath: String
    fileSize: Long
    mimeType: String
    uploadedBy: UUID (FK -> Employee)
    expiryDate: Date
    isConfidential: Boolean
    createdAt: Timestamp
    updatedAt: Timestamp
}
```

### データベース関係図

```mermaid
erDiagram
    Employee ||--o{ Dependent : has
    Employee ||--o{ EmergencyContact : has
    Employee ||--o{ TimeRecord : logs
    Employee ||--o{ LeaveRequest : submits
    Employee ||--o{ Salary : receives
    Employee ||--o{ EmployeeSkill : possesses
    Employee ||--o{ Document : owns
    Employee ||--o{ Enrollment : participates
    
    Department ||--o{ Employee : employs
    Department ||--o{ Department : contains
    
    Position ||--o{ Employee : holds
    
    LeaveRequest ||--o| Employee : approvedBy
    
    Evaluation }|--|| Employee : evaluates
    Evaluation }|--|| Employee : evaluatedBy
    Evaluation }|--|| EvaluationCycle : partOf
    Evaluation }|--|| EvaluationForm : uses
    
    EmployeeSkill }|--|| Skill : references
    
    TrainingProgram ||--o{ TrainingSession : schedules
    TrainingSession ||--o{ Enrollment : contains
    
    OnboardingProcess ||--o{ OnboardingTask : includes
    OnboardingProcess ||--|| Employee : onboards
    
    OffboardingProcess ||--o{ OffboardingTask : includes
    OffboardingProcess ||--|| Employee : offboards
```

## エラーハンドリング

システムは以下のエラーハンドリング戦略を実装します：

1. **グローバルエラーハンドラー**
   - すべての例外を捕捉し、適切なHTTPステータスコードとエラーメッセージを返す
   - クライアントエラー（400系）とサーバーエラー（500系）を明確に区別

2. **バリデーションエラー**
   - 入力データのバリデーションエラーを詳細に報告
   - フィールドごとのエラーメッセージを提供

3. **ビジネスロジックエラー**
   - ビジネスルール違反に関する明確なエラーメッセージ
   - エラーコードとエラー解決のためのガイダンスを提供

4. **データベースエラー**
   - データベース操作エラーを適切に処理
   - 一意性制約違反などの一般的なエラーに対する特別な処理

5. **認証・認可エラー**
   - 認証失敗と認可不足を明確に区別
   - セキュリティ上の理由から詳細情報の漏洩を防止

6. **ロギング戦略**
   - すべてのエラーを適切なログレベルで記録
   - 重大なエラーに対するアラート通知の設定

## テスト戦略

システムの品質を確保するために、以下のテスト戦略を採用します：

1. **単体テスト**
   - 各サービスとコンポーネントの機能をテスト
   - モックとスタブを使用して依存関係を分離
   - JUnitとMockitoを使用

2. **統合テスト**
   - コンポーネント間の相互作用をテスト
   - 実際のデータベースとの統合をテスト
   - Spring Boot Test Frameworkを使用

3. **APIテスト**
   - RESTエンドポイントの機能をテスト
   - リクエスト/レスポンスの検証
   - Postman/RestAssuredを使用

4. **フロントエンドテスト**
   - UIコンポーネントのレンダリングテスト
   - ユーザーインタラクションのシミュレーション
   - Jest/React Testing Libraryを使用

5. **エンドツーエンドテスト**
   - 主要なユーザーフローの検証
   - 実際のブラウザ環境でのテスト
   - Cypress/Seleniumを使用

6. **パフォーマンステスト**
   - 負荷テストと耐久性テスト
   - レスポンスタイムとスループットの測定
   - JMeterを使用

7. **セキュリティテスト**
   - 脆弱性スキャン
   - 認証・認可メカニズムのテスト
   - OWASP ZAPを使用

## セキュリティ対策

システムは以下のセキュリティ対策を実装します：

1. **認証と認可**
   - JWT（JSON Web Token）ベースの認証
   - ロールベースのアクセス制御（RBAC）
   - 多要素認証（MFA）のサポート

2. **データ保護**
   - 保存データの暗号化（特にマイナンバーなどの機密情報）
   - 転送中のデータの暗号化（HTTPS）
   - データマスキングと匿名化

3. **セッション管理**
   - 安全なセッション作成と無効化
   - セッションタイムアウトの実装
   - 同時ログインの制限

4. **入力バリデーション**
   - すべてのユーザー入力の厳格な検証
   - SQLインジェクションとXSS攻撃の防止
   - CSRFトークンの使用

5. **監査とロギング**
   - セキュリティイベントの包括的なロギング
   - 機密データへのアクセスの監査
   - 不審なアクティビティの検出と警告

6. **コンプライアンス**
   - 個人情報保護法への準拠
   - マイナンバー法への準拠
   - 定期的なセキュリティ評価と監査

## デプロイメント戦略

システムは以下のデプロイメント戦略を採用します：

1. **環境**
   - 開発環境
   - テスト環境
   - ステージング環境
   - 本番環境

2. **コンテナ化**
   - Dockerを使用したアプリケーションのコンテナ化
   - Kubernetes/Docker Swarmによるオーケストレーション

3. **CI/CD**
   - Jenkins/GitLab CIによる継続的インテグレーション
   - 自動テストと品質ゲート
   - 自動デプロイメントパイプライン

4. **モニタリングと運用**
   - アプリケーションパフォーマンスのモニタリング
   - ログ集約と分析
   - アラートと通知の設定

5. **バックアップと災害復旧**
   - 定期的なデータバックアップ
   - 障害復旧計画
   - 高可用性の構成