# Detailed Design Document - Employee Management System (NestJS Version)

## 1. Overview

This document is the **detailed design specification** for the "Employee Management System (NestJS Version)". It provides concrete specifications at the implementation level based on the basic design document (basic_design.md).

## 2. Technology Stack Details

### 2.1 Backend Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18.x | JavaScript runtime environment |
| NestJS | 10.x | Web application framework |
| TypeScript | 5.x | Type-safe development language |
| TypeORM | 0.3.x | ORM (Object-Relational Mapping) |
| PostgreSQL | 15.x | Relational database |
| JWT | - | Authentication token |
| bcrypt | 5.x | Password hashing |
| class-validator | 0.14.x | Validation |
| class-transformer | 0.5.x | Data transformation |
| Swagger | 7.x | API documentation generation |
| Jest | 29.x | Testing framework |

### 2.2 Frontend Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI library |
| React Router | 6.x | Routing |
| Axios | 1.x | HTTP communication |
| Bootstrap | 5.x | CSS framework |
| React Bootstrap | 2.x | React components |

## 3. Directory Structure

### 3.1 Backend Structure

```
backend/
├── src/
│   ├── auth/                    # Authentication module
│   │   ├── decorators/          # Custom decorators
│   │   ├── dto/                 # Data transfer objects
│   │   ├── entities/            # Entities
│   │   ├── guards/              # Guards
│   │   ├── strategies/          # Authentication strategies
│   │   ├── auth.controller.ts   # Controller
│   │   ├── auth.service.ts      # Service
│   │   └── auth.module.ts       # Module
│   ├── employees/               # Employee management module
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── employees.controller.ts
│   │   ├── employees.service.ts
│   │   └── employees.module.ts
│   ├── departments/             # Department management module
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── departments.controller.ts
│   │   ├── departments.service.ts
│   │   └── departments.module.ts
│   ├── attendance/              # Attendance management module
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── attendance.controller.ts
│   │   ├── attendance.service.ts
│   │   └── attendance.module.ts
│   ├── config/                  # Configuration files
│   │   └── database.config.ts
│   ├── app.module.ts            # Root module
│   └── main.ts                  # Entry point
├── test/                        # Test files
├── package.json
└── tsconfig.json
```

### 3.2 Frontend Structure

```
frontend/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/              # Reusable components
│   │   ├── common/              # Common components
│   │   ├── employees/           # Employee-related components
│   │   ├── departments/         # Department-related components
│   │   └── attendance/          # Attendance-related components
│   ├── contexts/                # React contexts
│   │   └── AuthContext.js
│   ├── pages/                   # Page components
│   │   ├── Login.js
│   │   ├── Dashboard.js
│   │   ├── Employees.js
│   │   ├── Departments.js
│   │   └── Attendance.js
│   ├── services/                # API communication
│   │   └── api.js
│   ├── utils/                   # Utilities
│   ├── App.js
│   └── index.js
├── package.json
└── README.md
```

## 4. Database Design Details

### 4.1 Table Definitions

#### 4.1.1 users Table

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    isActive BOOLEAN DEFAULT true,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(isActive);
```

#### 4.1.2 departments Table

```sql
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    isActive BOOLEAN DEFAULT true,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE UNIQUE INDEX idx_departments_name ON departments(name);
CREATE INDEX idx_departments_active ON departments(isActive);
```

#### 4.1.3 employees Table

```sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(100) NOT NULL,
    hireDate DATE NOT NULL,
    salary DECIMAL(10,2),
    isActive BOOLEAN DEFAULT true,
    departmentId INTEGER REFERENCES departments(id),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE UNIQUE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_department ON employees(departmentId);
CREATE INDEX idx_employees_active ON employees(isActive);
CREATE INDEX idx_employees_hire_date ON employees(hireDate);
CREATE INDEX idx_employees_name ON employees(firstName, lastName);
```

#### 4.1.4 attendances Table

```sql
CREATE TABLE attendances (
    id SERIAL PRIMARY KEY,
    employeeId INTEGER NOT NULL REFERENCES employees(id),
    date DATE NOT NULL,
    clockIn TIME,
    clockOut TIME,
    status VARCHAR(20) DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'half_day')),
    hoursWorked DECIMAL(4,2),
    notes TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employeeId, date)
);

