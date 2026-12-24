import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { APP_LOGGER, LoggerModule } from './logger.module';
import { TSKVLogger } from './tskv.logger';

describe('LoggerModule', () => {
  const createModule = (format?: string) =>
    Test.createTestingModule({
      imports: [LoggerModule],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string, fallback: string) =>
          key === 'LOG_FORMAT' ? format ?? fallback : undefined,
      })
      .compile();

  it.each([
    { format: undefined, logger: DevLogger },
    { format: 'dev', logger: DevLogger },
    { format: 'json', logger: JsonLogger },
    { format: 'tskv', logger: TSKVLogger },
  ])(
    'selects $logger.name for LOG_FORMAT=$format',
    async ({ format, logger }) => {
      const moduleRef = await createModule(format);
      try {
        expect(moduleRef.get(APP_LOGGER)).toBeInstanceOf(logger);
      } finally {
        await moduleRef.close();
      }
    },
  );

  it('rejects unknown log formats at startup', async () => {
    await expect(createModule('other')).rejects.toThrow(
      'Unsupported LOG_FORMAT: other',
    );
  });
});
