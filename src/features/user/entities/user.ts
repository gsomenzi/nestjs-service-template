import { IDGenerationService } from '@/features/shared/services/id-generation.service';

export class User {
    id: string;
    email: string;
    name: string;

    constructor(id: string, email: string, name: string) {
        this.id = id;
        this.email = email;
        this.name = name;
    }

    static create(email: string, name: string): User {
        const id = IDGenerationService.generate();
        return new User(id, email, name);
    }
}
