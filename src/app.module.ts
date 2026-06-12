import { join } from 'node:path';
import {
    EventBridgeEventPublisher,
    EventMetadataSourceExtractor,
    EventNameDetailTypeExtractor,
    EventSerializer,
    MESSAGING_SERVICE,
    MessagingModule,
    type MessagingService,
    SqsEventConsumer,
} from '@gsomenzi/nodejs-messaging';
import { LOGGER_PORT, type LoggerPort, MessagingTraceContextPropagator, TelemetryModule } from '@gsomenzi/nodejs-telemetry';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { DynamicModule, Inject, Module, OnModuleInit, Optional } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';
import { resolveLoggerAdapter } from './config/telemetry.config';
import { AuthModule } from './features/auth/auth.module';
import { JwtAuthGuard } from './features/auth/guards/jwt-auth.guard';
import { ExampleModule } from './features/example/example.module';
import { GqlApplicationErrorFilter } from './features/shared/filters/gql-application-error.filter';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { StorageModule } from './infrastructure/storage/storage.module';

function buildMessagingImports(): DynamicModule[] {
    if (!process.env.EVENTBRIDGE_QUEUE_URL) {
        return [];
    }

    return [
        MessagingModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (config: ConfigService) => ({
                publisher: new EventBridgeEventPublisher({
                    region: config.getOrThrow('EVENTBRIDGE_REGION'),
                    eventBusName: config.getOrThrow('EVENTBRIDGE_BUS_NAME'),
                    detailTypeExtractor: new EventNameDetailTypeExtractor(),
                    sourceExtractor: new EventMetadataSourceExtractor(),
                }),
                consumer: new SqsEventConsumer(
                    {
                        region: config.getOrThrow('EVENTBRIDGE_REGION'),
                        queueUrl: config.getOrThrow('EVENTBRIDGE_QUEUE_URL'),
                    },
                    new EventSerializer(),
                ),
                config: {
                    source: config.getOrThrow('APP_NAME'),
                    environment: config.getOrThrow('NODE_ENV'),
                },
                tracePropagator: new MessagingTraceContextPropagator(),
            }),
            inject: [ConfigService],
        }),
    ];
}

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [databaseConfig],
        }),
        ServeStaticModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                const storageType = config.get<string>('STORAGE_TYPE', 'local');
                if (storageType !== 'local') return [];
                const uploadDest = config.get<string>('UPLOAD_DEST', './uploads');
                return [
                    {
                        rootPath: join(process.cwd(), uploadDest),
                        serveRoot: '/uploads',
                    },
                ];
            },
        }),
        ...buildMessagingImports(),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => config.getOrThrow<TypeOrmModuleOptions>('database'),
        }),
        GraphQLModule.forRoot<ApolloDriverConfig>({
            driver: ApolloDriver,
            autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
            sortSchema: true,
            context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
        }),
        TelemetryModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (config: ConfigService) => ({
                serviceName: config.get('APP_NAME', 'nestjs-service-template'),
                serviceVersion: config.get('SERVICE_VERSION', '0.1.0'),
                environment: config.get('NODE_ENV', 'development'),
                logLevel: config.get('LOG_LEVEL', 'info'),
                loggerAdapter: resolveLoggerAdapter(config),
                exporter: {
                    endpoint: config.get('OTLP_ENDPOINT', 'http://localhost:4318'),
                    ...(config.get('OTLP_AUTH_HEADER') && {
                        // biome-ignore lint/style/useNamingConvention: HTTP header name
                        headers: { Authorization: config.getOrThrow('OTLP_AUTH_HEADER') },
                    }),
                },
            }),
            inject: [ConfigService],
        }),
        StorageModule,
        PersistenceModule,
        AuthModule,
        ExampleModule,
    ],
    controllers: [AppController],
    providers: [AppService, { provide: APP_GUARD, useClass: JwtAuthGuard }, { provide: APP_FILTER, useClass: GqlApplicationErrorFilter }],
})
export class AppModule implements OnModuleInit {
    constructor(
        @Inject(LOGGER_PORT) private readonly logger: LoggerPort,
        @Optional() @Inject(MESSAGING_SERVICE) private readonly messagingService?: MessagingService,
    ) {}

    onModuleInit() {
        if (this.messagingService && process.env.EVENTBRIDGE_QUEUE_URL) {
            this.messagingService.startConsuming();
        }
        this.logger.info('Service started', { status: 'ok' });
    }
}
