#!/usr/bin/env node

/**
 * Test Setup Validation Script
 * 
 * Validates that the testing infrastructure is properly configured
 * and all dependencies are available
 */

const fs = require('fs');
const path = require('path');

class TestSetupValidator {
  constructor() {
    this.results = {
      dependencies: [],
      files: [],
      configuration: [],
      overall: { status: 'PENDING', issues: [] }
    };
  }

  async validateSetup() {
    console.log('🔍 Validating Test Setup...\n');
    
    try {
      this.validateDependencies();
      this.validateFiles();
      this.validateConfiguration();
      this.generateValidationReport();
      
    } catch (error) {
      console.error('❌ Test setup validation failed:', error.message);
      throw error;
    }
  }

  validateDependencies() {
    console.log('📦 Checking Dependencies...');
    
    const requiredDependencies = [
      { name: 'axios', location: 'root' },
      { name: 'concurrently', location: 'root' },
      { name: '@nestjs/testing', location: 'backend' },
      { name: 'supertest', location: 'backend' },
      { name: 'jest', location: 'backend' },
      { name: '@testing-library/react', location: 'frontend' },
      { name: '@testing-library/jest-dom', location: 'frontend' }
    ];
    
    requiredDependencies.forEach(dep => {
      const packageJsonPath = dep.location === 'root' 
        ? path.join(process.cwd(), 'package.json')
        : path.join(process.cwd(), dep.location, 'package.json');
      
      if (fs.existsSync(packageJsonPath)) {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        const allDeps = {
          ...packageJson.dependencies,
          ...packageJson.devDependencies
        };
        
        if (allDeps[dep.name]) {
          this.results.dependencies.push({
            name: dep.name,
            location: dep.location,
            version: allDeps[dep.name],
            status: 'FOUND'
          });
          console.log(`  ✅ ${dep.name} (${dep.location}): ${allDeps[dep.name]}`);
        } else {
          this.results.dependencies.push({
            name: dep.name,
            location: dep.location,
            status: 'MISSING'
          });
          console.log(`  ❌ ${dep.name} (${dep.location}): MISSING`);
          this.results.overall.issues.push(`Missing dependency: ${dep.name} in ${dep.location}`);
        }
      } else {
        this.results.dependencies.push({
          name: dep.name,
          location: dep.location,
          status: 'PACKAGE_JSON_MISSING'
        });
        console.log(`  ❌ ${dep.name} (${dep.location}): package.json not found`);
        this.results.overall.issues.push(`Package.json not found in ${dep.location}`);
      }
    });
  }

  validateFiles() {
    console.log('\n📁 Checking Test Files...');
    
    const requiredFiles = [
      { path: 'scripts/system-integration-test.js', description: 'System Integration Test Runner' },
      { path: 'scripts/performance-test.js', description: 'Performance Test Runner' },
      { path: 'scripts/security-test.js', description: 'Security Test Runner' },
      { path: 'scripts/usability-test.js', description: 'Usability Test Runner' },
      { path: 'scripts/coverage-analysis.js', description: 'Coverage Analysis Script' },
      { path: 'scripts/run-quality-assurance.js', description: 'Main QA Runner' },
      { path: 'backend/test/jest-e2e.json', description: 'E2E Jest Configuration' },
      { path: 'backend/test/setup-e2e.ts', description: 'E2E Test Setup' },
      { path: 'backend/test/app.e2e-spec.ts', description: 'App E2E Tests' },
      { path: 'backend/test/auth.e2e-spec.ts', description: 'Auth E2E Tests' },
      { path: 'backend/test/employees.e2e-spec.ts', description: 'Employees E2E Tests' },
      { path: 'docs/TESTING.md', description: 'Testing Documentation' }
    ];
    
    requiredFiles.forEach(file => {
      const filePath = path.join(process.cwd(), file.path);
      
      if (fs.existsSync(filePath)) {
        this.results.files.push({
          path: file.path,
          description: file.description,
          status: 'EXISTS'
        });
        console.log(`  ✅ ${file.path}: ${file.description}`);
      } else {
        this.results.files.push({
          path: file.path,
          description: file.description,
          status: 'MISSING'
        });
        console.log(`  ❌ ${file.path}: MISSING`);
        this.results.overall.issues.push(`Missing file: ${file.path}`);
      }
    });
  }

