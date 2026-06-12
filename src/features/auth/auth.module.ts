import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PersistenceModule } from '@/infrastructure/persistence/persistence.module';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthResolver } from './presentation/auth.resolver';
import { AuthenticateUseCase } from './use-cases/authenticate.use-case';

@Global()
@Module({
    imports: [
        PersistenceModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET', 'changeme'),
                signOptions: { expiresIn: '7d' },
            }),
        }),
    ],
    providers: [AuthenticateUseCase, AuthResolver, JwtAuthGuard],
    exports: [JwtModule, JwtAuthGuard],
})
export class AuthModule {}
