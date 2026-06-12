import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ExampleItem } from '@/features/example/entities/example-item';
import { EXAMPLE_REPOSITORY, type ExampleRepository } from '@/features/example/ports/example.repository';
import { PasswordService } from '@/features/shared/services/password.service';
import { User } from '@/features/user/entities/user';
import { USER_REPOSITORY, type UserRepository } from '@/features/user/ports/user.repository';

const SEED_USER_EMAIL = 'admin@template.local';
const SEED_USER_PASSWORD = 'changeme';

@Injectable()
export class DatabaseSeedService implements OnModuleInit {
    constructor(
        @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
        @Inject(EXAMPLE_REPOSITORY) private readonly exampleRepository: ExampleRepository,
    ) {}

    async onModuleInit(): Promise<void> {
        await this.seedUser();
        await this.seedExamples();
    }

    private async seedUser(): Promise<void> {
        const existing = await this.userRepository.findByEmail(SEED_USER_EMAIL);
        if (existing) return;

        const user = User.create(SEED_USER_EMAIL, 'Template Admin');
        const passwordHash = await PasswordService.hash(SEED_USER_PASSWORD);
        await this.userRepository.save(user, passwordHash);
    }

    private async seedExamples(): Promise<void> {
        const result = await this.exampleRepository.list({ page: 1, limit: 1 });
        if (result.total > 0) return;

        await this.exampleRepository.save(ExampleItem.create('Welcome', 'First example item from the template seed'));
        await this.exampleRepository.save(ExampleItem.create('GraphQL ready', 'Use this module as a reference for new features'));
    }
}
