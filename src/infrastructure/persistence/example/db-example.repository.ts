import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ExampleItem } from '@/features/example/entities/example-item';
import type { ExampleListParams, ExampleListResult, ExampleRepository } from '@/features/example/ports/example.repository';
import { ExampleEntry } from './example.entry';

@Injectable()
// biome-ignore lint/style/useNamingConvention: DB is an abbreviation of database and must to be in uppercase
export class DBExampleRepository implements ExampleRepository {
    constructor(@InjectDataSource() private datasource: DataSource) {}

    async save(entity: ExampleItem): Promise<void> {
        const entry = ExampleEntry.fromEntity(entity);
        await this.datasource.createQueryBuilder().insert().into(ExampleEntry).values(entry).execute();
    }

    async findById(id: string): Promise<ExampleItem | null> {
        const entry = await this.datasource.getRepository(ExampleEntry).createQueryBuilder().where({ id }).getOne();
        return entry ? entry.toEntity() : null;
    }

    async list(params: ExampleListParams): Promise<ExampleListResult> {
        const repo = this.datasource.getRepository(ExampleEntry);
        const [entries, total] = await repo.findAndCount({
            order: { createdAt: 'DESC' },
            skip: (params.page - 1) * params.limit,
            take: params.limit,
        });

        return {
            items: entries.map((entry) => entry.toEntity()),
            total,
            page: params.page,
            limit: params.limit,
        };
    }
}
