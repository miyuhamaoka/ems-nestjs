#!/usr/bin/env node

/**
 * Test Coverage Analysis Script
 * 
 * Analyzes test coverage across the entire system and generates
 * detailed coverage reports with recommendations
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class CoverageAnalyzer {
  constructor() {
    this.results = {
      backend: {
        overall: 0,
        statements: 0,
        branches: 0,
        functions: 0,
        lines: 0,
        files: []
      },
      frontend: {
        overall: 0,
        statements: 0,
        branches: 0,
        functions: 0,
        lines: 0,
        files: []
      },
      recommendations: []
    };
    
    this.thresholds = {
      excellent: 90,
      good: 80,
      acceptable: 70,
      poor: 50
    };
  }

  async analyzeCoverage() {
    console.log('📊 Starting Test Coverage Analysis...\n');
    
    try {
      await this.analyzeBackendCoverage();
      await this.analyzeFrontendCoverage();
      this.generateCoverageReport();
      
    } catch (error) {
      console.error('❌ Coverage analysis failed:', error.message);
      throw error;
    }
  }

  async analyzeBackendCoverage() {
    console.log('🔧 Analyzing Backend Test Coverage...');
    
    try {
      // Run backend tests with coverage
      console.log('  Running backend tests with coverage...');
      const backendDir = path.join(process.cwd(), 'backend');
      
      execSync('npm run test:cov', { 
        cwd: backendDir,
        stdio: 'pipe'
      });
      
      // Read coverage report
      const coverageFile = path.join(backendDir, 'coverage', 'coverage-summary.json');
      
      if (fs.existsSync(coverageFile)) {
        const coverageData = JSON.parse(fs.readFileSync(coverageFile, 'utf8'));
        
        if (coverageData.total) {
          this.results.backend = {
            overall: Math.round((
              coverageData.total.statements.pct +
              coverageData.total.branches.pct +
              coverageData.total.functions.pct +
              coverageData.total.lines.pct
            ) / 4),
            statements: coverageData.total.statements.pct,
            branches: coverageData.total.branches.pct,
            functions: coverageData.total.functions.pct,
            lines: coverageData.total.lines.pct,
            files: this.extractFileCoverage(coverageData)
          };
        }
        
        console.log(`  ✅ Backend Coverage: ${this.results.backend.overall}%`);
        console.log(`    - Statements: ${this.results.backend.statements}%`);
        console.log(`    - Branches: ${this.results.backend.branches}%`);
        console.log(`    - Functions: ${this.results.backend.functions}%`);
        console.log(`    - Lines: ${this.results.backend.lines}%`);
        
      } else {
        console.log('  ⚠️ Backend coverage report not found');
        this.results.backend.overall = 0;
      }
      
    } catch (error) {
      console.error('  ❌ Backend coverage analysis failed:', error.message);
      this.results.backend.overall = 0;
    }
  }

  async analyzeFrontendCoverage() {
    console.log('\n⚛️ Analyzing Frontend Test Coverage...');
    
    try {
      // Run frontend tests with coverage
      console.log('  Running frontend tests with coverage...');
      const frontendDir = path.join(process.cwd(), 'frontend');
      
      execSync('npm run test:coverage', { 
        cwd: frontendDir,
        stdio: 'pipe'
      });
      
      // Read coverage report
      const coverageFile = path.join(frontendDir, 'coverage', 'coverage-summary.json');
      
      if (fs.existsSync(coverageFile)) {
        const coverageData = JSON.parse(fs.readFileSync(coverageFile, 'utf8'));
        
        if (coverageData.total) {
          this.results.frontend = {
            overall: Math.round((
              coverageData.total.statements.pct +
              coverageData.total.branches.pct +
              coverageData.total.functions.pct +
              coverageData.total.lines.pct
            ) / 4),
            statements: coverageData.total.statements.pct,
            branches: coverageData.total.branches.pct,
            functions: coverageData.total.functions.pct,
            lines: coverageData.total.lines.pct,
            files: this.extractFileCoverage(coverageData)
          };
        }
        
        console.log(`  ✅ Frontend Coverage: ${this.results.frontend.overall}%`);
        console.log(`    - Statements: ${this.results.frontend.statements}%`);
        console.log(`    - Branches: ${this.results.frontend.branches}%`);
        console.log(`    - Functions: ${this.results.frontend.functions}%`);
        console.log(`    - Lines: ${this.results.frontend.lines}%`);
        
      } else {
        console.log('  ⚠️ Frontend coverage report not found');
        this.results.frontend.overall = 0;
      }
      
    } catch (error) {
      console.error('  ❌ Frontend coverage analysis failed:', error.message);
      this.results.frontend.overall = 0;
    }
  }

  extractFileCoverage(coverageData) {
    const files = [];
    
    Object.keys(coverageData).forEach(filePath => {
      if (filePath !== 'total') {
        const fileData = coverageData[filePath];
        const overallCoverage = Math.round((
          fileData.statements.pct +
          fileData.branches.pct +
          fileData.functions.pct +
          fileData.lines.pct
        ) / 4);
        
        files.push({
          path: filePath,
          coverage: overallCoverage,
          statements: fileData.statements.pct,
          branches: fileData.branches.pct,
          functions: fileData.functions.pct,
          lines: fileData.lines.pct
        });
      }
    });
    
    return files.sort((a, b) => a.coverage - b.coverage);
  }

  generateCoverageReport() {
    console.log('\n📊 Test Coverage Analysis Report');
    console.log('=================================\n');
    
    const overallCoverage = Math.round((this.results.backend.overall + this.results.frontend.overall) / 2);
    
    console.log('📈 Coverage Summary:');
    console.log(`  🔧 Backend: ${this.results.backend.overall}% ${this.getCoverageStatus(this.results.backend.overall)}`);
    console.log(`  ⚛️ Frontend: ${this.results.frontend.overall}% ${this.getCoverageStatus(this.results.frontend.overall)}`);
    console.log(`  🎯 Overall: ${overallCoverage}% ${this.getCoverageStatus(overallCoverage)}`);
    
    // Detailed breakdown
    console.log('\n📋 Detailed Coverage Breakdown:');
    
    console.log('\n  🔧 Backend Coverage:');
    console.log(`    Statements: ${this.results.backend.statements}%`);
    console.log(`    Branches: ${this.results.backend.branches}%`);
    console.log(`    Functions: ${this.results.backend.functions}%`);
    console.log(`    Lines: ${this.results.backend.lines}%`);
    
    console.log('\n  ⚛️ Frontend Coverage:');
    console.log(`    Statements: ${this.results.frontend.statements}%`);
    console.log(`    Branches: ${this.results.frontend.branches}%`);
    console.log(`    Functions: ${this.results.frontend.functions}%`);
    console.log(`    Lines: ${this.results.frontend.lines}%`);
    
    // Files with low coverage
    this.reportLowCoverageFiles();
    
    // Generate recommendations
    this.generateRecommendations(overallCoverage);
    
    // Save detailed report
    this.saveCoverageReport(overallCoverage);
    
    console.log('\n📄 Detailed coverage report saved to: test-reports/coverage-analysis-report.json');
    
    return {
      overallCoverage,
      backend: this.results.backend,
      frontend: this.results.frontend,
      recommendations: this.results.recommendations
    };
  }

  getCoverageStatus(coverage) {
    if (coverage >= this.thresholds.excellent) {
      return '✅ EXCELLENT';
    } else if (coverage >= this.thresholds.good) {
      return '✅ GOOD';
    } else if (coverage >= this.thresholds.acceptable) {
      return '⚠️ ACCEPTABLE';
    } else if (coverage >= this.thresholds.poor) {
      return '❌ POOR';
    } else {
      return '❌ CRITICAL';
    }
  }

  reportLowCoverageFiles() {
    console.log('\n🔍 Files with Low Coverage (< 70%):');
    
    const lowCoverageFiles = [
      ...this.results.backend.files.filter(f => f.coverage < 70),
      ...this.results.frontend.files.filter(f => f.coverage < 70)
    ];
    
    if (lowCoverageFiles.length === 0) {
      console.log('  ✅ No files with low coverage found!');
    } else {
      lowCoverageFiles.forEach(file => {
        console.log(`  ❌ ${file.path}: ${file.coverage}%`);
      });
    }
    
    // Files with no coverage
    const noCoverageFiles = [
      ...this.results.backend.files.filter(f => f.coverage === 0),
      ...this.results.frontend.files.filter(f => f.coverage === 0)
    ];
    
    if (noCoverageFiles.length > 0) {
      console.log('\n🚨 Files with No Coverage:');
      noCoverageFiles.forEach(file => {
        console.log(`  🚨 ${file.path}: 0%`);
      });
    }
  }

  generateRecommendations(overallCoverage) {
    console.log('\n💡 Coverage Improvement Recommendations:');
    
    this.results.recommendations = [];
    
    // Overall coverage recommendations
    if (overallCoverage < this.thresholds.poor) {
      this.results.recommendations.push('CRITICAL: Test coverage is extremely low. Implement comprehensive test suite immediately.');
      console.log('  🚨 CRITICAL: Test coverage is extremely low. Implement comprehensive test suite immediately.');
    } else if (overallCoverage < this.thresholds.acceptable) {
      this.results.recommendations.push('Test coverage is below acceptable threshold. Add more unit and integration tests.');
      console.log('  ❌ Test coverage is below acceptable threshold. Add more unit and integration tests.');
    } else if (overallCoverage < this.thresholds.good) {
      this.results.recommendations.push('Test coverage is acceptable but could be improved. Focus on edge cases and error scenarios.');
      console.log('  ⚠️ Test coverage is acceptable but could be improved. Focus on edge cases and error scenarios.');
    } else if (overallCoverage < this.thresholds.excellent) {
      this.results.recommendations.push('Good test coverage! Consider adding more integration tests and edge case coverage.');
      console.log('  ✅ Good test coverage! Consider adding more integration tests and edge case coverage.');
    } else {
      this.results.recommendations.push('Excellent test coverage! Maintain current testing standards.');
      console.log('  🎉 Excellent test coverage! Maintain current testing standards.');
    }
    
    // Backend-specific recommendations
    if (this.results.backend.overall < this.thresholds.good) {
      this.results.recommendations.push('Backend coverage needs improvement. Focus on service layer and controller tests.');
      console.log('  🔧 Backend coverage needs improvement. Focus on service layer and controller tests.');
    }
    
    if (this.results.backend.branches < this.thresholds.good) {
      this.results.recommendations.push('Backend branch coverage is low. Add tests for conditional logic and error paths.');
      console.log('  🔧 Backend branch coverage is low. Add tests for conditional logic and error paths.');
    }
    
    // Frontend-specific recommendations
    if (this.results.frontend.overall < this.thresholds.good) {
      this.results.recommendations.push('Frontend coverage needs improvement. Add component and integration tests.');
      console.log('  ⚛️ Frontend coverage needs improvement. Add component and integration tests.');
    }
    
    if (this.results.frontend.functions < this.thresholds.good) {
      this.results.recommendations.push('Frontend function coverage is low. Test all component methods and event handlers.');
      console.log('  ⚛️ Frontend function coverage is low. Test all component methods and event handlers.');
    }
    
    // Specific file recommendations
    const criticalFiles = [
      ...this.results.backend.files.filter(f => f.coverage < 50),
      ...this.results.frontend.files.filter(f => f.coverage < 50)
    ];
    
    if (criticalFiles.length > 0) {
      this.results.recommendations.push(`${criticalFiles.length} files have critical coverage issues. Prioritize testing these files.`);
      console.log(`  🚨 ${criticalFiles.length} files have critical coverage issues. Prioritize testing these files.`);
    }
    
    // Testing strategy recommendations
    if (overallCoverage < this.thresholds.excellent) {
      this.results.recommendations.push('Consider implementing Test-Driven Development (TDD) for new features.');
      console.log('  💡 Consider implementing Test-Driven Development (TDD) for new features.');
      
      this.results.recommendations.push('Add more integration tests to complement unit tests.');
      console.log('  💡 Add more integration tests to complement unit tests.');
      
      this.results.recommendations.push('Implement automated testing in CI/CD pipeline.');
      console.log('  💡 Implement automated testing in CI/CD pipeline.');
    }
  }

  saveCoverageReport(overallCoverage) {
    const reportDir = path.join(process.cwd(), 'test-reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        overallCoverage,
        status: this.getCoverageStatus(overallCoverage),
        backend: {
          coverage: this.results.backend.overall,
          status: this.getCoverageStatus(this.results.backend.overall)
        },
        frontend: {
          coverage: this.results.frontend.overall,
          status: this.getCoverageStatus(this.results.frontend.overall)
        }
      },
      detailed: {
        backend: this.results.backend,
        frontend: this.results.frontend
      },
      recommendations: this.results.recommendations,
      thresholds: this.thresholds
    };
    
    fs.writeFileSync(
      path.join(reportDir, 'coverage-analysis-report.json'),
      JSON.stringify(report, null, 2)
    );
  }
}

// Run coverage analysis if this script is executed directly
if (require.main === module) {
  const analyzer = new CoverageAnalyzer();
  analyzer.analyzeCoverage().catch(error => {
    console.error('Coverage analysis failed:', error);
    process.exit(1);
  });
}

module.exports = CoverageAnalyzer;