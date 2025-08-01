// Performance monitoring utilities

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.observers = [];
    this.isEnabled = process.env.NODE_ENV === 'development';
  }

  // Start timing a operation
  startTiming(name) {
    if (!this.isEnabled) return;
    
    const startTime = performance.now();
    this.metrics.set(name, { startTime, endTime: null, duration: null });
    
    return {
      end: () => this.endTiming(name)
    };
  }

  // End timing a operation
  endTiming(name) {
    if (!this.isEnabled) return;
    
    const metric = this.metrics.get(name);
    if (!metric) return;

    const endTime = performance.now();
    const duration = endTime - metric.startTime;
    
    metric.endTime = endTime;
    metric.duration = duration;
    
    this.notifyObservers(name, metric);
    
    return duration;
  }

  // Measure a function execution time
  measure(name, fn) {
    if (!this.isEnabled) return fn();
    
    const timer = this.startTiming(name);
    
    try {
      const result = fn();
      
      // Handle async functions
      if (result && typeof result.then === 'function') {
        return result.finally(() => timer.end());
      }
      
      timer.end();
      return result;
    } catch (error) {
      timer.end();
      throw error;
    }
  }

  // Measure async function execution time
  async measureAsync(name, asyncFn) {
    if (!this.isEnabled) return asyncFn();
    
    const timer = this.startTiming(name);
    
    try {
      const result = await asyncFn();
      timer.end();
      return result;
    } catch (error) {
      timer.end();
      throw error;
    }
  }

  // Get metric by name
  getMetric(name) {
    return this.metrics.get(name);
  }

  // Get all metrics
  getAllMetrics() {
    return Object.fromEntries(this.metrics);
  }

  // Clear metrics
  clearMetrics() {
    this.metrics.clear();
  }

  // Add observer for metric updates
  addObserver(callback) {
    this.observers.push(callback);
  }

  // Remove observer
  removeObserver(callback) {
    const index = this.observers.indexOf(callback);
    if (index > -1) {
      this.observers.splice(index, 1);
    }
  }

  // Notify observers
  notifyObservers(name, metric) {
    this.observers.forEach(callback => {
      try {
        callback(name, metric);
      } catch (error) {
        console.error('Performance observer error:', error);
      }
    });
  }

  // Log slow operations
  logSlowOperations(threshold = 1000) {
    for (const [name, metric] of this.metrics.entries()) {
      if (metric.duration && metric.duration > threshold) {
        console.warn(`Slow operation detected: ${name} took ${metric.duration.toFixed(2)}ms`);
      }
    }
  }

  // Get performance summary
  getSummary() {
    const metrics = Array.from(this.metrics.entries());
    const completed = metrics.filter(([, metric]) => metric.duration !== null);
    
    if (completed.length === 0) {
      return { count: 0, average: 0, min: 0, max: 0, total: 0 };
    }

    const durations = completed.map(([, metric]) => metric.duration);
    const total = durations.reduce((sum, duration) => sum + duration, 0);
    const average = total / durations.length;
    const min = Math.min(...durations);
    const max = Math.max(...durations);

    return {
      count: completed.length,
      average: parseFloat(average.toFixed(2)),
      min: parseFloat(min.toFixed(2)),
      max: parseFloat(max.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };
  }
}

// Create singleton instance
const performanceMonitor = new PerformanceMonitor();

// Web Vitals monitoring
export const measureWebVitals = (onPerfEntry) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

// React component render time measurement
export const measureRenderTime = (componentName) => {
  return {
    onRenderStart: () => performanceMonitor.startTiming(`${componentName}-render`),
    onRenderEnd: () => performanceMonitor.endTiming(`${componentName}-render`)
  };
};

// API call measurement
export const measureApiCall = async (name, apiCall) => {
  return performanceMonitor.measureAsync(`api-${name}`, apiCall);
};

// Bundle size analysis (development only)
export const analyzeBundleSize = () => {
  if (process.env.NODE_ENV !== 'development') return;
  
  const scripts = document.querySelectorAll('script[src]');
  const styles = document.querySelectorAll('link[rel="stylesheet"]');
  
  console.group('Bundle Analysis');
  console.log(`Scripts loaded: ${scripts.length}`);
  console.log(`Stylesheets loaded: ${styles.length}`);
  
  scripts.forEach((script, index) => {
    console.log(`Script ${index + 1}: ${script.src}`);
  });
  
  styles.forEach((style, index) => {
    console.log(`Stylesheet ${index + 1}: ${style.href}`);
  });
  
  console.groupEnd();
};

// Memory usage monitoring
export const monitorMemoryUsage = () => {
  if (!performance.memory) {
    console.warn('Memory monitoring not supported in this browser');
    return null;
  }

  const memory = performance.memory;
  return {
    usedJSHeapSize: (memory.usedJSHeapSize / 1024 / 1024).toFixed(2) + ' MB',
    totalJSHeapSize: (memory.totalJSHeapSize / 1024 / 1024).toFixed(2) + ' MB',
    jsHeapSizeLimit: (memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2) + ' MB'
  };
};

export default performanceMonitor;