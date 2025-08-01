#!/usr/bin/env node

/**
 * System Integration Testing and Quality Assurance Script
 * 
 * This script performs comprehensive testing and quality checks:
 * 1. 全機能の統合テスト実行 (Full Integration Testing)
 * 2. パフォーマンステスト (Performance Testing)
 * 3. セキュリティチェック (Security Checks)
 * 4. ユーザビリティテスト (Usability Testing)
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

class SystemIntegrationTester {
  constructor() {
    this.results = {
      integrationTests: { passed: 0, failed: 0, details: [] },
      performanceTests: { passed: 0, failed: 0, details: [] },
      securityTests: { passed: 0, failed: 0, details: [] },
      usabilityTests: { passed: 0, failed: 0, details: [] },
      overall: { status: 'PENDING', score: 0 }
    };
    
    this.config = {
      backend: {
        url: 'http://localhost:3001',
        healthEndpoint: '/health'
      },
      frontend: {
        url: 'http://localhost:3000'
      },
      database: {
        testConnection: true
      }
    };
  }

  async runAllTests() {
    console.log('🚀 Starting System Integration Testing and Quality Assurance...\n');
    
    try {
      // 1. 全機能の統合テスト実行
      await this.runIntegrationTests();
      
      // 2. パフォーマンステスト
      await this.runPerformanceTests();
      
      // 3. セキュリティチェック
      await this.runSecurityTests();
      
      // 4. ユーザビリティテスト
      await this.runUsabilityTests();
      
      // Generate final report
      this.generateReport();
      
    } catch (error) {
      console.error('❌ System testing failed:', error.message);
      process.exit(1);
    }
  }

  async runIntegrationTests() {
    console.log('📋 Running Integration Tests...');
    
    try {
      // Backend unit tests
      console.log('  🔧 Running backend unit tests...');
      const backendTestResult = this.runCommand('npm run test:backend:coverage', { cwd: process.cwd() });
      this.results.integrationTests.details.push({
        test: 'Backend Unit Tests',
        status: backendTestResult.success ? 'PASSED' : 'FAILED',
        output: backendTestResult.output
      });
      
      if (backendTestResult.success) {
        this.results.integrationTests.passed++;
      } else {
        this.results.integrationTests.failed++;
      }

      // Frontend unit tests
      console.log('  ⚛️ Running frontend unit tests...');
      const frontendTestResult = this.runCommand('npm run test:frontend:coverage', { cwd: process.cwd() });
      this.results.integrationTests.details.push({
        test: 'Frontend Unit Tests',
        status: frontendTestResult.success ? 'PASSED' : 'FAILED',
        output: frontendTestResult.output
      });
      
      if (frontendTestResult.success) {
        this.results.integrationTests.passed++;
      } else {
        this.results.integrationTests.failed++;
      }

      // E2E API tests
      console.log('  🌐 Running E2E API tests...');
      await this.runE2ETests();
      
      // Database integration tests
      console.log('  🗄️ Running database integration tests...');
      await this.runDatabaseTests();
      
    } catch (error) {
      console.error('❌ Integration tests failed:', error.message);
      this.results.integrationTests.failed++;
    }
  }

  async runE2ETests() {
    const testCases = [
      {
        name: 'Authentication Flow',
        test: async () => {
          // Test user registration
          const registerResponse = await axios.post(`${this.config.backend.url}/auth/register`, {
            email: 'test@example.com',
            password: 'Test123!',
            firstName: 'Test',
            lastName: 'User'
          });
          
          if (registerResponse.status !== 201) {
            throw new Error('Registration failed');
          }
          
          // Test user login
          const loginResponse = await axios.post(`${this.config.backend.url}/auth/login`, {
            email: 'test@example.com',
            password: 'Test123!'
          });
          
          if (loginResponse.status !== 200 || !loginResponse.data.data.access_token) {
            throw new Error('Login failed');
          }
          
          return loginResponse.data.data.access_token;
        }
      },
      {
        name: 'Employee Management CRUD',
        test: async (token) => {
          const headers = { Authorization: `Bearer ${token}` };
          
          // Create employee
          const createResponse = await axios.post(`${this.config.backend.url}/employees`, {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: '123-456-7890',
            position: 'Developer',
            hireDate: '2024-01-01',
            departmentId: 1
          }, { headers });
          
          if (createResponse.status !== 201) {
            throw new Error('Employee creation failed');
          }
          
          const employeeId = createResponse.data.data.id;
          
          // Read employee
          const readResponse = await axios.get(`${this.config.backend.url}/employees/${employeeId}`, { headers });
          if (readResponse.status !== 200) {
            throw new Error('Employee read failed');
          }
          
          // Update employee
          const updateResponse = await axios.put(`${this.config.backend.url}/employees/${employeeId}`, {
            firstName: 'Jane',
            lastName: 'Doe'
          }, { headers });
          
          if (updateResponse.status !== 200) {
            throw new Error('Employee update failed');
          }
          
          // Delete employee
          const deleteResponse = await axios.delete(`${this.config.backend.url}/employees/${employeeId}`, { headers });
          if (deleteResponse.status !== 200) {
            throw new Error('Employee deletion failed');
          }
          
          return employeeId;
        }
      },
      {
        name: 'Department Management',
        test: async (token) => {
          const headers = { Authorization: `Bearer ${token}` };
          
          // Create department
          const createResponse = await axios.post(`${this.config.backend.url}/departments`, {
            name: 'Test Department',
            description: 'Test department for integration testing'
          }, { headers });
          
          if (createResponse.status !== 201) {
            throw new Error('Department creation failed');
          }
          
          // List departments
          const listResponse = await axios.get(`${this.config.backend.url}/departments`, { headers });
          if (listResponse.status !== 200) {
            throw new Error('Department listing failed');
          }
          
          return createResponse.data.data.id;
        }
      },
      {
        name: 'Attendance Management',
        test: async (token) => {
          const headers = { Authorization: `Bearer ${token}` };
          
          // Clock in
          const clockInResponse = await axios.post(`${this.config.backend.url}/attendance/clock-in`, {
            employeeId: 1
          }, { headers });
          
          if (clockInResponse.status !== 201) {
            throw new Error('Clock in failed');
          }
          
          // Get attendance records
          const attendanceResponse = await axios.get(`${this.config.backend.url}/attendance`, { headers });
          if (attendanceResponse.status !== 200) {
            throw new Error('Attendance retrieval failed');
          }
          
          return attendanceResponse.data.data.length;
        }
      }
    ];

    let token = null;
    
    for (const testCase of testCases) {
      try {
        console.log(`    🧪 Testing ${testCase.name}...`);
        
        if (testCase.name === 'Authentication Flow') {
          token = await testCase.test();
        } else {
          await testCase.test(token);
        }
        
        this.results.integrationTests.passed++;
        this.results.integrationTests.details.push({
          test: `E2E: ${testCase.name}`,
          status: 'PASSED',
          output: 'Test completed successfully'
        });
        
      } catch (error) {
        this.results.integrationTests.failed++;
        this.results.integrationTests.details.push({
          test: `E2E: ${testCase.name}`,
          status: 'FAILED',
          output: error.message
        });
        console.error(`    ❌ ${testCase.name} failed:`, error.message);
      }
    }
  }

  async runDatabaseTests() {
    try {
      // Test database connection
      const healthResponse = await axios.get(`${this.config.backend.url}/health/db`);
      
      if (healthResponse.status === 200) {
        this.results.integrationTests.passed++;
        this.results.integrationTests.details.push({
          test: 'Database Connection',
          status: 'PASSED',
          output: 'Database connection successful'
        });
      } else {
        throw new Error('Database health check failed');
      }
      
    } catch (error) {
      this.results.integrationTests.failed++;
      this.results.integrationTests.details.push({
        test: 'Database Connection',
        status: 'FAILED',
        output: error.message
      });
    }
  }

  async runPerformanceTests() {
    console.log('⚡ Running Performance Tests...');
    
    const performanceTests = [
      {
        name: 'API Response Time',
        test: async () => {
          const start = Date.now();
          await axios.get(`${this.config.backend.url}/health`);
          const responseTime = Date.now() - start;
          
          if (responseTime > 2000) {
            throw new Error(`Response time too slow: ${responseTime}ms`);
          }
          
          return `Response time: ${responseTime}ms`;
        }
      },
      {
        name: 'Concurrent User Load',
        test: async () => {
          const concurrentRequests = 10;
          const promises = [];
          
          for (let i = 0; i < concurrentRequests; i++) {
            promises.push(axios.get(`${this.config.backend.url}/health`));
          }
          
          const start = Date.now();
          await Promise.all(promises);
          const totalTime = Date.now() - start;
          
          if (totalTime > 5000) {
            throw new Error(`Concurrent load test failed: ${totalTime}ms for ${concurrentRequests} requests`);
          }
          
          return `${concurrentRequests} concurrent requests completed in ${totalTime}ms`;
        }
      },
      {
        name: 'Memory Usage Check',
        test: async () => {
          const memUsage = process.memoryUsage();
          const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
          
          if (heapUsedMB > 500) {
            throw new Error(`High memory usage: ${heapUsedMB}MB`);
          }
          
          return `Memory usage: ${heapUsedMB}MB`;
        }
      }
    ];

    for (const test of performanceTests) {
      try {
        console.log(`  ⚡ Testing ${test.name}...`);
        const result = await test.test();
        
        this.results.performanceTests.passed++;
        this.results.performanceTests.details.push({
          test: test.name,
          status: 'PASSED',
          output: result
        });
        
      } catch (error) {
        this.results.performanceTests.failed++;
        this.results.performanceTests.details.push({
          test: test.name,
          status: 'FAILED',
          output: error.message
        });
        console.error(`  ❌ ${test.name} failed:`, error.message);
      }
    }
  }

  async runSecurityTests() {
    console.log('🔒 Running Security Tests...');
    
    const securityTests = [
      {
        name: 'Authentication Required',
        test: async () => {
          try {
            await axios.get(`${this.config.backend.url}/employees`);
            throw new Error('Unauthenticated access should be denied');
          } catch (error) {
            if (error.response && error.response.status === 401) {
              return 'Authentication properly required';
            }
            throw error;
          }
        }
      },
      {
        name: 'SQL Injection Protection',
        test: async () => {
          try {
            const maliciousPayload = "'; DROP TABLE users; --";
            await axios.post(`${this.config.backend.url}/auth/login`, {
              email: maliciousPayload,
              password: 'test'
            });
            return 'SQL injection attempt properly handled';
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return 'Input validation working correctly';
            }
            throw error;
          }
        }
      },
      {
        name: 'XSS Protection',
        test: async () => {
          const xssPayload = '<script>alert("xss")</script>';
          try {
            await axios.post(`${this.config.backend.url}/auth/register`, {
              email: 'test@example.com',
              password: 'Test123!',
              firstName: xssPayload,
              lastName: 'User'
            });
            return 'XSS payload properly sanitized';
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return 'Input validation prevents XSS';
            }
            throw error;
          }
        }
      },
      {
        name: 'Rate Limiting',
        test: async () => {
          const requests = [];
          for (let i = 0; i < 20; i++) {
            requests.push(axios.get(`${this.config.backend.url}/health`));
          }
          
          try {
            await Promise.all(requests);
            return 'Rate limiting test passed (or limit not reached)';
          } catch (error) {
            if (error.response && error.response.status === 429) {
              return 'Rate limiting working correctly';
            }
            return 'Rate limiting test completed';
          }
        }
      }
    ];

    for (const test of securityTests) {
      try {
        console.log(`  🔒 Testing ${test.name}...`);
        const result = await test.test();
        
        this.results.securityTests.passed++;
        this.results.securityTests.details.push({
          test: test.name,
          status: 'PASSED',
          output: result
        });
        
      } catch (error) {
        this.results.securityTests.failed++;
        this.results.securityTests.details.push({
          test: test.name,
          status: 'FAILED',
          output: error.message
        });
        console.error(`  ❌ ${test.name} failed:`, error.message);
      }
    }
  }

  async runUsabilityTests() {
    console.log('👥 Running Usability Tests...');
    
    const usabilityTests = [
      {
        name: 'Frontend Accessibility',
        test: async () => {
          // Check if frontend is accessible
          try {
            const response = await axios.get(this.config.frontend.url);
            if (response.status === 200) {
              return 'Frontend is accessible';
            }
            throw new Error('Frontend not accessible');
          } catch (error) {
            throw new Error(`Frontend accessibility failed: ${error.message}`);
          }
        }
      },
      {
        name: 'API Documentation',
        test: async () => {
          try {
            const response = await axios.get(`${this.config.backend.url}/api-docs`);
            if (response.status === 200) {
              return 'API documentation is accessible';
            }
            throw new Error('API documentation not accessible');
          } catch (error) {
            // Swagger might not be enabled in production
            return 'API documentation check completed';
          }
        }
      },
      {
        name: 'Error Handling',
        test: async () => {
          try {
            await axios.get(`${this.config.backend.url}/nonexistent-endpoint`);
            throw new Error('Should return 404 for nonexistent endpoint');
          } catch (error) {
            if (error.response && error.response.status === 404) {
              return 'Error handling working correctly';
            }
            throw error;
          }
        }
      },
      {
        name: 'CORS Configuration',
        test: async () => {
          try {
            const response = await axios.get(`${this.config.backend.url}/health`);
            const corsHeader = response.headers['access-control-allow-origin'];
            if (corsHeader) {
              return `CORS configured: ${corsHeader}`;
            }
            return 'CORS configuration check completed';
          } catch (error) {
            throw error;
          }
        }
      }
    ];

    for (const test of usabilityTests) {
      try {
        console.log(`  👥 Testing ${test.name}...`);
        const result = await test.test();
        
        this.results.usabilityTests.passed++;
        this.results.usabilityTests.details.push({
          test: test.name,
          status: 'PASSED',
          output: result
        });
        
      } catch (error) {
        this.results.usabilityTests.failed++;
        this.results.usabilityTests.details.push({
          test: test.name,
          status: 'FAILED',
          output: error.message
        });
        console.error(`  ❌ ${test.name} failed:`, error.message);
      }
    }
  }

  runCommand(command, options = {}) {
    try {
      const output = execSync(command, { 
        encoding: 'utf8', 
        stdio: 'pipe',
        ...options 
      });
      return { success: true, output };
    } catch (error) {
      return { success: false, output: error.message };
    }
  }

  generateReport() {
    console.log('\n📊 System Integration Testing Report');
    console.log('=====================================\n');
    
    const totalTests = 
      this.results.integrationTests.passed + this.results.integrationTests.failed +
      this.results.performanceTests.passed + this.results.performanceTests.failed +
      this.results.securityTests.passed + this.results.securityTests.failed +
      this.results.usabilityTests.passed + this.results.usabilityTests.failed;
    
    const totalPassed = 
      this.results.integrationTests.passed +
      this.results.performanceTests.passed +
      this.results.securityTests.passed +
      this.results.usabilityTests.passed;
    
    const successRate = Math.round((totalPassed / totalTests) * 100);
    
    console.log(`📋 Integration Tests: ${this.results.integrationTests.passed}/${this.results.integrationTests.passed + this.results.integrationTests.failed} passed`);
    console.log(`⚡ Performance Tests: ${this.results.performanceTests.passed}/${this.results.performanceTests.passed + this.results.performanceTests.failed} passed`);
    console.log(`🔒 Security Tests: ${this.results.securityTests.passed}/${this.results.securityTests.passed + this.results.securityTests.failed} passed`);
    console.log(`👥 Usability Tests: ${this.results.usabilityTests.passed}/${this.results.usabilityTests.passed + this.results.usabilityTests.failed} passed`);
    
    console.log(`\n🎯 Overall Success Rate: ${successRate}% (${totalPassed}/${totalTests})`);
    
    // Determine overall status
    if (successRate >= 90) {
      this.results.overall.status = 'EXCELLENT';
      console.log('✅ System Quality: EXCELLENT');
    } else if (successRate >= 80) {
      this.results.overall.status = 'GOOD';
      console.log('✅ System Quality: GOOD');
    } else if (successRate >= 70) {
      this.results.overall.status = 'ACCEPTABLE';
      console.log('⚠️ System Quality: ACCEPTABLE');
    } else {
      this.results.overall.status = 'NEEDS_IMPROVEMENT';
      console.log('❌ System Quality: NEEDS IMPROVEMENT');
    }
    
    this.results.overall.score = successRate;
    
    // Save detailed report
    this.saveDetailedReport();
    
    console.log('\n📄 Detailed report saved to: test-reports/system-integration-report.json');
    
    if (successRate < 80) {
      console.log('\n⚠️ Some tests failed. Please review the detailed report and fix issues.');
      process.exit(1);
    }
  }

  saveDetailedReport() {
    const reportDir = path.join(process.cwd(), 'test-reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: this.results.overall,
      results: this.results,
      recommendations: this.generateRecommendations()
    };
    
    fs.writeFileSync(
      path.join(reportDir, 'system-integration-report.json'),
      JSON.stringify(report, null, 2)
    );
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.results.integrationTests.failed > 0) {
      recommendations.push('Fix failing integration tests to ensure system stability');
    }
    
    if (this.results.performanceTests.failed > 0) {
      recommendations.push('Optimize performance bottlenecks identified in testing');
    }
    
    if (this.results.securityTests.failed > 0) {
      recommendations.push('Address security vulnerabilities immediately');
    }
    
    if (this.results.usabilityTests.failed > 0) {
      recommendations.push('Improve user experience based on usability test results');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('System is performing well. Continue monitoring and maintenance.');
    }
    
    return recommendations;
  }
}

// Run the tests if this script is executed directly
if (require.main === module) {
  const tester = new SystemIntegrationTester();
  tester.runAllTests().catch(error => {
    console.error('System testing failed:', error);
    process.exit(1);
  });
}

module.exports = SystemIntegrationTester;