import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { User } from '@/features/user/entities/user';

@Entity('users')
export class UserEntry {
    @PrimaryColumn()
    id: string;

    @Column()
    name: string;

    @Index({ unique: true })
    @Column()
    email: string;

    @Column()
    password: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    static fromEntity(entity: User, password: string): UserEntry {
        const entry = new UserEntry();
        entry.id = entity.id;
        entry.name = entity.name;
        entry.email = entity.email;
        entry.password = password;
        entry.createdAt = new Date();
        entry.updatedAt = new Date();
        return entry;
    }

    toEntity(): User {
        return new User(this.id, this.email, this.name);
    }
}
