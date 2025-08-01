#!/usr/bin/env node

/**
 * Usability Testing Script
 * 
 * Tests user experience and interface usability including:
 * - Frontend accessibility
 * - API usability
 * - Error handling and user feedback
 * - Navigation and user flows
 * - Responsive design
 * - Performance from user perspective
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

class UsabilityTester {
  constructor(frontendUrl = 'http://localhost:3000', backendUrl = 'http://localhost:3001') {
    this.frontendUrl = frontendUrl;
    this.backendUrl = backendUrl;
    this.results = {
      accessibility: [],
      apiUsability: [],
      errorHandling: [],
      userFlows: [],
      responsiveDesign: [],
      userFeedback: []
    };
  }

  async runUsabilityTests() {
    console.log('👥 Starting Usability Tests...\n');

    try {
      await this.testAccessibility();
      await this.testAPIUsability();
      await this.testErrorHandling();
      await this.testUserFlows();
      await this.testResponsiveDesign();
      await this.testUserFeedback();
      
      this.generateUsabilityReport();
      
    } catch (error) {
      console.error('❌ Usability testing failed:', error.message);
      throw error;
    }
  }

  async testAccessibility() {
    console.log('♿ Testing Accessibility...');
    
    const tests = [
      {
        name: 'Frontend Accessibility',
        test: async () => {
          try {
            const response = await axios.get(this.frontendUrl, { timeout: 10000 });
            
            if (response.status === 200) {
              const htmlContent = response.data;
              
              // Basic accessibility checks
              const hasTitle = htmlContent.includes('<title>');
              const hasLang = htmlContent.includes('lang=');
              const hasMetaViewport = htmlContent.includes('viewport');
              
              const accessibilityScore = [hasTitle, hasLang, hasMetaViewport].filter(Boolean).length;
              
              return {
                status: accessibilityScore >= 2 ? 'PASS' : 'FAIL',
                message: `Accessibility features: ${accessibilityScore}/3 (title: ${hasTitle}, lang: ${hasLang}, viewport: ${hasMetaViewport})`
              };
            } else {
              return { status: 'FAIL', message: 'Frontend not accessible' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Frontend accessibility failed: ${error.message}` };
          }
        }
      },
      {
        name: 'API Documentation Accessibility',
        test: async () => {
          try {
            const response = await axios.get(`${this.backendUrl}/api-docs`, { timeout: 5000 });
            if (response.status === 200) {
              return { status: 'PASS', message: 'API documentation is accessible' };
            } else {
              return { status: 'FAIL', message: 'API documentation not accessible' };
            }
          } catch (error) {
            return { status: 'WARN', message: 'API documentation may not be enabled' };
          }
        }
      },
      {
        name: 'Health Check Accessibility',
        test: async () => {
          try {
            const response = await axios.get(`${this.backendUrl}/health`, { timeout: 5000 });
            if (response.status === 200 && response.data.status === 'ok') {
              return { status: 'PASS', message: 'Health check endpoint accessible and functional' };
            } else {
              return { status: 'FAIL', message: 'Health check endpoint not working properly' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Health check failed: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  ♿ Testing ${test.name}...`);
        const result = await test.test();
        this.results.accessibility.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.accessibility.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testAPIUsability() {
    console.log('\n🔌 Testing API Usability...');
    
    const tests = [
      {
        name: 'Consistent Response Format',
        test: async () => {
          try {
            const response = await axios.get(`${this.backendUrl}/health`);
            const data = response.data;
            
            // Check for consistent response structure
            const hasStatus = 'status' in data;
            const hasTimestamp = 'timestamp' in data;
            
            if (hasStatus && hasTimestamp) {
              return { status: 'PASS', message: 'API responses follow consistent format' };
            } else {
              return { status: 'FAIL', message: 'API response format inconsistent' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `API format test failed: ${error.message}` };
          }
        }
      },
      {
        name: 'Error Response Clarity',
        test: async () => {
          try {
            await axios.get(`${this.backendUrl}/nonexistent-endpoint`);
            return { status: 'FAIL', message: 'Should return error for nonexistent endpoint' };
          } catch (error) {
            if (error.response && error.response.status === 404) {
              const errorData = error.response.data;
              
              if (errorData.error && errorData.error.message) {
                return { status: 'PASS', message: 'Error responses are clear and structured' };
              } else {
                return { status: 'FAIL', message: 'Error responses lack clear messaging' };
              }
            }
            return { status: 'FAIL', message: `Unexpected error response: ${error.message}` };
          }
        }
      },
      {
        name: 'HTTP Status Code Correctness',
        test: async () => {
          const testCases = [
            { endpoint: '/health', expectedStatus: 200, description: 'Health check' },
            { endpoint: '/nonexistent', expectedStatus: 404, description: 'Not found' }
          ];
          
          let correctStatuses = 0;
          
          for (const testCase of testCases) {
            try {
              const response = await axios.get(`${this.backendUrl}${testCase.endpoint}`);
              if (response.status === testCase.expectedStatus) {
                correctStatuses++;
              }
            } catch (error) {
              if (error.response && error.response.status === testCase.expectedStatus) {
                correctStatuses++;
              }
            }
          }
          
          if (correctStatuses === testCases.length) {
            return { status: 'PASS', message: 'HTTP status codes are correct' };
          } else {
            return { status: 'FAIL', message: `${correctStatuses}/${testCases.length} status codes correct` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🔌 Testing ${test.name}...`);
        const result = await test.test();
        this.results.apiUsability.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.apiUsability.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testErrorHandling() {
    console.log('\n🚨 Testing Error Handling...');
    
    const tests = [
      {
        name: 'Graceful Error Responses',
        test: async () => {
          try {
            await axios.post(`${this.backendUrl}/auth/login`, {
              email: 'invalid-email',
              password: 'wrong-password'
            });
            return { status: 'FAIL', message: 'Should return error for invalid login' };
          } catch (error) {
            if (error.response && error.response.data) {
              const errorData = error.response.data;
              
              if (errorData.success === false && errorData.error && errorData.error.message) {
                return { status: 'PASS', message: 'Error responses are graceful and informative' };
              } else {
                return { status: 'FAIL', message: 'Error responses lack proper structure' };
              }
            }
            return { status: 'FAIL', message: 'Error handling not working properly' };
          }
        }
      },
      {
        name: 'Validation Error Messages',
        test: async () => {
          try {
            await axios.post(`${this.backendUrl}/auth/register`, {
              email: 'invalid-email',
              password: '123',
              firstName: '',
              lastName: ''
            });
            return { status: 'FAIL', message: 'Should return validation errors' };
          } catch (error) {
            if (error.response && error.response.status === 400) {
              const errorData = error.response.data;
              
              if (errorData.error && errorData.error.message) {
                return { status: 'PASS', message: 'Validation error messages are provided' };
              } else {
                return { status: 'FAIL', message: 'Validation errors lack clear messages' };
              }
            }
            return { status: 'FAIL', message: 'Validation error handling not working' };
          }
        }
      },
      {
        name: 'Server Error Handling',
        test: async () => {
          // This test simulates a server error scenario
          try {
            // Try to access a protected endpoint without proper authentication
            await axios.get(`${this.backendUrl}/employees`);
            return { status: 'FAIL', message: 'Should return authentication error' };
          } catch (error) {
            if (error.response && error.response.status === 401) {
              const errorData = error.response.data;
              
              if (errorData.success === false && errorData.error) {
                return { status: 'PASS', message: 'Server errors are handled gracefully' };
              } else {
                return { status: 'FAIL', message: 'Server error responses need improvement' };
              }
            }
            return { status: 'WARN', message: 'Server error handling test inconclusive' };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🚨 Testing ${test.name}...`);
        const result = await test.test();
        this.results.errorHandling.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.errorHandling.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testUserFlows() {
    console.log('\n🔄 Testing User Flows...');
    
    const tests = [
      {
        name: 'Registration Flow',
        test: async () => {
          try {
            const response = await axios.post(`${this.backendUrl}/auth/register`, {
              email: 'userflow-test@example.com',
              password: 'Test123!',
              firstName: 'UserFlow',
              lastName: 'Test'
            });
            
            if (response.status === 201 && response.data.success && response.data.data.access_token) {
              return { status: 'PASS', message: 'Registration flow works correctly' };
            } else {
              return { status: 'FAIL', message: 'Registration flow incomplete' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Registration flow failed: ${error.message}` };
          }
        }
      },
      {
        name: 'Login Flow',
        test: async () => {
          try {
            // First register a user
            await axios.post(`${this.backendUrl}/auth/register`, {
              email: 'loginflow-test@example.com',
              password: 'Test123!',
              firstName: 'LoginFlow',
              lastName: 'Test'
            });
            
            // Then try to login
            const loginResponse = await axios.post(`${this.backendUrl}/auth/login`, {
              email: 'loginflow-test@example.com',
              password: 'Test123!'
            });
            
            if (loginResponse.status === 200 && loginResponse.data.success && loginResponse.data.data.access_token) {
              return { status: 'PASS', message: 'Login flow works correctly' };
            } else {
              return { status: 'FAIL', message: 'Login flow incomplete' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Login flow failed: ${error.message}` };
          }
        }
      },
      {
        name: 'Authentication Required Flow',
        test: async () => {
          try {
            // Try to access protected resource without authentication
            await axios.get(`${this.backendUrl}/employees`);
            return { status: 'FAIL', message: 'Protected resources should require authentication' };
          } catch (error) {
            if (error.response && error.response.status === 401) {
              return { status: 'PASS', message: 'Authentication required flow works correctly' };
            } else {
              return { status: 'FAIL', message: 'Authentication flow not working properly' };
            }
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  🔄 Testing ${test.name}...`);
        const result = await test.test();
        this.results.userFlows.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.userFlows.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testResponsiveDesign() {
    console.log('\n📱 Testing Responsive Design...');
    
    const tests = [
      {
        name: 'Mobile Viewport Meta Tag',
        test: async () => {
          try {
            const response = await axios.get(this.frontendUrl, { timeout: 10000 });
            const htmlContent = response.data;
            
            if (htmlContent.includes('viewport') && htmlContent.includes('width=device-width')) {
              return { status: 'PASS', message: 'Mobile viewport meta tag present' };
            } else {
              return { status: 'FAIL', message: 'Mobile viewport meta tag missing' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Responsive design test failed: ${error.message}` };
          }
        }
      },
      {
        name: 'CSS Framework Detection',
        test: async () => {
          try {
            const response = await axios.get(this.frontendUrl, { timeout: 10000 });
            const htmlContent = response.data;
            
            // Check for Bootstrap or other responsive frameworks
            const hasBootstrap = htmlContent.includes('bootstrap') || htmlContent.includes('Bootstrap');
            const hasResponsiveCSS = htmlContent.includes('responsive') || htmlContent.includes('media-query');
            
            if (hasBootstrap || hasResponsiveCSS) {
              return { status: 'PASS', message: 'Responsive CSS framework detected' };
            } else {
              return { status: 'WARN', message: 'No responsive framework detected' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `CSS framework detection failed: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  📱 Testing ${test.name}...`);
        const result = await test.test();
        this.results.responsiveDesign.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.responsiveDesign.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  async testUserFeedback() {
    console.log('\n💬 Testing User Feedback...');
    
    const tests = [
      {
        name: 'Success Response Feedback',
        test: async () => {
          try {
            const response = await axios.get(`${this.backendUrl}/health`);
            
            if (response.data.success !== undefined || response.data.status === 'ok') {
              return { status: 'PASS', message: 'Success responses provide clear feedback' };
            } else {
              return { status: 'FAIL', message: 'Success responses lack clear feedback' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Success feedback test failed: ${error.message}` };
          }
        }
      },
      {
        name: 'Error Response Feedback',
        test: async () => {
          try {
            await axios.post(`${this.backendUrl}/auth/login`, {
              email: 'nonexistent@example.com',
              password: 'wrongpassword'
            });
            return { status: 'FAIL', message: 'Should return error for invalid credentials' };
          } catch (error) {
            if (error.response && error.response.data) {
              const errorData = error.response.data;
              
              if (errorData.success === false && errorData.error && errorData.error.message) {
                return { status: 'PASS', message: 'Error responses provide helpful feedback' };
              } else {
                return { status: 'FAIL', message: 'Error responses lack helpful feedback' };
              }
            }
            return { status: 'FAIL', message: 'Error feedback test inconclusive' };
          }
        }
      },
      {
        name: 'Loading State Indication',
        test: async () => {
          try {
            const start = Date.now();
            await axios.get(`${this.backendUrl}/health`);
            const responseTime = Date.now() - start;
            
            // If response takes more than 1 second, loading states become important
            if (responseTime > 1000) {
              return { status: 'WARN', message: 'Slow responses may need loading indicators' };
            } else {
              return { status: 'PASS', message: 'Response time acceptable for user experience' };
            }
          } catch (error) {
            return { status: 'FAIL', message: `Loading state test failed: ${error.message}` };
          }
        }
      }
    ];

    for (const test of tests) {
      try {
        console.log(`  💬 Testing ${test.name}...`);
        const result = await test.test();
        this.results.userFeedback.push({
          test: test.name,
          ...result
        });
        console.log(`    ${result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌'} ${result.message}`);
      } catch (error) {
        this.results.userFeedback.push({
          test: test.name,
          status: 'ERROR',
          message: error.message
        });
        console.log(`    ❌ Error: ${error.message}`);
      }
    }
  }

  generateUsabilityReport() {
    console.log('\n👥 Usability Test Report');
    console.log('========================\n');
    
    const categories = [
      { name: 'Accessibility', results: this.results.accessibility },
      { name: 'API Usability', results: this.results.apiUsability },
      { name: 'Error Handling', results: this.results.errorHandling },
      { name: 'User Flows', results: this.results.userFlows },
      { name: 'Responsive Design', results: this.results.responsiveDesign },
      { name: 'User Feedback', results: this.results.userFeedback }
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
      
      console.log(`👥 ${category.name}: ${passed}/${total} passed${warnings > 0 ? ` (${warnings} warnings)` : ''}`);
    });
    
    const successRate = Math.round((totalPassed / totalTests) * 100);
    
    console.log(`\n🎯 Overall Usability Score: ${successRate}% (${totalPassed}/${totalTests})`);
    if (totalWarnings > 0) {
      console.log(`⚠️ Warnings: ${totalWarnings}`);
    }
    
    if (successRate >= 90) {
      console.log('✅ Usability Level: EXCELLENT');
    } else if (successRate >= 80) {
      console.log('✅ Usability Level: GOOD');
    } else if (successRate >= 70) {
      console.log('⚠️ Usability Level: ACCEPTABLE');
    } else {
      console.log('❌ Usability Level: NEEDS IMPROVEMENT');
    }
    
    // Generate recommendations
    const recommendations = this.generateRecommendations();
    if (recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      recommendations.forEach(rec => {
        console.log(`  - ${rec}`);
      });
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
      results: this.results,
      recommendations
    };
    
    fs.writeFileSync(
      path.join(reportDir, 'usability-test-report.json'),
      JSON.stringify(report, null, 2)
    );
    
    console.log('\n📄 Detailed usability report saved to: test-reports/usability-test-report.json');
    
    return {
      successRate,
      totalPassed,
      totalTests,
      totalWarnings,
      results: this.results,
      recommendations
    };
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Check accessibility issues
    const accessibilityFailed = this.results.accessibility.filter(r => r.status === 'FAIL').length;
    if (accessibilityFailed > 0) {
      recommendations.push('Improve accessibility features (title tags, lang attributes, viewport meta tags)');
    }
    
    // Check API usability issues
    const apiUsabilityFailed = this.results.apiUsability.filter(r => r.status === 'FAIL').length;
    if (apiUsabilityFailed > 0) {
      recommendations.push('Standardize API response formats and improve error messaging');
    }
    
    // Check error handling issues
    const errorHandlingFailed = this.results.errorHandling.filter(r => r.status === 'FAIL').length;
    if (errorHandlingFailed > 0) {
      recommendations.push('Enhance error handling with more informative and user-friendly messages');
    }
    
    // Check user flow issues
    const userFlowsFailed = this.results.userFlows.filter(r => r.status === 'FAIL').length;
    if (userFlowsFailed > 0) {
      recommendations.push('Fix broken user flows to ensure smooth user experience');
    }
    
    // Check responsive design warnings
    const responsiveWarnings = this.results.responsiveDesign.filter(r => r.status === 'WARN').length;
    if (responsiveWarnings > 0) {
      recommendations.push('Consider implementing responsive design framework for better mobile experience');
    }
    
    // Check user feedback issues
    const feedbackFailed = this.results.userFeedback.filter(r => r.status === 'FAIL').length;
    if (feedbackFailed > 0) {
      recommendations.push('Improve user feedback mechanisms for better user experience');
    }
    
    return recommendations;
  }
}

// Run usability tests if this script is executed directly
if (require.main === module) {
  const tester = new UsabilityTester();
  tester.runUsabilityTests().catch(error => {
    console.error('Usability testing failed:', error);
    process.exit(1);
  });
}

module.exports = UsabilityTester;