# 設計書

## 概要

このドキュメントでは、Java + Spring Bootを使用した従業員管理システム（簡略版）の設計について説明します。システムは従業員の基本情報管理、部署管理、および簡易的な勤怠管理機能を提供します。

## アーキテクチャ

システムは以下のレイヤードアーキテクチャで構成されます：

1. **プレゼンテーション層**：Spring MVC REST Controllers
2. **ビジネスロジック層**：Service層（@Service）
3. **データアクセス層**：Repository層（Spring Data JPA）
4. **データベース層**：PostgreSQL

```mermaid
graph TD
    Client[クライアント] --> Controller[Controller層: REST API]
    Controller --> Service[Service層: ビジネスロジック]
    Service --> Repository[Repository層: データアクセス]
    Repository --> DB[データベース: PostgreSQL]
    
    subgraph "Spring Boot Application"
        Controller
        Service
        Repository
    end
```

## 技術スタック

### バックエンド
- **Java 17+**：プログラミング言語
- **Spring Boot 3.x**：アプリケーションフレームワーク
- **Spring Security**：認証・認可
- **Spring Data JPA**：データアクセス
- **PostgreSQL**：データベース
- **JWT**：認証トークン
- **BCrypt**：パスワードハッシュ化
- **Swagger/OpenAPI 3**：API仕様書
- **Maven**：ビルドツール

### 開発・テスト
- **JUnit 5**：単体テスト
- **Mockito**：モックフレームワーク
- **TestContainers**：統合テスト
- **H2 Database**：テスト用インメモリDB

## プロジェクト構造

```
src/
├── main/
│   ├── java/
│   │   └── com/
│   │       └── company/
│   │           └── employee/
│   │               ├── EmployeeManagementApplication.java
│   │               ├── config/
│   │               │   ├── SecurityConfig.java
│   │               │   ├── JwtConfig.java
│   │               │   └── SwaggerConfig.java
│   │               ├── controller/
│   │               │   ├── AuthController.java
│   │               │   ├── EmployeeController.java
│   │               │   ├── DepartmentController.java
│   │               │   └── AttendanceController.java
│   │               ├── service/
│   │               │   ├── AuthService.java
│   │               │   ├── EmployeeService.java
│   │               │   ├── DepartmentService.java
│   │               │   └── AttendanceService.java
│   │               ├── repository/
│   │               │   ├── UserRepository.java
│   │               │   ├── EmployeeRepository.java
│   │               │   ├── DepartmentRepository.java
│   │               │   └── AttendanceRepository.java
│   │               ├── entity/
│   │               │   ├── User.java
│   │               │   ├── Employee.java
│   │               │   ├── Department.java
│   │               │   └── Attendance.java
│   │               ├── dto/
│   │               │   ├── request/
│   │               │   └── response/
│   │               ├── security/
│   │               │   ├── JwtAuthenticationFilter.java
│   │               │   ├── JwtTokenProvider.java
│   │               │   └── UserDetailsServiceImpl.java
│   │               └── exception/
│   │                   ├── GlobalExceptionHandler.java
│   │                   └── CustomExceptions.java
│   └── resources/
│       ├── application.yml
│       ├── application-dev.yml
│       └── application-prod.yml
└── test/
    └── java/
        └── com/
            └── company/
                └── employee/
                    ├── controller/
                    ├── service/
                    └── repository/
```

## コンポーネント設計

### Entity層

#### User Entity
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    @Enumerated(EnumType.STRING)
    private Role role;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
```

#### Employee Entity
```java
@Entity
@Table(name = "employees")
public class Employee {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String firstName;
    
    @Column(nullable = false)
    private String lastName;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    private String phone;
    private String address;
    private LocalDate birthDate;
    private LocalDate hireDate;
    private String position;
    
    @Column(nullable = false)
    private Boolean isActive = true;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;
    
    @OneToMany(mappedBy = "employee", cascade = CascadeType.ALL)
    private List<Attendance> attendances;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
```

#### Department Entity
```java
@Entity
@Table(name = "departments")
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String name;
    
    private String description;
    
    @OneToMany(mappedBy = "department", cascade = CascadeType.ALL)
    private List<Employee> employees;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
```

#### Attendance Entity
```java
@Entity
@Table(name = "attendances")
public class Attendance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;
    
    @Column(nullable = false)
    private LocalDate date;
    
    private LocalTime clockInTime;
    private LocalTime clockOutTime;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
```

### Repository層

Spring Data JPAを使用したリポジトリインターフェース：

```java
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    List<Employee> findByIsActiveTrue();
    List<Employee> findByDepartmentId(Long departmentId);
    Optional<Employee> findByEmailAndIsActiveTrue(String email);
    Page<Employee> findByFirstNameContainingOrLastNameContaining(
        String firstName, String lastName, Pageable pageable);
}

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    Optional<Department> findByName(String name);
}

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByEmployeeIdAndDateBetween(
        Long employeeId, LocalDate startDate, LocalDate endDate);
    Optional<Attendance> findByEmployeeIdAndDate(Long employeeId, LocalDate date);
}
```

### Service層

ビジネスロジックを担当するサービスクラス：

```java
@Service
@Transactional
public class EmployeeService {
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    public Page<EmployeeResponseDto> getAllEmployees(Pageable pageable) {
        return employeeRepository.findByIsActiveTrue(pageable)
            .map(this::convertToDto);
    }
    
