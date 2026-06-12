import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';
import { ExampleItem } from '@/features/example/entities/example-item';

@Entity('examples')
export class ExampleEntry {
    @PrimaryColumn()
    id: string;

    @Column()
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    static fromEntity(entity: ExampleItem): ExampleEntry {
        const entry = new ExampleEntry();
        entry.id = entity.id;
        entry.title = entity.title;
        entry.description = entity.description;
        entry.createdAt = entity.createdAt;
        return entry;
    }

    toEntity(): ExampleItem {
        return new ExampleItem(this.id, this.title, this.description, this.createdAt);
    }
}
