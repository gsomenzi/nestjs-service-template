import type { LoggerAdapterType } from '@gsomenzi/nodejs-telemetry';
import type { ConfigService } from '@nestjs/config';

const VALID_ADAPTERS: LoggerAdapterType[] = ['otlp', 'console', 'noop'];

export function resolveLoggerAdapter(config: ConfigService): LoggerAdapterType {
    const explicit = config.get<string>('LOG_ADAPTER');
    if (explicit && VALID_ADAPTERS.includes(explicit as LoggerAdapterType)) {
        return explicit as LoggerAdapterType;
    }

    const nodeEnv = config.get<string>('NODE_ENV', 'development');
    if (nodeEnv === 'development' || nodeEnv === 'test') {
        return 'console';
    }

    return 'otlp';
}
