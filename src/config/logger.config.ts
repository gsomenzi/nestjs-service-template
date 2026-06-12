import { ConsoleLogger, type LogLevel } from '@nestjs/common';

export function shouldUseJsonLogs(): boolean {
    if (process.env.NEST_LOG_JSON === 'true') return true;
    if (process.env.NEST_LOG_JSON === 'false') return false;
    return process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test';
}

export function createNestLogger(): ConsoleLogger | undefined {
    if (!shouldUseJsonLogs()) return undefined;

    return new ConsoleLogger('Bootstrap', {
        json: true,
        logLevels: ['log', 'error', 'warn', 'fatal'] satisfies LogLevel[],
    });
}
