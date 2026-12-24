import { LoggerService } from '@nestjs/common';
import { APP_LOGGER } from './logger/logger.module';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { AppConfig } from './app.config.provider';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get<LoggerService>(APP_LOGGER));
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableShutdownHooks();
  await app.listen(app.get<AppConfig>('CONFIG').port, '0.0.0.0');
}
void bootstrap();
