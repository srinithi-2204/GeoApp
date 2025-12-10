import {ENV} from '@config/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const getCurrentLevel = (): number => {
  return LOG_LEVELS[ENV.LOG_LEVEL as LogLevel] ?? LOG_LEVELS.debug;
};

const shouldLog = (level: LogLevel): boolean => {
  return LOG_LEVELS[level] >= getCurrentLevel();
};

const formatMessage = (level: LogLevel, tag: string, message: string): string => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] [${tag}] ${message}`;
};

class Logger {
  private tag: string;

  constructor(tag: string) {
    this.tag = tag;
  }

  debug(message: string, data?: unknown): void {
    if (shouldLog('debug')) {
      console.log(formatMessage('debug', this.tag, message), data ?? '');
    }
  }

  info(message: string, data?: unknown): void {
    if (shouldLog('info')) {
      console.info(formatMessage('info', this.tag, message), data ?? '');
    }
  }

  warn(message: string, data?: unknown): void {
    if (shouldLog('warn')) {
      console.warn(formatMessage('warn', this.tag, message), data ?? '');
    }
  }

  error(message: string, error?: unknown): void {
    if (shouldLog('error')) {
      console.error(formatMessage('error', this.tag, message), error ?? '');
    }
  }
}

export const createLogger = (tag: string): Logger => {
  return new Logger(tag);
};

export const logger = createLogger('App');

export default logger;