-- Indexes
CREATE INDEX idx_attendances_employee ON attendances(employeeId);
CREATE INDEX idx_attendances_date ON attendances(date);
CREATE INDEX idx_attendances_status ON attendances(status);
CREATE UNIQUE INDEX idx_attendances_employee_date ON attendances(employeeId, date);
```

### 4.2 Database Constraints

#### 4.2.1 Foreign Key Constraints
- `employees.departmentId` → `departments.id`
- `attendances.employeeId` → `employees.id`

#### 4.2.2 Check Constraints
- `users.role` ∈ {'admin', 'user'}
- `attendances.status` ∈ {'present', 'absent', 'late', 'half_day'}
- `employees.salary` ≥ 0
- `attendances.hoursWorked` ≥ 0

#### 4.2.3 Unique Constraints
- `users.email`
- `departments.name`
- `employees.email`
- `attendances(employeeId, date)`

## 5. API Specification Details

### 5.1 Authentication API

#### 5.1.1 POST `/auth/register`

**Overview**: New user registration

**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user"
  }
}
```

**Status Codes**:
- 201: Registration successful
- 400: Validation error
- 409: Email address duplicate

#### 5.1.2 POST `/auth/login`

**Overview**: User login

**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user"
  }
}
```

**Status Codes**:
- 200: Login successful
- 401: Authentication failed
- 400: Validation error

#### 5.1.3 GET `/auth/profile`

**Overview**: Get user profile

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "user",
  "isActive": true,
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### 5.2 Employee API

#### 5.2.1 GET `/employees/search`

**Overview**: Employee search (with pagination and filtering support)

**Query Parameters**:
- `search` (string, optional): Name/email search
- `departmentId` (number, optional): Department ID
- `position` (string, optional): Position
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10)
- `sortBy` (string, optional): Sort field (default: firstName)
- `sortOrder` (string, optional): Sort order (ASC/DESC, default: ASC)

**Response**:
```json
{
  "data": [
    {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "090-1234-5678",
      "position": "Engineer",
      "hireDate": "2023-01-15",
      "salary": 500000,
      "department": {
        "id": 1,
        "name": "Development"
      }
    }
  ],
  "meta": {
    "currentPage": 1,
    "itemsPerPage": 10,
    "totalItems": 50,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

#### 5.2.2 POST `/employees`

**Overview**: Create new employee

**Request**:
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "phone": "090-9876-5432",
  "position": "Designer",
  "hireDate": "2023-02-01",
  "salary": 450000,
  "departmentId": 2
}
```

**Response**:
```json
{
  "id": 2,
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "phone": "090-9876-5432",
  "position": "Designer",
  "hireDate": "2023-02-01",
  "salary": 450000,
  "isActive": true,
  "departmentId": 2,
  "department": {
    "id": 2,
    "name": "Design"
  },
  "createdAt": "2023-02-01T00:00:00.000Z",
  "updatedAt": "2023-02-01T00:00:00.000Z"
}
```

### 5.3 Department API

#### 5.3.1 GET `/departments`

**Overview**: Get department list

**Response**:
```json
[
  {
    "id": 1,
    "name": "Development",
    "description": "Software development department",
    "isActive": true,
    "employees": [
      {
        "id": 1,
        "firstName": "John",
        "lastName": "Doe",
        "position": "Engineer"
      }
    ],
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

#### 5.3.2 POST `/departments`

**Overview**: Create new department

**Request**:
```json
{
  "name": "Sales",
  "description": "Sales department"
}
```

### 5.4 Attendance Management API

#### 5.4.1 POST `/attendance/clock-in`

**Overview**: Clock in record

**Request**:
```json
{
  "employeeId": 1,
  "notes": "On time"
}
```

**Response**:
```json
{
  "id": 1,
  "employeeId": 1,
  "date": "2023-02-01",
  "clockIn": "09:00",
  "status": "present",
  "notes": "On time",
  "employee": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

#### 5.4.2 POST `/attendance/clock-out`

**Overview**: Clock out record

**Request**:
```json
{
  "employeeId": 1,
  "notes": "Work completed"
}
```

**Response**:
```json
{
  "id": 1,
  "employeeId": 1,
  "date": "2023-02-01",
  "clockIn": "09:00",
  "clockOut": "18:00",
  "status": "present",
  "hoursWorked": 8.0,
  "notes": "On time; Work completed"
}
```

#### 5.4.3 GET `/attendance/employee/:employeeId`

**Overview**: Get attendance history by employee

**Response**:
```json
[
  {
    "id": 1,
    "employeeId": 1,
    "date": "2023-02-01",
    "clockIn": "09:00",
    "clockOut": "18:00",
    "status": "present",
    "hoursWorked": 8.0,
    "notes": "On time"
  }
]
```

## 6. Screen Design Details

### 6.1 Screen List

| Screen Name | Path | Auth Required | Permission | Description |
|-------------|------|---------------|------------|-------------|
| Login Screen | `/login` | × | - | User login |
| User Registration Screen | `/register` | × | - | New user registration |
| Dashboard | `/` | ○ | USER/ADMIN | System overview |
| Employee List Screen | `/employees` | ○ | USER/ADMIN | Employee list and search |
| Employee Detail Screen | `/employees/:id` | ○ | USER/ADMIN | Employee details |
| Employee Edit Screen | `/employees/:id/edit` | ○ | ADMIN | Employee information edit |
| Employee Creation Screen | `/employees/new` | ○ | ADMIN | New employee creation |
| Department List Screen | `/departments` | ○ | USER/ADMIN | Department list |
| Department Detail Screen | `/departments/:id` | ○ | USER/ADMIN | Department details and members |
| Department Edit Screen | `/departments/:id/edit` | ○ | ADMIN | Department information edit |
| Attendance Management Screen | `/attendance` | ○ | USER/ADMIN | Clock in/out records |
| Attendance History Screen | `/attendance/history` | ○ | USER/ADMIN | Attendance history display |

### 6.2 Detailed Screen Design

#### 6.2.1 Employee List Screen

**Features**:
- Employee list display
- Search and filtering
- Pagination
- Sort functionality
- Create new button (ADMIN permission)

**Screen Elements**:
- Search form (name, email, department, position)
- Sort selection (name, hire date, department)
- Employee table
- Pagination
- Action buttons (detail, edit, delete)

**Validation**:
- Search string: Within 100 characters
- Page number: Integer 1 or greater
- Items per page: Integer 1-100

#### 6.2.2 Employee Registration/Edit Screen

**Input Fields**:

| Field Name | Type | Required | Validation | Notes |
|------------|------|----------|------------|-------|
| First Name | string | ○ | 1-50 characters | Full-width/half-width allowed |
| Last Name | string | ○ | 1-50 characters | Full-width/half-width allowed |
| Email Address | email | ○ | Email format, uniqueness | Duplicate check |
| Phone Number | string | × | Phone format, within 20 characters | Hyphens allowed |
| Position | string | ○ | 1-100 characters | |
| Hire Date | date | ○ | Date format, no future dates | YYYY-MM-DD |
| Salary | number | × | 0 or greater | Up to 2 decimal places |
| Department | select | ○ | Select from department master | |

**Screen Behavior**:
- Execute validation when save button is pressed
- On success: Redirect to employee list screen, display success message
- On failure: Display error message, move focus

#### 6.2.3 Attendance Management Screen

**Features**:
- Clock in button (displayed only when not clocked in for the day)
- Clock out button (displayed only when clocked in but not clocked out)
- Display current day's attendance status
- Display working hours

**Screen Elements**:
- Current time display
- Clock in/out buttons
- Display current day's clock in/out times
- Working hours display
- Notes input field

## 7. Validation Specifications

### 7.1 Common Validation

#### 7.1.1 String Validation
- Trim processing (remove leading/trailing spaces)
- HTML escape (XSS prevention)
- Maximum character count check
- Required field check

#### 7.1.2 Email Address Validation
- Regular expression: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Maximum length: 255 characters
- Uniqueness check

#### 7.1.3 Numeric Validation
- Numeric format check
- Range check (minimum/maximum values)
- Decimal places check

#### 7.1.4 Date Validation
- Date format check (YYYY-MM-DD)
- Range check (past/future date restrictions)

### 7.2 Field-specific Validation

#### 7.2.1 User-related
- **email**: Email format, within 255 characters, uniqueness
- **password**: 8 characters or more, alphanumeric mix
- **firstName/lastName**: 1-100 characters, required

#### 7.2.2 Employee-related
- **email**: Email format, within 255 characters, uniqueness
- **phone**: Phone format, within 20 characters
- **salary**: 0 or greater, up to 2 decimal places
- **hireDate**: Date format, no future dates

#### 7.2.3 Department-related
- **name**: 1-100 characters, uniqueness, required
- **description**: Within 500 characters

#### 7.2.4 Attendance-related
- **clockIn/clockOut**: Time format (HH:MM)
- **hoursWorked**: 0 to 24 numeric value
- **notes**: Within 500 characters

## 8. Error Handling Details

### 8.1 Backend Error Handling

#### 8.1.1 Error Response Format

```json
{
  "statusCode": 400,
  "message": ["firstName should not be empty", "email must be an email"],
  "error": "Bad Request",
  "timestamp": "2023-02-01T12:00:00.000Z",
  "path": "/employees"
}
```

#### 8.1.2 Custom Exception Classes

```typescript
// ConflictException
export class ConflictException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.CONFLICT);
  }
}

