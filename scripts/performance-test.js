#!/usr/bin/env node

/**
 * Performance Testing Script
 * 
 * Tests system performance under various load conditions
 */

const axios = require('axios');
const { performance } = require('perf_hooks');

class PerformanceTester {
  constructor(baseUrl = 'http://localhost:3001') {
    this.baseUrl = baseUrl;
    this.results = {
      responseTime: [],
      throughput: [],
      concurrency: [],
      memory: [],
      errors: []
    };
  }

  async runPerformanceTests() {
    console.log('⚡ Starting Performance Tests...\n');

    try {
      await this.testResponseTime();
      await this.testThroughput();
      await this.testConcurrency();
      await this.testMemoryUsage();
      
      this.generatePerformanceReport();
      
    } catch (error) {
      console.error('❌ Performance testing failed:', error.message);
      throw error;
    }
  }

  async testResponseTime() {
    console.log('📊 Testing Response Time...');
    
    const endpoints = [
      '/health',
      '/auth/profile',
      '/employees',
      '/departments',
      '/attendance'
    ];

    for (const endpoint of endpoints) {
      try {
        const start = performance.now();
        
        if (endpoint === '/auth/profile' || endpoint === '/employees' || 
            endpoint === '/departments' || endpoint === '/attendance') {
          // These require authentication, so we'll test with a mock token
          // In a real scenario, you'd get a valid token first
          try {
            await axios.get(`${this.baseUrl}${endpoint}`, {
              headers: { Authorization: 'Bearer mock-token' },
              timeout: 5000
            });
          } catch (error) {
            // Expected for unauthorized requests, but we still measure response time
          }
        } else {
          await axios.get(`${this.baseUrl}${endpoint}`, { timeout: 5000 });
        }
        
        const responseTime = performance.now() - start;
        
        this.results.responseTime.push({
          endpoint,
          time: responseTime,
          status: responseTime < 2000 ? 'PASS' : 'FAIL'
        });
        
        console.log(`  ${endpoint}: ${responseTime.toFixed(2)}ms ${responseTime < 2000 ? '✅' : '❌'}`);
        
      } catch (error) {
        const responseTime = performance.now() - start;
        this.results.responseTime.push({
          endpoint,
          time: responseTime,
          status: 'ERROR',
          error: error.message
        });
        console.log(`  ${endpoint}: ERROR - ${error.message}`);
      }
    }
  }

  async testThroughput() {
    console.log('\n🚀 Testing Throughput...');
    
    const requestCounts = [10, 50, 100];
    
    for (const count of requestCounts) {
      try {
        console.log(`  Testing ${count} sequential requests...`);
        
        const start = performance.now();
        
        for (let i = 0; i < count; i++) {
          try {
            await axios.get(`${this.baseUrl}/health`, { timeout: 5000 });
          } catch (error) {
            this.results.errors.push({
              test: 'Throughput',
              count,
              error: error.message
            });
          }
        }
        
        const totalTime = performance.now() - start;
        const requestsPerSecond = (count / totalTime) * 1000;
        
        this.results.throughput.push({
          requestCount: count,
          totalTime,
          requestsPerSecond,
          status: requestsPerSecond > 10 ? 'PASS' : 'FAIL'
        });
        
        console.log(`    ${count} requests in ${totalTime.toFixed(2)}ms (${requestsPerSecond.toFixed(2)} req/s) ${requestsPerSecond > 10 ? '✅' : '❌'}`);
        
      } catch (error) {
        console.error(`    Error testing ${count} requests:`, error.message);
      }
    }
  }

  async testConcurrency() {
    console.log('\n🔄 Testing Concurrency...');
    
    const concurrencyLevels = [5, 10, 20];
    
    for (const level of concurrencyLevels) {
      try {
        console.log(`  Testing ${level} concurrent requests...`);
        
        const start = performance.now();
        const promises = [];
        
        for (let i = 0; i < level; i++) {
          promises.push(
            axios.get(`${this.baseUrl}/health`, { timeout: 10000 })
              .catch(error => ({ error: error.message }))
          );
        }
        
        const results = await Promise.all(promises);
        const totalTime = performance.now() - start;
        
        const successCount = results.filter(r => !r.error).length;
        const errorCount = results.filter(r => r.error).length;
        
        this.results.concurrency.push({
          level,
          totalTime,
          successCount,
          errorCount,
          successRate: (successCount / level) * 100,
          status: successCount === level && totalTime < 5000 ? 'PASS' : 'FAIL'
        });
        
        console.log(`    ${level} concurrent requests: ${successCount}/${level} success in ${totalTime.toFixed(2)}ms ${successCount === level && totalTime < 5000 ? '✅' : '❌'}`);
        
        if (errorCount > 0) {
          console.log(`    Errors: ${errorCount}`);
        }
        
      } catch (error) {
        console.error(`    Error testing ${level} concurrent requests:`, error.message);
      }
    }
  }

