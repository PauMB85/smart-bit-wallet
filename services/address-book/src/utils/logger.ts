/**
 * Structured logger for Lambda functions
 * IMPORTANT: NEVER log PII (phone numbers, addresses, transaction amounts, user names)
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private serviceName: string;
  private stage: string;

  constructor(serviceName = 'address-book') {
    this.serviceName = serviceName;
    this.stage = process.env.STAGE || 'dev';
  }

  private log(level: LogLevel, message: string, context?: LogContext): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      service: this.serviceName,
      stage: this.stage,
      message,
      ...context,
    };

    // In production, use structured JSON logging
    if (process.env.NODE_ENV === 'production') {
      // eslint-disable-next-line
      console.log(JSON.stringify(logEntry));
    } else {
      // In development, use readable format
      const emoji = {
        debug: '🐛',
        info: 'ℹ️',
        warn: '⚠️',
        error: '❌',
      };
      // eslint-disable-next-line
      console.log(`${emoji[level]} [${level.toUpperCase()}] ${message}`, context || '');
    }
  }

  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: LogContext): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: LogContext): void {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error | unknown, context?: LogContext): void {
    const errorContext = {
      ...context,
      ...(error instanceof Error && {
        error_name: error.name,
        error_message: error.message,
        error_stack: error.stack,
      }),
    };
    this.log('error', message, errorContext);
  }

  /**
   * Log state transitions (onboarding, transactions, etc.)
   */
  stateTransition(
    eventType: string,
    fromState: string,
    toState: string,
    context?: LogContext
  ): void {
    this.info(`State transition: ${eventType}`, {
      event_type: eventType,
      from_state: fromState,
      to_state: toState,
      ...context,
    });
  }

  /**
   * Log API requests (without PII)
   */
  apiRequest(method: string, path: string, statusCode: number, duration?: number): void {
    this.info('API request', {
      http_method: method,
      http_path: path,
      http_status: statusCode,
      ...(duration && { duration_ms: duration }),
    });
  }
}

// Export singleton instance
export const logger = new Logger();
