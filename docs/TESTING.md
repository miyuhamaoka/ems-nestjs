# Testing Documentation

## Overview

This document describes the comprehensive testing infrastructure for the Employee Management System (EMS). The testing suite includes unit tests, integration tests, E2E tests, performance tests, security tests, and usability tests.

## Testing Architecture

### Test Types

1. **Unit Tests** - Test individual components and functions in isolation
2. **Integration Tests** - Test interactions between different parts of the system
3. **E2E Tests** - Test complete user workflows from end to end
4. **Performance Tests** - Test system performance under various load conditions
5. **Security Tests** - Test security vulnerabilities and protection mechanisms
6. **Usability Tests** - Test user experience and interface usability

### Test Structure

```
ems-nestjs/
├── backend/
│   ├── src/
│   │   └── **/*.spec.ts          # Unit tests
│   └── test/
│       ├── *.e2e-spec.ts         # E2E tests
│       ├── jest-e2e.json         # E2E Jest configuration
│       └── setup-e2e.ts          # E2E test setup
├── frontend/
│   └── src/
│       └── **/*.test.js          # Component tests
├── scripts/
│   ├── system-integration-test.js # Integration test runner
│   ├── performance-test.js       # Performance test runner
│   ├── security-test.js          # Security test runner
│   ├── usability-test.js         # Usability test runner
│   ├── coverage-analysis.js      # Coverage analysis
│   └── run-quality-assurance.js  # Main QA runner
└── test-reports/                 # Generated test reports
```

## Running Tests

### Quick Start

```bash
# Run all tests
npm run test

# Run comprehensive quality assurance
npm run qa:full

# Run specific test suites
npm run qa:integration
npm run qa:performance
npm run qa:security
npm run qa:usability
npm run qa:coverage
```

### Individual Test Commands

#### Backend Tests
```bash
# Unit tests
cd backend && npm run test

# Unit tests with coverage
cd backend && npm run test:cov

# E2E tests
cd backend && npm run test:e2e

# Watch mode
cd backend && npm run test:watch
```

#### Frontend Tests
```bash
# Component tests
cd frontend && npm run test

# Tests with coverage
cd frontend && npm run test:coverage

# CI mode (no watch)
cd frontend && npm run test:ci
```

## Test Configuration

### Backend Testing (Jest + Supertest)

**Configuration**: `backend/package.json` jest section

```json
{
  "jest": {
    "moduleFileExtensions": ["js", "json", "ts"],
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "transform": {
      "^.+\\.(t|j)s$": "ts-jest"
    },
    "collectCoverageFrom": ["**/*.(t|j)s"],
    "coverageDirectory": "../coverage",
    "testEnvironment": "node"
  }
}
```

**E2E Configuration**: `backend/test/jest-e2e.json`

### Frontend Testing (React Testing Library)

**Configuration**: Built into Create React App

- **Framework**: Jest + React Testing Library
- **Coverage**: Built-in coverage reporting
- **Watch Mode**: Automatic test re-running

## Quality Assurance Framework

### System Integration Testing

**Script**: `scripts/system-integration-test.js`

Tests include:
- Backend unit test execution
- Frontend unit test execution
- E2E API workflow testing
- Database connectivity testing
- Authentication flow testing
- CRUD operations testing

### Performance Testing

**Script**: `scripts/performance-test.js`

Tests include:
- API response time measurement
- Throughput testing (requests per second)
- Concurrent user load testing
- Memory usage monitoring
- Database query performance

**Performance Thresholds**:
- Response time: < 2 seconds
- Throughput: > 10 requests/second
- Memory usage: < 500MB
- Concurrent users: 20+ simultaneous

### Security Testing

**Script**: `scripts/security-test.js`

Tests include:
- Authentication bypass attempts
- Authorization validation
- SQL injection protection
- XSS protection
- Input validation testing
- Rate limiting verification
- Security headers validation
- Data protection verification

### Usability Testing

**Script**: `scripts/usability-test.js`

Tests include:
- Frontend accessibility
- API usability and consistency
- Error handling and user feedback
- User flow validation
- Responsive design verification
- Loading state management

### Coverage Analysis

**Script**: `scripts/coverage-analysis.js`

Analyzes:
- Statement coverage
- Branch coverage
- Function coverage
- Line coverage
- File-level coverage breakdown
- Low coverage file identification

**Coverage Thresholds**:
- Excellent: ≥ 90%
- Good: ≥ 80%
- Acceptable: ≥ 70%
- Poor: < 70%

## Test Data Management

