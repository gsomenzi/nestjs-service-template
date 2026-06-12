import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalStorageService } from './adapters/local-storage.service';
import { S3StorageService } from './adapters/s3-storage.service';
import { STORAGE_SERVICE } from './ports/storage.service';

@Module({
    providers: [
        {
            provide: STORAGE_SERVICE,
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                const storageType = config.get<string>('STORAGE_TYPE', 'local');

                if (storageType === 's3') {
                    return new S3StorageService(config);
                }

                return new LocalStorageService(config);
            },
        },
    ],
    exports: [STORAGE_SERVICE],
})
export class StorageModule {}
