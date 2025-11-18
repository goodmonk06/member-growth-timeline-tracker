/**
 * Centralized metrics collection
 *
 * This provides a simple abstraction for recording metrics.
 * In production, this could be connected to DataDog, Prometheus, etc.
 */

import { logger } from './logger';

interface MetricLabels {
  [key: string]: string | number;
}

interface CounterMetric {
  type: 'counter';
  name: string;
  value: number;
  labels?: MetricLabels;
  timestamp: Date;
}

interface GaugeMetric {
  type: 'gauge';
  name: string;
  value: number;
  labels?: MetricLabels;
  timestamp: Date;
}

interface HistogramMetric {
  type: 'histogram';
  name: string;
  value: number;
  labels?: MetricLabels;
  timestamp: Date;
}

type Metric = CounterMetric | GaugeMetric | HistogramMetric;

class MetricsCollector {
  private metrics: Metric[] = [];
  private maxStoredMetrics = 1000;

  /**
   * Increment a counter metric
   */
  counter(name: string, value: number = 1, labels?: MetricLabels): void {
    const metric: CounterMetric = {
      type: 'counter',
      name,
      value,
      labels,
      timestamp: new Date(),
    };

    this.record(metric);
  }

  /**
   * Set a gauge metric (current value)
   */
  gauge(name: string, value: number, labels?: MetricLabels): void {
    const metric: GaugeMetric = {
      type: 'gauge',
      name,
      value,
      labels,
      timestamp: new Date(),
    };

    this.record(metric);
  }

  /**
   * Record a histogram value (for timing, sizes, etc.)
   */
  histogram(name: string, value: number, labels?: MetricLabels): void {
    const metric: HistogramMetric = {
      type: 'histogram',
      name,
      value,
      labels,
      timestamp: new Date(),
    };

    this.record(metric);
  }

  /**
   * Time a function execution
   */
  async time<T>(
    name: string,
    fn: () => Promise<T>,
    labels?: MetricLabels
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      this.histogram(`${name}.duration_ms`, duration, labels);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      this.histogram(`${name}.duration_ms`, duration, { ...labels, error: 'true' });
      throw error;
    }
  }

  /**
   * Record API request metrics
   */
  recordApiRequest(method: string, path: string, statusCode: number, duration: number): void {
    this.counter('api.requests.total', 1, { method, path, status: statusCode.toString() });
    this.histogram('api.requests.duration_ms', duration, { method, path });

    if (statusCode >= 400) {
      this.counter('api.requests.errors', 1, { method, path, status: statusCode.toString() });
    }
  }

  /**
   * Record database operation metrics
   */
  recordDbOperation(operation: string, table: string, duration: number, success: boolean): void {
    this.counter('db.operations.total', 1, { operation, table, success: success.toString() });
    this.histogram('db.operations.duration_ms', duration, { operation, table });

    if (!success) {
      this.counter('db.operations.errors', 1, { operation, table });
    }
  }

  /**
   * Record a metric
   */
  private record(metric: Metric): void {
    // In development, log metrics
    if (process.env.NODE_ENV !== 'production') {
      logger.debug(`Metric: ${metric.type}`, {
        name: metric.name,
        value: metric.value,
        labels: metric.labels,
      });
    }

    // Store in memory (with rotation)
    this.metrics.push(metric);
    if (this.metrics.length > this.maxStoredMetrics) {
      this.metrics.shift();
    }

    // In production, this would send to external metrics service
    // e.g., send to DataDog, Prometheus pushgateway, etc.
  }

  /**
   * Get recent metrics (for debugging/monitoring)
   */
  getRecentMetrics(limit: number = 100): Metric[] {
    return this.metrics.slice(-limit);
  }

  /**
   * Get metrics by name
   */
  getMetricsByName(name: string): Metric[] {
    return this.metrics.filter(m => m.name === name);
  }

  /**
   * Clear all stored metrics
   */
  clear(): void {
    this.metrics = [];
  }
}

export const metrics = new MetricsCollector();