    public EmployeeResponseDto createEmployee(CreateEmployeeRequestDto request) {
        Employee employee = new Employee();
        // マッピング処理
        return convertToDto(employeeRepository.save(employee));
    }
    
    // その他のビジネスロジック
}
```

### Controller層

REST APIエンドポイントを提供するコントローラー：

```java
@RestController
@RequestMapping("/api/employees")
@Validated
public class EmployeeController {
    
    @Autowired
    private EmployeeService employeeService;
    
    @GetMapping
    public ResponseEntity<Page<EmployeeResponseDto>> getAllEmployees(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(employeeService.getAllEmployees(pageable));
    }
    
    @PostMapping
    public ResponseEntity<EmployeeResponseDto> createEmployee(
            @Valid @RequestBody CreateEmployeeRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(employeeService.createEmployee(request));
    }
    
    // その他のエンドポイント
}
```

## APIエンドポイント設計

### 認証API
- `POST /api/auth/login` - ログイン
- `POST /api/auth/logout` - ログアウト
- `GET /api/auth/me` - 現在のユーザー情報取得

### 従業員API
- `GET /api/employees` - 従業員一覧取得（ページネーション対応）
- `GET /api/employees/{id}` - 特定従業員の詳細取得
- `POST /api/employees` - 新規従業員登録
- `PUT /api/employees/{id}` - 従業員情報更新
- `DELETE /api/employees/{id}` - 従業員削除（論理削除）

### 部署API
- `GET /api/departments` - 部署一覧取得
- `GET /api/departments/{id}` - 特定部署の詳細取得
- `GET /api/departments/{id}/employees` - 部署所属従業員一覧取得
- `POST /api/departments` - 新規部署登録
- `PUT /api/departments/{id}` - 部署情報更新
- `DELETE /api/departments/{id}` - 部署削除

### 勤怠API
- `GET /api/attendance` - 勤怠記録一覧取得
- `GET /api/attendance/employee/{employeeId}` - 特定従業員の勤怠記録取得
- `POST /api/attendance/clock-in` - 出勤記録
- `POST /api/attendance/clock-out` - 退勤記録

## セキュリティ設計

### 認証・認可
- **JWT（JSON Web Token）**を使用した認証
- **Spring Security**による認可制御
- **BCrypt**によるパスワードハッシュ化

### セキュリティ設定
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf().disable()
            .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

## エラーハンドリング

### グローバル例外ハンドラー
```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(ValidationException ex) {
        return ResponseEntity.badRequest()
            .body(new ErrorResponse("VALIDATION_ERROR", ex.getMessage()));
    }
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFoundException(ResourceNotFoundException ex) {
        return ResponseEntity.notFound()
            .body(new ErrorResponse("RESOURCE_NOT_FOUND", ex.getMessage()));
    }
    
    // その他の例外ハンドリング
}
```

## テスト戦略

### 単体テスト
- **JUnit 5**と**Mockito**を使用
- Service層とController層の単体テスト
- カバレッジ80%以上を目標

### 統合テスト
- **TestContainers**を使用したデータベース統合テスト
- **@SpringBootTest**を使用したアプリケーション統合テスト

### APIテスト
- **MockMvc**を使用したREST APIテスト
- **TestRestTemplate**を使用したE2Eテスト

## 設定管理

### application.yml
```yaml
spring:
  application:
    name: employee-management-system
  
  datasource:
    url: jdbc:postgresql://localhost:5432/employee_management
    username: ${DB_USERNAME:postgres}
    password: ${DB_PASSWORD:password}
    driver-class-name: org.postgresql.Driver
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
  
  security:
    jwt:
      secret: ${JWT_SECRET:your-secret-key}
      expiration: 86400000 # 24 hours

logging:
  level:
    com.company.employee: DEBUG
    org.springframework.security: DEBUG

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
```

## パフォーマンス考慮事項

1. **データベース最適化**
   - 適切なインデックスの設定
   - N+1問題の回避（@EntityGraphの使用）
   - ページネーションの実装

2. **キャッシュ戦略**
   - Spring Cacheによる部署情報のキャッシュ
   - Redis使用を検討（必要に応じて）

3. **API最適化**
   - DTOによるデータ転送の最適化
   - 不要なフィールドの除外

## 監視・ログ

1. **ログ設定**
   - Logbackによる構造化ログ
   - 適切なログレベルの設定

2. **メトリクス**
   - Spring Boot Actuatorによるヘルスチェック
   - アプリケーションメトリクスの収集

3. **エラー追跡**
   - 例外の適切なログ出力
   - エラー発生時の詳細情報記録