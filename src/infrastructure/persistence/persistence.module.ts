import { Module } from '@nestjs/common';
import { EXAMPLE_REPOSITORY } from '@/features/example/ports/example.repository';
import { USER_REPOSITORY } from '@/features/user/ports/user.repository';
import { DatabaseSeedService } from './database-seed.service';
import { DBExampleRepository } from './example/db-example.repository';
import { DBUserRepository } from './user/db-user.repository';

@Module({
    providers: [
        { provide: USER_REPOSITORY, useClass: DBUserRepository },
        { provide: EXAMPLE_REPOSITORY, useClass: DBExampleRepository },
        DatabaseSeedService,
    ],
    exports: [USER_REPOSITORY, EXAMPLE_REPOSITORY],
})
export class PersistenceModule {}