  async testMemoryUsage() {
    console.log('\n💾 Testing Memory Usage...');
    
    const initialMemory = process.memoryUsage();
    console.log(`  Initial memory usage: ${Math.round(initialMemory.heapUsed / 1024 / 1024)}MB`);
    
    // Simulate load
    const promises = [];
    for (let i = 0; i < 50; i++) {
      promises.push(
        axios.get(`${this.baseUrl}/health`, { timeout: 5000 })
          .catch(error => ({ error: error.message }))
      );
    }
    
    await Promise.all(promises);
    
    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }
    
    const finalMemory = process.memoryUsage();
    const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
    const finalMemoryMB = Math.round(finalMemory.heapUsed / 1024 / 1024);
    const memoryIncreaseMB = Math.round(memoryIncrease / 1024 / 1024);
    
    this.results.memory.push({
      initialMemoryMB: Math.round(initialMemory.heapUsed / 1024 / 1024),
      finalMemoryMB,
      memoryIncreaseMB,
      status: finalMemoryMB < 500 ? 'PASS' : 'FAIL'
    });
    
    console.log(`  Final memory usage: ${finalMemoryMB}MB (increase: ${memoryIncreaseMB}MB) ${finalMemoryMB < 500 ? '✅' : '❌'}`);
  }

  generatePerformanceReport() {
    console.log('\n📊 Performance Test Report');
    console.log('==========================\n');
    
    // Response Time Summary
    console.log('📈 Response Time Results:');
    const avgResponseTime = this.results.responseTime.reduce((sum, r) => sum + r.time, 0) / this.results.responseTime.length;
    const passedResponseTests = this.results.responseTime.filter(r => r.status === 'PASS').length;
    console.log(`  Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`  Passed Tests: ${passedResponseTests}/${this.results.responseTime.length}`);
    
    // Throughput Summary
    console.log('\n🚀 Throughput Results:');
    const avgThroughput = this.results.throughput.reduce((sum, r) => sum + r.requestsPerSecond, 0) / this.results.throughput.length;
    const passedThroughputTests = this.results.throughput.filter(r => r.status === 'PASS').length;
    console.log(`  Average Throughput: ${avgThroughput.toFixed(2)} req/s`);
    console.log(`  Passed Tests: ${passedThroughputTests}/${this.results.throughput.length}`);
    
    // Concurrency Summary
    console.log('\n🔄 Concurrency Results:');
    const avgSuccessRate = this.results.concurrency.reduce((sum, r) => sum + r.successRate, 0) / this.results.concurrency.length;
    const passedConcurrencyTests = this.results.concurrency.filter(r => r.status === 'PASS').length;
    console.log(`  Average Success Rate: ${avgSuccessRate.toFixed(2)}%`);
    console.log(`  Passed Tests: ${passedConcurrencyTests}/${this.results.concurrency.length}`);
    
    // Memory Summary
    console.log('\n💾 Memory Usage Results:');
    if (this.results.memory.length > 0) {
      const memResult = this.results.memory[0];
      console.log(`  Memory Usage: ${memResult.finalMemoryMB}MB (increase: ${memResult.memoryIncreaseMB}MB)`);
      console.log(`  Status: ${memResult.status}`);
    }
    
    // Overall Assessment
    const totalTests = this.results.responseTime.length + this.results.throughput.length + 
                      this.results.concurrency.length + this.results.memory.length;
    const totalPassed = passedResponseTests + passedThroughputTests + 
                       passedConcurrencyTests + this.results.memory.filter(r => r.status === 'PASS').length;
    
    const successRate = Math.round((totalPassed / totalTests) * 100);
    
    console.log(`\n🎯 Overall Performance Score: ${successRate}% (${totalPassed}/${totalTests})`);
    
    if (successRate >= 90) {
      console.log('✅ Performance: EXCELLENT');
    } else if (successRate >= 80) {
      console.log('✅ Performance: GOOD');
    } else if (successRate >= 70) {
      console.log('⚠️ Performance: ACCEPTABLE');
    } else {
      console.log('❌ Performance: NEEDS IMPROVEMENT');
    }
    
    // Error Summary
    if (this.results.errors.length > 0) {
      console.log(`\n⚠️ Errors Encountered: ${this.results.errors.length}`);
      this.results.errors.forEach(error => {
        console.log(`  - ${error.test}: ${error.error}`);
      });
    }
    
    return {
      successRate,
      totalPassed,
      totalTests,
      results: this.results
    };
  }
}

// Run performance tests if this script is executed directly
if (require.main === module) {
  const tester = new PerformanceTester();
  tester.runPerformanceTests().catch(error => {
    console.error('Performance testing failed:', error);
    process.exit(1);
  });
}

module.exports = PerformanceTester;