// NotFoundException
export class NotFoundException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.NOT_FOUND);
  }
}
```

#### 8.1.3 Global Exception Filter

```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException 
      ? exception.getStatus() 
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const message = exception instanceof HttpException
      ? exception.getResponse()
      : 'Internal server error';

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
```

### 8.2 Frontend Error Handling

#### 8.2.1 Axios Interceptor

```javascript
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Authentication error handling
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    if (error.response?.status === 403) {
      // Authorization error handling
      alert('Access denied');
    }
    
    return Promise.reject(error);
  }
);
```

#### 8.2.2 Error Boundary

```javascript
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>;
    }

    return this.props.children;
  }
}
```

## 9. Security Design Details

### 9.1 Authentication and Authorization

#### 9.1.1 JWT Configuration

```typescript
// JWT configuration
{
  secret: process.env.JWT_SECRET,
  signOptions: {
    expiresIn: '24h',
    algorithm: 'HS256'
  }
}

// JWT payload
{
  email: string,
  sub: number, // user ID
  role: string,
  iat: number,
  exp: number
}
```

#### 9.1.2 Password Hashing

```typescript
import * as bcrypt from 'bcrypt';

const saltRounds = 10;

// Hashing
const hashedPassword = await bcrypt.hash(password, saltRounds);