  validateConfiguration() {
    console.log('\n⚙️ Checking Configuration...');
    
    const configurations = [
      {
        name: 'Root Package.json Scripts',
        check: () => {
          const packageJsonPath = path.join(process.cwd(), 'package.json');
          if (fs.existsSync(packageJsonPath)) {
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            const requiredScripts = ['qa:full', 'qa:integration', 'qa:performance', 'qa:security', 'qa:usability'];
            const missingScripts = requiredScripts.filter(script => !packageJson.scripts[script]);
            
            if (missingScripts.length === 0) {
              return { status: 'VALID', message: 'All QA scripts configured' };
            } else {
              return { status: 'INVALID', message: `Missing scripts: ${missingScripts.join(', ')}` };
            }
          }
          return { status: 'INVALID', message: 'Package.json not found' };
        }
      },
      {
        name: 'Backend Jest Configuration',
        check: () => {
          const packageJsonPath = path.join(process.cwd(), 'backend', 'package.json');
          if (fs.existsSync(packageJsonPath)) {
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            
            if (packageJson.jest) {
              return { status: 'VALID', message: 'Jest configuration found' };
            } else {
              return { status: 'INVALID', message: 'Jest configuration missing' };
            }
          }
          return { status: 'INVALID', message: 'Backend package.json not found' };
        }
      },
      {
        name: 'E2E Jest Configuration',
        check: () => {
          const e2eConfigPath = path.join(process.cwd(), 'backend', 'test', 'jest-e2e.json');
          if (fs.existsSync(e2eConfigPath)) {
            try {
              JSON.parse(fs.readFileSync(e2eConfigPath, 'utf8'));
              return { status: 'VALID', message: 'E2E Jest configuration valid' };
            } catch (error) {
              return { status: 'INVALID', message: 'E2E Jest configuration invalid JSON' };
            }
          }
          return { status: 'INVALID', message: 'E2E Jest configuration not found' };
        }
      },
      {
        name: 'Test Reports Directory',
        check: () => {
          const reportsDir = path.join(process.cwd(), 'test-reports');
          if (!fs.existsSync(reportsDir)) {
            try {
              fs.mkdirSync(reportsDir, { recursive: true });
              return { status: 'VALID', message: 'Test reports directory created' };
            } catch (error) {
              return { status: 'INVALID', message: 'Cannot create test reports directory' };
            }
          }
          return { status: 'VALID', message: 'Test reports directory exists' };
        }
      }
    ];
    
    configurations.forEach(config => {
      const result = config.check();
      this.results.configuration.push({
        name: config.name,
        ...result
      });
      
      console.log(`  ${result.status === 'VALID' ? '✅' : '❌'} ${config.name}: ${result.message}`);
      
      if (result.status === 'INVALID') {
        this.results.overall.issues.push(`Configuration issue: ${config.name} - ${result.message}`);
      }
    });
  }

  generateValidationReport() {
    console.log('\n📊 Test Setup Validation Report');
    console.log('================================\n');
    
    const totalDeps = this.results.dependencies.length;
    const foundDeps = this.results.dependencies.filter(d => d.status === 'FOUND').length;
    
    const totalFiles = this.results.files.length;
    const existingFiles = this.results.files.filter(f => f.status === 'EXISTS').length;
    
    const totalConfigs = this.results.configuration.length;
    const validConfigs = this.results.configuration.filter(c => c.status === 'VALID').length;
    
    console.log('📦 Dependencies:', `${foundDeps}/${totalDeps} found`);
    console.log('📁 Test Files:', `${existingFiles}/${totalFiles} exist`);
    console.log('⚙️ Configuration:', `${validConfigs}/${totalConfigs} valid`);
    
    const overallScore = Math.round(((foundDeps + existingFiles + validConfigs) / (totalDeps + totalFiles + totalConfigs)) * 100);
    
    console.log(`\n🎯 Overall Setup Score: ${overallScore}%`);
    
    if (this.results.overall.issues.length === 0) {
      this.results.overall.status = 'VALID';
      console.log('✅ Test setup is valid and ready to use!');
    } else {
      this.results.overall.status = 'INVALID';
      console.log('❌ Test setup has issues that need to be resolved:');
      this.results.overall.issues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
    }
    
    // Save validation report
    this.saveValidationReport(overallScore);
    
    console.log('\n📄 Validation report saved to: test-reports/test-setup-validation.json');
    
    return {
      status: this.results.overall.status,
      score: overallScore,
      issues: this.results.overall.issues
    };
  }

  saveValidationReport(overallScore) {
    const reportDir = path.join(process.cwd(), 'test-reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        status: this.results.overall.status,
        score: overallScore,
        issues: this.results.overall.issues
      },
      details: {
        dependencies: this.results.dependencies,
        files: this.results.files,
        configuration: this.results.configuration
      }
    };
    
    fs.writeFileSync(
      path.join(reportDir, 'test-setup-validation.json'),
      JSON.stringify(report, null, 2)
    );
  }
}

// Run validation if this script is executed directly
if (require.main === module) {
  const validator = new TestSetupValidator();
  validator.validateSetup().catch(error => {
    console.error('Test setup validation failed:', error);
    process.exit(1);
  });
}

module.exports = TestSetupValidator;