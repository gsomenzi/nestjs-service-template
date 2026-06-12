import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '@/features/user/entities/user';
import { UserRepository, UserWithPasswordHash } from '@/features/user/ports/user.repository';
import { UserEntry } from './user.entry';

@Injectable()
// biome-ignore lint/style/useNamingConvention: DB is an abbreviation of database and must to be in uppercase
export class DBUserRepository implements UserRepository {
    constructor(@InjectDataSource() private datasource: DataSource) {}

    async save(entity: User, passwordHash: string): Promise<void> {
        const entry = UserEntry.fromEntity(entity, passwordHash);
        await this.datasource.createQueryBuilder().insert().into(UserEntry).values(entry).execute();
    }

    async findById(id: string): Promise<User | null> {
        const entry = await this.datasource.getRepository(UserEntry).createQueryBuilder().where({ id }).getOne();
        return entry ? entry.toEntity() : null;
    }

    async findByEmail(email: string): Promise<User | null> {
        const entry = await this.datasource.getRepository(UserEntry).createQueryBuilder().where({ email }).getOne();
        return entry ? entry.toEntity() : null;
    }

    async findByEmailWithPasswordHash(email: string): Promise<UserWithPasswordHash | null> {
        const entry = await this.datasource.getRepository(UserEntry).createQueryBuilder().where({ email }).getOne();
        if (!entry) return null;
        return { user: entry.toEntity(), passwordHash: entry.password };
    }
}