### Test Database

For E2E and integration tests, use a separate test database:

```bash
# Set environment variables
export NODE_ENV=test
export DB_NAME=ems_test
export DB_HOST=localhost
export DB_PORT=5432
```

### Test Data Seeding

```bash
# Reset test database
npm run db:reset

# Run migrations
npm run db:migrate

# Seed test data
npm run db:seed
```

## Continuous Integration

### Pre-commit Hooks

```bash
# Run before each commit
npm run precommit
```

This runs:
- Linting checks
- Format checks
- Unit tests
- Basic integration tests

### CI Pipeline

Recommended CI pipeline stages:

1. **Install Dependencies**
   ```bash
   npm run install:all
   ```

2. **Lint and Format**
   ```bash
   npm run lint:check
   npm run format:check
   ```

3. **Unit Tests**
   ```bash
   npm run test
   ```

4. **Build**
   ```bash
   npm run build
   ```

5. **E2E Tests**
   ```bash
   npm run test:e2e
   ```

6. **Quality Assurance**
   ```bash
   npm run qa:full
   ```

## Test Reports

All test runs generate detailed reports in the `test-reports/` directory:

- `comprehensive-quality-report.json` - Overall QA summary
- `system-integration-report.json` - Integration test results
- `performance-test-report.json` - Performance test results
- `security-test-report.json` - Security test results
- `usability-test-report.json` - Usability test results
- `coverage-analysis-report.json` - Coverage analysis

### Report Structure

```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "summary": {
    "overallScore": 85,
    "qualityLevel": "GOOD",
    "scores": {
      "integration": 90,
      "performance": 85,
      "security": 80,
      "usability": 85
    }
  },
  "testResults": { /* detailed results */ },
  "recommendations": [ /* improvement suggestions */ ]
}
```

## Writing Tests

### Backend Unit Tests

```typescript
// Example: auth.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate user credentials', async () => {
    const result = await service.validateUser('test@example.com', 'password');
    expect(result).toBeDefined();
  });
});
```

### Backend E2E Tests

```typescript
// Example: auth.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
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

### Frontend Component Tests

```javascript
// Example: EmployeeList.test.js
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import EmployeeList from '../EmployeeList';
import { AuthContext } from '../../contexts/AuthContext';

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
});
```

## Best Practices

### Test Organization

1. **Group related tests** using `describe` blocks
2. **Use descriptive test names** that explain what is being tested
3. **Follow AAA pattern**: Arrange, Act, Assert
4. **Keep tests independent** - each test should be able to run in isolation
5. **Use proper setup and teardown** with `beforeEach`/`afterEach`

### Test Data

1. **Use factories or builders** for creating test data
2. **Avoid hardcoded values** - use constants or generators
3. **Clean up after tests** - reset database state
4. **Use meaningful test data** that reflects real-world scenarios

### Mocking

1. **Mock external dependencies** (APIs, databases, services)
2. **Use Jest mocks** for consistent mocking behavior
3. **Mock at the right level** - unit tests mock more, integration tests mock less
4. **Verify mock interactions** when behavior is important

### Coverage Goals

1. **Aim for 80%+ overall coverage**
2. **Focus on critical business logic** first
3. **Don't chase 100% coverage** - focus on meaningful tests
4. **Test edge cases and error conditions**
5. **Include integration tests** for complete workflows

## Troubleshooting

### Common Issues

1. **Tests timing out**
   - Increase timeout values
   - Check for unresolved promises
   - Ensure proper cleanup

2. **Database connection issues**
   - Verify test database configuration
   - Check connection pooling settings
   - Ensure proper test isolation

3. **Mock not working**
   - Verify mock setup timing
   - Check import order
   - Use proper Jest mock functions

4. **Flaky tests**
   - Identify race conditions
   - Add proper wait conditions
   - Ensure test independence

### Debug Commands

```bash
# Run tests in debug mode
npm run test:debug

# Run specific test file
npm run test -- --testNamePattern="AuthService"

# Run tests with verbose output
npm run test -- --verbose

# Generate coverage report
npm run test:coverage
```

## Maintenance

### Regular Tasks

1. **Update test dependencies** regularly
2. **Review and update test data** as business logic changes
3. **Monitor test performance** and optimize slow tests
4. **Review coverage reports** and add tests for uncovered code
5. **Update test documentation** as the system evolves

### Quality Metrics

Monitor these metrics regularly:
- Test coverage percentage
- Test execution time
- Number of flaky tests
- Test failure rate
- Code quality scores

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)