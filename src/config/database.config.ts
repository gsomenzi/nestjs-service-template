import { registerAs } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ExampleEntry } from '@/infrastructure/persistence/example/example.entry';
import { UserEntry } from '@/infrastructure/persistence/user/user.entry';

const entities = [UserEntry, ExampleEntry];

export const databaseConfig = registerAs('database', (): TypeOrmModuleOptions => {
    const dbType = process.env.DB_TYPE || 'sqlite';

    if (dbType === 'mysql') {
        return {
            type: 'mysql',
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 3306,
            username: process.env.DB_USERNAME || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'my_service',
            synchronize: process.env.DB_SYNCHRONIZE === 'true',
            entities,
        };
    }

    return {
        type: 'sqlite',
        database: process.env.DB_PATH || 'app.sql',
        synchronize: true,
        entities,
    };
});
