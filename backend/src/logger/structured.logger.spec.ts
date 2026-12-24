import { JsonLogger } from './json.logger';
import { TSKVLogger } from './tskv.logger';
import { LogLevel } from './structured.logger';

describe('JsonLogger', () => {
  const logger = new JsonLogger();
  it('formats structured values and context as JSON', () => {
    expect(
      JSON.parse(logger.formatMessage('log', { ready: true }, 'Boot')),
    ).toEqual({
      level: 'log',
      message: { ready: true },
      optionalParams: ['Boot'],
    });
  });
  it('preserves newlines and error details on one line', () => {
    const line = logger.formatMessage('error', new Error('one\ntwo'));
    expect(line).not.toContain('\n');
    expect(JSON.parse(line).message).toMatchObject({
      name: 'Error',
      message: 'one\ntwo',
    });
  });
  it('handles circular data and large integers', () => {
    const value: { self?: unknown; count: bigint } = { count: BigInt(123) };
    value.self = value;
    expect(JSON.parse(logger.formatMessage('log', value)).message).toEqual({
      count: '123',
      self: '[Circular]',
    });
  });
});

describe('TSKVLogger', () => {
  const logger = new TSKVLogger();
  it('formats a single record as tab-separated key-value pairs', () => {
    expect(logger.formatMessage('log', 'ready', 'Boot')).toBe(
      'tskv\tlevel=log\tmessage=ready\toptionalParams=["Boot"]',
    );
  });
  it('escapes control characters and backslashes', () => {
    expect(logger.formatMessage('warn', 'a\tb\nc\rd\\e\0')).toBe(
      'tskv\tlevel=warn\tmessage=a\\tb\\nc\\rd\\\\e\\0\toptionalParams=[]',
    );
  });
});

const channels: [LogLevel, 'log' | 'error' | 'warn' | 'debug'][] = [
  ['log', 'log'],
  ['error', 'error'],
  ['warn', 'warn'],
  ['debug', 'debug'],
  ['verbose', 'log'],
  ['fatal', 'error'],
];

describe.each([JsonLogger, TSKVLogger])('%p console output', (Logger) => {
  afterEach(() => jest.restoreAllMocks());
  it.each(channels)('writes %s to console.%s', (level, channel) => {
    const logger = new Logger();
    const spy = jest
      .spyOn(console, channel)
      .mockImplementation(() => undefined);
    logger[level]('hello', 'context');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      logger.formatMessage(level, 'hello', 'context'),
    );
  });
});
