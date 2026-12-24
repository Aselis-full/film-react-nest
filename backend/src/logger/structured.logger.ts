import { LoggerService } from '@nestjs/common';

export type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'verbose' | 'fatal';

export abstract class StructuredLogger implements LoggerService {
  abstract formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string;

  log(message: unknown, ...params: unknown[]): void {
    console.log(this.formatMessage('log', message, ...params));
  }
  error(message: unknown, ...params: unknown[]): void {
    console.error(this.formatMessage('error', message, ...params));
  }
  warn(message: unknown, ...params: unknown[]): void {
    console.warn(this.formatMessage('warn', message, ...params));
  }
  debug(message: unknown, ...params: unknown[]): void {
    console.debug(this.formatMessage('debug', message, ...params));
  }
  verbose(message: unknown, ...params: unknown[]): void {
    console.log(this.formatMessage('verbose', message, ...params));
  }
  fatal(message: unknown, ...params: unknown[]): void {
    console.error(this.formatMessage('fatal', message, ...params));
  }
}

export function serialize(value: unknown): string {
  const ancestors: object[] = [];
  return (
    JSON.stringify(value, function (this: unknown, _key, item: unknown) {
      if (typeof item === 'bigint') return item.toString();
      if (item instanceof Error) {
        return { name: item.name, message: item.message, stack: item.stack };
      }
      if (typeof item !== 'object' || item === null) return item;
      while (ancestors.length && ancestors[ancestors.length - 1] !== this) {
        ancestors.pop();
      }
      if (ancestors.includes(item)) return '[Circular]';
      ancestors.push(item);
      return item;
    }) ?? String(value)
  );
}