// Verification
const isValid = await bcrypt.compare(password, hashedPassword);
```

#### 9.1.3 Role Guard

```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role?.includes(role));
  }
}
```

### 9.2 Input Validation and Sanitization

#### 9.2.1 DTO Validation

```typescript
export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  firstName: string;

  @IsEmail()
  @MaxLength(255)
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[\d\-\+\(\)\s]+$/)
  phone?: string;
}
```

#### 9.2.2 SQL Injection Prevention

- Use TypeORM query builder
- Thorough use of parameterized queries
- Restrict dynamic queries

```typescript
// Safe implementation example
const employees = await this.employeeRepository
  .createQueryBuilder('employee')
  .where('employee.firstName LIKE :search', { search: `%${search}%` })
  .getMany();
```

### 9.3 CORS and Security Headers

#### 9.3.1 CORS Configuration

```typescript
app.enableCors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

#### 9.3.2 Helmet Configuration

```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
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
```

## 10. Test Design Details

### 10.1 Backend Testing

#### 10.1.1 Unit Test Example

```typescript
describe('EmployeesService', () => {
  let service: EmployeesService;
  let repository: Repository<Employee>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        {
          provide: getRepositoryToken(Employee),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
    repository = module.get<Repository<Employee>>(getRepositoryToken(Employee));
  });

  describe('create', () => {
    it('should create an employee', async () => {
      const createDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        position: 'Developer',
        hireDate: '2023-01-01',
        departmentId: 1,
      };

      const savedEmployee = { id: 1, ...createDto };
      jest.spyOn(repository, 'create').mockReturnValue(savedEmployee as any);
      jest.spyOn(repository, 'save').mockResolvedValue(savedEmployee as any);

      const result = await service.create(createDto);
      expect(result).toEqual(savedEmployee);
    });
  });
});
```

#### 10.1.2 Integration Test Example

```typescript
describe('EmployeesController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get authentication token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'password' });
    
    authToken = loginResponse.body.access_token;
  });

  it('/employees (POST)', () => {
    return request(app.getHttpServer())
      .post('/employees')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        position: 'Developer',
        hireDate: '2023-01-01',
        departmentId: 1,
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.firstName).toBe('John');
        expect(res.body.email).toBe('john@example.com');
      });
  });
});
```

### 10.2 Frontend Testing

#### 10.2.1 Component Test Example

