import { User } from '../entities/user';

export const USER_REPOSITORY = 'UserRepository';

export interface UserWithPasswordHash {
    user: User;
    passwordHash: string;
}

export interface UserRepository {
    save(entity: User, passwordHash: string): Promise<void>;
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findByEmailWithPasswordHash(email: string): Promise<UserWithPasswordHash | null>;
}
