import { ExampleItem } from '../entities/example-item';

export const EXAMPLE_REPOSITORY = 'ExampleRepository';

export interface ExampleListParams {
    page: number;
    limit: number;
}

export interface ExampleListResult {
    items: ExampleItem[];
    total: number;
    page: number;
    limit: number;
}

export interface ExampleRepository {
    save(entity: ExampleItem): Promise<void>;
    findById(id: string): Promise<ExampleItem | null>;
    list(params: ExampleListParams): Promise<ExampleListResult>;
}