```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import EmployeeForm from '../EmployeeForm';

const MockedEmployeeForm = () => (
  <BrowserRouter>
    <EmployeeForm />
  </BrowserRouter>
);

describe('EmployeeForm', () => {
  test('renders form fields', () => {
    render(<MockedEmployeeForm />);
    
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/position/i)).toBeInTheDocument();
  });

  test('submits form with valid data', async () => {
    const mockSubmit = jest.fn();
    render(<MockedEmployeeForm onSubmit={mockSubmit} />);
    
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: 'John' }
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: 'Doe' }
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'john@example.com' }
    });
    
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));
    
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com'
      });
    });
  });
});
```

## 11. Performance Optimization

### 11.1 Database Optimization

#### 11.1.1 Index Strategy
- Create indexes on frequently searched columns
- Appropriate use of composite indexes
- Remove unnecessary indexes

#### 11.1.2 Query Optimization
- Avoid N+1 problems (eager loading)
- Implement pagination
- Avoid fetching unnecessary data

```typescript
// Optimization example
const employees = await this.employeeRepository.find({
  relations: ['department'],
  where: { isActive: true },
  order: { firstName: 'ASC' },
  skip: (page - 1) * limit,
  take: limit,
});
```

### 11.2 Frontend Optimization

#### 11.2.1 React Optimization
- Use React.memo
- Appropriate use of useMemo/useCallback
- Proper component division

```javascript
const EmployeeList = React.memo(({ employees, onEdit, onDelete }) => {
  const sortedEmployees = useMemo(() => {
    return employees.sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [employees]);

  const handleEdit = useCallback((id) => {
    onEdit(id);
  }, [onEdit]);

  return (
    <div>
      {sortedEmployees.map(employee => (
        <EmployeeItem 
          key={employee.id} 
          employee={employee} 
          onEdit={handleEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
});
```

#### 11.2.2 Bundle Optimization
- Code splitting (React.lazy)
- Tree shaking
- Image optimization

```javascript
const Employees = React.lazy(() => import('./pages/Employees'));
const Departments = React.lazy(() => import('./pages/Departments'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/employees" element={<Employees />} />
        <Route path="/departments" element={<Departments />} />
      </Routes>
    </Suspense>
  );
}
```

## 12. Operations and Monitoring

### 12.1 Log Design

#### 12.1.1 Log Levels
- **ERROR**: System errors, exceptions
- **WARN**: Warnings, deprecated feature usage
- **INFO**: General information, API calls
- **DEBUG**: Debug information

#### 12.1.2 Log Format

```json
{
  "timestamp": "2023-02-01T12:00:00.000Z",
  "level": "INFO",
  "message": "Employee created successfully",
  "context": "EmployeesService",
  "requestId": "req-123456",
  "userId": 1,
  "data": {
    "employeeId": 123,
    "action": "create"
  }
}
```

### 12.2 Health Check

#### 12.2.1 Health Check Endpoints

```typescript
@Controller('health')
export class HealthController {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  @Get()
  async check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get('db')
  async checkDatabase() {
    try {
      await this.userRepository.query('SELECT 1');
      return { status: 'ok', database: 'connected' };
    } catch (error) {
      return { status: 'error', database: 'disconnected', error: error.message };
    }
  }
}
```

### 12.3 Monitoring Items

#### 12.3.1 System Monitoring
- CPU usage
- Memory usage
- Disk usage
- Network usage

#### 12.3.2 Application Monitoring
- API response time
- Error rate
- Request count
- Database connection count

#### 12.3.3 Business Monitoring
- User registration count
- Employee registration count
- Attendance record count
- System usage rate

## 13. Deployment

### 13.1 Environment Configuration

#### 13.1.1 Development Environment
- Local Node.js execution
- Local PostgreSQL instance
- Hot reload enabled

#### 13.1.2 Production Environment
- Docker containers
- PostgreSQL cluster
- Load balancer
- HTTPS enforcement

### 13.2 Environment Variables

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=employee_management

# JWT
JWT_SECRET=your-secret-key

# CORS
CORS_ORIGIN=http://localhost:3000

# Others
NODE_ENV=development
PORT=3001
```

### 13.3 CI/CD Pipeline

#### 13.3.1 Build Process
1. Source code retrieval
2. Dependency installation
3. TypeScript compilation
4. Test execution
5. Docker image creation
6. Image push

#### 13.3.2 Deployment Process
1. Image pull
2. Database migration
3. Application startup
4. Health check
5. Load balancer registration

This completes the detailed design document. It covers all the concrete specifications needed for implementation.