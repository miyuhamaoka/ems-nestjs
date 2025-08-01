#!/usr/bin/env node

/**
 * Quality Assurance Test Runner
 * 
 * Orchestrates all quality assurance tests:
 * 1. System Integration Tests
 * 2. Performance Tests
 * 3. Security Tests
 * 4. Usability Tests
 * 
 * Generates comprehensive quality report
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const SystemIntegrationTester = require('./system-integration-test');
const PerformanceTester = require('./performance-test');
const SecurityTester = require('./security-test');
const UsabilityTester = require('./usability-test');

class QualityAssuranceRunner {
  constructor() {
    this.results = {
      integration: null,
      performance: null,
      security: null,
      usability: null,
      overall: {
        status: 'PENDING',
        score: 0,
        timestamp: new Date().toISOString()
      }
    };
    
    this.config = {
      backend: {
        url: 'http://localhost:3001',
        startCommand: 'npm run start:backend',
        healthEndpoint: '/health'
      },
      frontend: {
        url: 'http://localhost:3000',
        startCommand: 'npm run start:frontend'
      },
      waitTime: 30000, // 30 seconds to wait for services to start
      retryAttempts: 3
    };
  }

  async runQualityAssurance() {
    console.log('🚀 Starting Comprehensive Quality Assurance Testing');
    console.log('===================================================\n');
    
    try {
      // Check if services are running
      await this.checkServices();
      
      // Run all test suites
      console.log('📋 Running Integration Tests...');
      this.results.integration = await this.runIntegrationTests();
      
      console.log('\n⚡ Running Performance Tests...');
      this.results.performance = await this.runPerformanceTests();
      
      console.log('\n🔒 Running Security Tests...');
      this.results.security = await this.runSecurityTests();
      
      console.log('\n👥 Running Usability Tests...');
      this.results.usability = await this.runUsabilityTests();
      
      // Generate comprehensive report
      this.generateComprehensiveReport();
      
    } catch (error) {
      console.error('❌ Quality assurance testing failed:', error.message);
      this.results.overall.status = 'FAILED';
      this.generateComprehensiveReport();
      process.exit(1);
    }
  }

  async checkServices() {
    console.log('🔍 Checking service availability...');
    
    const services = [
      { name: 'Backend', url: this.config.backend.url + this.config.backend.healthEndpoint },
      { name: 'Frontend', url: this.config.frontend.url }
    ];
    
    for (const service of services) {
      let attempts = 0;
      let serviceRunning = false;
      
      while (attempts < this.config.retryAttempts && !serviceRunning) {
        try {
          const axios = require('axios');
          await axios.get(service.url, { timeout: 5000 });
          console.log(`  ✅ ${service.name} is running`);
          serviceRunning = true;
        } catch (error) {
          attempts++;
          console.log(`  ⏳ ${service.name} not ready (attempt ${attempts}/${this.config.retryAttempts})`);
          
          if (attempts < this.config.retryAttempts) {
            console.log(`  ⏱️ Waiting 10 seconds before retry...`);
            await this.sleep(10000);
          }
        }
      }
      
      if (!serviceRunning) {
        throw new Error(`${service.name} is not running. Please start the service and try again.`);
      }
    }
    
    console.log('✅ All services are running\n');
  }

  async runIntegrationTests() {
    try {
      console.log('  🧪 Running unit tests...');
      
      // Run backend unit tests
      const backendTestResult = this.runCommand('npm run test:backend:coverage', { 
        cwd: path.join(process.cwd(), 'backend') 
      });
      
      // Run frontend unit tests
      const frontendTestResult = this.runCommand('npm run test:frontend:coverage', { 
        cwd: path.join(process.cwd(), 'frontend') 
      });
      
      // Run E2E tests
      console.log('  🌐 Running E2E tests...');
      const e2eTestResult = this.runCommand('npm run test:e2e', { 
        cwd: path.join(process.cwd(), 'backend') 
      });
      
      const integrationResults = {
        backendTests: backendTestResult.success,
        frontendTests: frontendTestResult.success,
        e2eTests: e2eTestResult.success,
        overall: backendTestResult.success && frontendTestResult.success && e2eTestResult.success
      };
      
      console.log(`  📊 Integration Tests: ${integrationResults.overall ? 'PASSED' : 'FAILED'}`);
      return integrationResults;
      
    } catch (error) {
      console.error('  ❌ Integration tests failed:', error.message);
      return { overall: false, error: error.message };
    }
  }

  async runPerformanceTests() {
    try {
      const performanceTester = new PerformanceTester(this.config.backend.url);
      const results = await performanceTester.runPerformanceTests();
      
      console.log(`  📊 Performance Tests: ${results.successRate >= 80 ? 'PASSED' : 'FAILED'} (${results.successRate}%)`);
      return results;
      
    } catch (error) {
      console.error('  ❌ Performance tests failed:', error.message);
      return { successRate: 0, error: error.message };
    }
  }

  async runSecurityTests() {
    try {
      const securityTester = new SecurityTester(this.config.backend.url);
      const results = await securityTester.runSecurityTests();
      
      console.log(`  📊 Security Tests: ${results.successRate >= 80 ? 'PASSED' : 'FAILED'} (${results.successRate}%)`);
      return results;
      
    } catch (error) {
      console.error('  ❌ Security tests failed:', error.message);
      return { successRate: 0, error: error.message };
    }
  }

  async runUsabilityTests() {
    try {
      const usabilityTester = new UsabilityTester(this.config.frontend.url, this.config.backend.url);
      const results = await usabilityTester.runUsabilityTests();
      
      console.log(`  📊 Usability Tests: ${results.successRate >= 80 ? 'PASSED' : 'FAILED'} (${results.successRate}%)`);
      return results;
      
    } catch (error) {
      console.error('  ❌ Usability tests failed:', error.message);
      return { successRate: 0, error: error.message };
    }
  }

  generateComprehensiveReport() {
    console.log('\n📊 Comprehensive Quality Assurance Report');
    console.log('==========================================\n');
    
    // Calculate overall scores
    const scores = {
      integration: this.results.integration?.overall ? 100 : 0,
      performance: this.results.performance?.successRate || 0,
      security: this.results.security?.successRate || 0,
      usability: this.results.usability?.successRate || 0
    };
    
    const overallScore = Math.round(
      (scores.integration + scores.performance + scores.security + scores.usability) / 4
    );
    
    // Display results
    console.log('📋 Test Suite Results:');
    console.log(`  🧪 Integration Tests: ${scores.integration}% ${scores.integration >= 80 ? '✅' : '❌'}`);
    console.log(`  ⚡ Performance Tests: ${scores.performance}% ${scores.performance >= 80 ? '✅' : '❌'}`);
    console.log(`  🔒 Security Tests: ${scores.security}% ${scores.security >= 80 ? '✅' : '❌'}`);
    console.log(`  👥 Usability Tests: ${scores.usability}% ${scores.usability >= 80 ? '✅' : '❌'}`);
    
    console.log(`\n🎯 Overall Quality Score: ${overallScore}%`);
    
    // Determine quality level
    let qualityLevel, status;
    if (overallScore >= 90) {
      qualityLevel = 'EXCELLENT';
      status = '✅';
    } else if (overallScore >= 80) {
      qualityLevel = 'GOOD';
      status = '✅';
    } else if (overallScore >= 70) {
      qualityLevel = 'ACCEPTABLE';
      status = '⚠️';
    } else {
      qualityLevel = 'NEEDS IMPROVEMENT';
      status = '❌';
    }
    
    console.log(`${status} System Quality Level: ${qualityLevel}`);
    
    this.results.overall.score = overallScore;
    this.results.overall.status = qualityLevel;
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(scores);
    if (recommendations.length > 0) {
      console.log('\n💡 Quality Improvement Recommendations:');
      recommendations.forEach((rec, index) => {
        console.log(`  ${index + 1}. ${rec}`);
      });
    }
    
    // Save comprehensive report
    this.saveComprehensiveReport(scores, recommendations);
    
    // Display summary
    console.log('\n📄 Reports Generated:');
    console.log('  - test-reports/comprehensive-quality-report.json');
    console.log('  - test-reports/system-integration-report.json');
    console.log('  - test-reports/performance-test-report.json');
    console.log('  - test-reports/security-test-report.json');
    console.log('  - test-reports/usability-test-report.json');
    
    // Exit with appropriate code
    if (overallScore < 70) {
      console.log('\n⚠️ Quality score below acceptable threshold. Please address the issues above.');
      process.exit(1);
    } else {
      console.log('\n✅ Quality assurance testing completed successfully!');
    }
  }

  generateRecommendations(scores) {
    const recommendations = [];
    
    if (scores.integration < 80) {
      recommendations.push('Fix failing unit tests and E2E tests to ensure system stability');
    }
    
    if (scores.performance < 80) {
      recommendations.push('Optimize API response times and improve system performance under load');
    }
    
    if (scores.security < 80) {
      recommendations.push('Address security vulnerabilities and strengthen authentication/authorization');
    }
    
    if (scores.usability < 80) {
      recommendations.push('Improve user experience, accessibility, and error handling');
    }
    
    // General recommendations based on overall score
    const overallScore = Math.round((scores.integration + scores.performance + scores.security + scores.usability) / 4);
    
    if (overallScore >= 90) {
      recommendations.push('Excellent quality! Continue monitoring and maintain current standards');
    } else if (overallScore >= 80) {
      recommendations.push('Good quality overall. Focus on areas with lower scores for improvement');
    } else if (overallScore >= 70) {
      recommendations.push('Acceptable quality but needs improvement. Prioritize failing test areas');
    } else {
      recommendations.push('Quality needs significant improvement. Address all failing areas immediately');
    }
    
    return recommendations;
  }

  saveComprehensiveReport(scores, recommendations) {
    const reportDir = path.join(process.cwd(), 'test-reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const comprehensiveReport = {
      timestamp: new Date().toISOString(),
      summary: {
        overallScore: this.results.overall.score,
        qualityLevel: this.results.overall.status,
        scores: scores
      },
      testResults: {
        integration: this.results.integration,
        performance: this.results.performance,
        security: this.results.security,
        usability: this.results.usability
      },
      recommendations: recommendations,
      metadata: {
        testDuration: 'N/A', // Could be calculated if needed
        environment: {
          node: process.version,
          platform: process.platform,
          arch: process.arch
        },
        configuration: this.config
      }
    };
    
    fs.writeFileSync(
      path.join(reportDir, 'comprehensive-quality-report.json'),
      JSON.stringify(comprehensiveReport, null, 2)
    );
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

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Add npm script to package.json
function addQualityAssuranceScript() {
  const packageJsonPath = path.join(process.cwd(), 'package.json');
  
  if (fs.existsSync(packageJsonPath)) {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    if (!packageJson.scripts) {
      packageJson.scripts = {};
    }
    
    packageJson.scripts['qa:full'] = 'node scripts/run-quality-assurance.js';
    packageJson.scripts['qa:integration'] = 'node scripts/system-integration-test.js';
    packageJson.scripts['qa:performance'] = 'node scripts/performance-test.js';
    packageJson.scripts['qa:security'] = 'node scripts/security-test.js';
    packageJson.scripts['qa:usability'] = 'node scripts/usability-test.js';
    
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
    console.log('✅ Added quality assurance scripts to package.json');
  }
}

// Run quality assurance if this script is executed directly
if (require.main === module) {
  // Add scripts to package.json
  addQualityAssuranceScript();
  
  const runner = new QualityAssuranceRunner();
  runner.runQualityAssurance().catch(error => {
    console.error('Quality assurance failed:', error);
    process.exit(1);
  });
}

module.exports = QualityAssuranceRunner;