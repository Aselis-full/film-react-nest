import { Injectable } from '@nestjs/common';
import { LogLevel, serialize, StructuredLogger } from './structured.logger';

function escapeValue(value: unknown): string {
  const text = typeof value === 'string' ? value : serialize(value);
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\0/g, '\\0');
}

@Injectable()
export class TSKVLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return [
      'tskv',
      `level=${escapeValue(level)}`,
      `message=${escapeValue(message)}`,
      `optionalParams=${escapeValue(optionalParams)}`,
    ].join('\t');
  }
}
