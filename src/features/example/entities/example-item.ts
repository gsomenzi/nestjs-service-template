import { IDGenerationService } from '@/features/shared/services/id-generation.service';

export class ExampleItem {
    id: string;
    title: string;
    description: string | null;
    createdAt: Date;

    constructor(id: string, title: string, description: string | null, createdAt: Date) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.createdAt = createdAt;
    }

    static create(title: string, description: string | null = null): ExampleItem {
        return new ExampleItem(IDGenerationService.generate(), title, description, new Date());
    }
}
