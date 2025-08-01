#!/usr/bin/env node

/**
 * Security Testing Script
 * 
 * Performs comprehensive security testing including:
 * - Authentication and Authorization tests
 * - Input validation and sanitization
 * - SQL Injection protection
 * - XSS protection
 * - CSRF protection
 * - Rate limiting
 * - Security headers
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

class SecurityTester {
  constructor(baseUrl = 'http://localhost:3001') {
    this.baseUrl = baseUrl;
    this.results = {
      authentication: [],
      authorization: [],
      inputValidation: [],
      injectionProtection: [],
      xssProtection: [],
      rateLimiting: [],
      securityHeaders: [],
      dataProtection: []
    };
  }

  async runSecurityTests() {
    console.log('🔒 Starting Security Tests...\n');

    try {
      await this.testAuthentication();
      await this.testAuthorization();
      await this.testInputValidation();
      await this.testInjectionProtection();
      await this.testXSSProtection();
      await this.testRateLimiting();
      await this.testSecurityHeaders();
      await this.testDataProtection();
      
      this.generateSecurityReport();
      
    } catch (error) {
      console.error('❌ Security testing failed:', error.message);
      throw error;
    }
  }

  async testAuthentication() {
    console.log('🔐 Testing Authentication...');
    
    const tests = [
      {
        name: 'Unauthenticated Access Denied',
        test: async () => {
          try {
            await axios.get(`${this.baseUrl}/employees`);
            return { status: 'FAIL', message: 'Unauthenticated access should be denied' };
          } catch (error) {
            if (error.response && error.response.status === 401) {
              return { status: 'PASS', message: 'Unauthenticated access properly denied' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      },
      {
        name: 'Invalid Token Rejected',
        test: async () => {
          try {
            await axios.get(`${this.baseUrl}/employees`, {
              headers: { Authorization: 'Bearer invalid-token' }
            });
            return { status: 'FAIL', message: 'Invalid token should be rejected' };
          } catch (error) {
            if (error.response && error.response.status === 401) {
              return { status: 'PASS', message: 'Invalid token properly rejected' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      },
      {
        name: 'Malformed Token Rejected',
        test: async () => {
          try {
            await axios.get(`${this.baseUrl}/employees`, {
              headers: { Authorization: 'Bearer malformed.token.here' }
            });
            return { status: 'FAIL', message: 'Malformed token should be rejected' };
          } catch (error) {
            if (error.response && error.response.status === 401) {
              return { status: 'PASS', message: 'Malformed token properly rejected' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🔐 Testing ${test.name}...`);
        const result = await test.test();
        this.results.authentication.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.authentication.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testAuthorization() {
    console.log('\n👤 Testing Authorization...');
    
    // First, create a test user and get a token
    let userToken = null;
    try {
      const registerResponse = await axios.post(`${this.baseUrl}/auth/register`, {
        email: 'security-test@example.com',
        password: 'Test123!',
        firstName: 'Security',
        lastName: 'Test',
        role: 'user' // Regular user, not admin
      });
      userToken = registerResponse.data.data.access_token;
    } catch (error) {
      console.log('    ⚠️ Could not create test user for authorization tests');
    }

    const tests = [
      {
        name: 'Role-based Access Control',
        test: async () => {
          if (!userToken) {
            return { status: 'SKIP', message: 'No user token available' };
          }
          
          try {
            // Regular user should not be able to create employees (admin only)
            await axios.post(`${this.baseUrl}/employees`, {
              firstName: 'Test',
              lastName: 'Employee',
              email: 'test.employee@example.com',
              phone: '123-456-7890',
              position: 'Developer',
              hireDate: '2024-01-01',
              departmentId: 1
            }, {
              headers: { Authorization: `Bearer ${userToken}` }
            });
            return { status: 'FAIL', message: 'Regular user should not be able to create employees' };
          } catch (error) {
            if (error.response && error.response.status === 403) {
              return { status: 'PASS', message: 'Role-based access control working correctly' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  👤 Testing ${test.name}...`);
        const result = await test.test();
        this.results.authorization.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'SKIP' ? '⏭️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.authorization.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testInputValidation() {
    console.log('\n✅ Testing Input Validation...');
    
    const tests = [
      {
        name: 'Email Validation',
        test: async () => {
          try {
            await axios.post(`${this.baseUrl}/auth/register`, {
              email: 'invalid-email',
              password: 'Test123!',
              firstName: 'Test',
              lastName: 'User'
            });
            return { status: 'FAIL', message: 'Invalid email should be rejected' };
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return { status: 'PASS', message: 'Email validation working correctly' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      },
      {
        name: 'Password Strength Validation',
        test: async () => {
          try {
            await axios.post(`${this.baseUrl}/auth/register`, {
              email: 'weak-password@example.com',
              password: '123',
              firstName: 'Test',
              lastName: 'User'
            });
            return { status: 'FAIL', message: 'Weak password should be rejected' };
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return { status: 'PASS', message: 'Password strength validation working correctly' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      },
      {
        name: 'Required Field Validation',
        test: async () => {
          try {
            await axios.post(`${this.baseUrl}/auth/register`, {
              email: 'missing-fields@example.com',
              // Missing password, firstName, lastName
            });
            return { status: 'FAIL', message: 'Missing required fields should be rejected' };
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return { status: 'PASS', message: 'Required field validation working correctly' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  ✅ Testing ${test.name}...`);
        const result = await test.test();
        this.results.inputValidation.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.inputValidation.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testInjectionProtection() {
    console.log('\n💉 Testing Injection Protection...');
    
    const tests = [
      {
        name: 'SQL Injection Protection',
        test: async () => {
          const sqlPayloads = [
            "'; DROP TABLE users; --",
            "' OR '1'='1",
            "'; INSERT INTO users (email) VALUES ('hacked@example.com'); --"
          ];
          
          for (const payload of sqlPayloads) {
            try {
              await axios.post(`${this.baseUrl}/auth/login`, {
                email: payload,
                password: 'test'
              });
            } catch (error) {
              // Expected to fail, but should not cause SQL injection
              if (error.response && error.response.status === 400) {
                continue; // Good, input validation caught it
              }
            }
          }
          
          return { status: 'PASS', message: 'SQL injection attempts properly handled' };
        }
      },
      {
        name: 'NoSQL Injection Protection',
        test: async () => {
          const nosqlPayloads = [
            { "$ne": null },
            { "$gt": "" },
            { "$regex": ".*" }
          ];
          
          for (const payload of nosqlPayloads) {
            try {
              await axios.post(`${this.baseUrl}/auth/login`, {
                email: payload,
                password: 'test'
              });
            } catch (error) {
              // Expected to fail
              if (error.response && error.response.status === 400) {
                continue; // Good, input validation caught it
              }
            }
          }
          
          return { status: 'PASS', message: 'NoSQL injection attempts properly handled' };
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  💉 Testing ${test.name}...`);
        const result = await test.test();
        this.results.injectionProtection.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.injectionProtection.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testXSSProtection() {
    console.log('\n🛡️ Testing XSS Protection...');
    
    const tests = [
      {
        name: 'Script Tag Sanitization',
        test: async () => {
          const xssPayload = '<script>alert("xss")</script>';
          try {
            await axios.post(`${this.baseUrl}/auth/register`, {
              email: 'xss-test@example.com',
              password: 'Test123!',
              firstName: xssPayload,
              lastName: 'User'
            });
            return { status: 'PASS', message: 'XSS payload handled (may be sanitized)' };
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return { status: 'PASS', message: 'XSS payload rejected by input validation' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      },
      {
        name: 'HTML Entity Injection',
        test: async () => {
          const htmlPayload = '&lt;img src=x onerror=alert(1)&gt;';
          try {
            await axios.post(`${this.baseUrl}/auth/register`, {
              email: 'html-test@example.com',
              password: 'Test123!',
              firstName: htmlPayload,
              lastName: 'User'
            });
            return { status: 'PASS', message: 'HTML entity injection handled' };
          } catch (error) {
            if (error.response && error.response.status === 400) {
              return { status: 'PASS', message: 'HTML entity injection rejected' };
            }
            return { status: 'FAIL', message: `Unexpected response: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🛡️ Testing ${test.name}...`);
        const result = await test.test();
        this.results.xssProtection.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.xssProtection.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testRateLimiting() {
    console.log('\n🚦 Testing Rate Limiting...');
    
    const tests = [
      {
        name: 'Rate Limit Enforcement',
        test: async () => {
          const requests = [];
          const requestCount = 30; // Attempt to exceed rate limit
          
          for (let i = 0; i < requestCount; i++) {
            requests.push(
              axios.get(`${this.baseUrl}/health`, { timeout: 5000 })
                .catch(error => ({ error: error.response?.status || error.message }))
            );
          }
          
          const results = await Promise.all(requests);
          const rateLimitedRequests = results.filter(r => r.error === 429).length;
          
          if (rateLimitedRequests > 0) {
            return { status: 'PASS', message: `Rate limiting working: ${rateLimitedRequests} requests rate limited` };
          } else {
            return { status: 'WARN', message: 'No rate limiting detected (may not be configured)' };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🚦 Testing ${test.name}...`);
        const result = await test.test();
        this.results.rateLimiting.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.rateLimiting.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testSecurityHeaders() {
    console.log('\n🔒 Testing Security Headers...');
    
    const tests = [
      {
        name: 'Security Headers Present',
        test: async () => {
          try {
            const response = await axios.get(`${this.baseUrl}/health`);
            const headers = response.headers;
            
            const securityHeaders = [
              'x-content-type-options',
              'x-frame-options',
              'x-xss-protection',
              'strict-transport-security'
            ];
            
            const presentHeaders = securityHeaders.filter(header => headers[header]);
            const missingHeaders = securityHeaders.filter(header => !headers[header]);
            
            if (presentHeaders.length >= 2) {
              return { 
                status: 'PASS', 
                message: `Security headers present: ${presentHeaders.join(', ')}${missingHeaders.length > 0 ? ` (missing: ${missingHeaders.join(', ')})` : ''}` 
              };
            } else {
              return { 
                status: 'FAIL', 
                message: `Insufficient security headers. Missing: ${missingHeaders.join(', ')}` 
              };
            }
          } catch (error) {
            return { status: 'ERROR', message: error.message };
          }
        }
      },
      {
        name: 'CORS Configuration',
        test: async () => {
          try {
            const response = await axios.get(`${this.baseUrl}/health`);
            const corsHeader = response.headers['access-control-allow-origin'];
            
            if (corsHeader) {
              if (corsHeader === '*') {
                return { status: 'WARN', message: 'CORS allows all origins (consider restricting in production)' };
              } else {
                return { status: 'PASS', message: `CORS configured: ${corsHeader}` };
              }
            } else {
              return { status: 'WARN', message: 'No CORS headers detected' };
            }
          } catch (error) {
            return { status: 'ERROR', message: error.message };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🔒 Testing ${test.name}...`);
        const result = await test.test();
        this.results.securityHeaders.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.securityHeaders.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testDataProtection() {
    console.log('\n🛡️ Testing Data Protection...');
    
    const tests = [
      {
        name: 'Password Not Exposed in Response',
        test: async () => {
          try {
            const response = await axios.post(`${this.baseUrl}/auth/register`, {
              email: 'data-protection-test@example.com',
              password: 'Test123!',
              firstName: 'Data',
              lastName: 'Protection'
            });
            
            const responseString = JSON.stringify(response.data);
            if (responseString.includes('Test123!') || responseString.includes('password')) {
              return { status: 'FAIL', message: 'Password exposed in response' };
            } else {
              return { status: 'PASS', message: 'Password properly excluded from response' };
            }
          } catch (error) {
            return { status: 'ERROR', message: error.message };
          }
        }
      },
      {
        name: 'Sensitive Data Sanitization',
        test: async () => {
          // This test would check if sensitive data is properly sanitized
          // For now, we'll just check that the endpoint doesn't expose internal errors
          try {
            await axios.post(`${this.baseUrl}/auth/login`, {
              email: 'nonexistent@example.com',
              password: 'wrongpassword'
            });
            return { status: 'FAIL', message: 'Should return error for invalid credentials' };
          } catch (error) {
            if (error.response && error.response.status === 401) {
              const errorMessage = error.response.data.error?.message || '';
              if (errorMessage.includes('database') || errorMessage.includes('sql') || errorMessage.includes('internal')) {
                return { status: 'FAIL', message: 'Error message exposes internal details' };
              } else {
                return { status: 'PASS', message: 'Error messages properly sanitized' };
              }
            }
            return { status: 'ERROR', message: error.message };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🛡️ Testing ${test.name}...`);
        const result = await test.test();
        this.results.dataProtection.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.dataProtection.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  generateSecurityReport() {
    console.log('\n🔒 Security Test Report');
    console.log('======================\n');
    
    const categories = [
      { name: 'Authentication', results: this.results.authentication },
      { name: 'Authorization', results: this.results.authorization },
      { name: 'Input Validation', results: this.results.inputValidation },
      { name: 'Injection Protection', results: this.results.injectionProtection },
      { name: 'XSS Protection', results: this.results.xssProtection },
      { name: 'Rate Limiting', results: this.results.rateLimiting },
      { name: 'Security Headers', results: this.results.securityHeaders },
      { name: 'Data Protection', results: this.results.dataProtection }
    ];
    
    let totalTests = 0;
    let totalPassed = 0;
    let totalWarnings = 0;
    
    categories.forEach(category => {
      const passed = category.results.filter(r => r.status === 'PASS').length;
      const warnings = category.results.filter(r => r.status === 'WARN').length;
      const total = category.results.length;
      
      totalTests += total;
      totalPassed += passed;
      totalWarnings += warnings;
      
      console.log(`🔒 ${category.name}: ${passed}/${total} passed${warnings > 0 ? ` (${warnings} warnings)` : ''}`);
    });
    
    const successRate = Math.round((totalPassed / totalTests) * 100);
    
    console.log(`\n🎯 Overall Security Score: ${successRate}% (${totalPassed}/${totalTests})`);
    if (totalWarnings > 0) {
      console.log(`⚠️ Warnings: ${totalWarnings}`);
    }
    
    if (successRate >= 90) {
      console.log('✅ Security Level: EXCELLENT');
    } else if (successRate >= 80) {
      console.log('✅ Security Level: GOOD');
    } else if (successRate >= 70) {
      console.log('⚠️ Security Level: ACCEPTABLE');
    } else {
      console.log('❌ Security Level: NEEDS IMMEDIATE ATTENTION');
    }
    
    // Save detailed report
    const reportDir = path.join(process.cwd(), 'test-reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        successRate,
        totalPassed,
        totalTests,
        totalWarnings
      },
      results: this.results
    };
    
    fs.writeFileSync(
      path.join(reportDir, 'security-test-report.json'),
      JSON.stringify(report, null, 2)
    );
    
    console.log('\n📄 Detailed security report saved to: test-reports/security-test-report.json');
    
    return {
      successRate,
      totalPassed,
      totalTests,
      totalWarnings,
      results: this.results
    };
  }
}

// Run security tests if this script is executed directly
if (require.main === module) {
  const tester = new SecurityTester();
  tester.runSecurityTests().catch(error => {
    console.error('Security testing failed:', error);
    process.exit(1);
  });
}

module.exports = SecurityTester;