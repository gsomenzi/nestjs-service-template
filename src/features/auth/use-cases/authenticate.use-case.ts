import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PasswordService } from '@/features/shared/services/password.service';
import { USER_REPOSITORY, type UserRepository } from '@/features/user/ports/user.repository';
import { InvalidCredentialsError } from '../errors/invalid-credentials.error';

export interface AuthCredentialsParams {
    email: string;
    password: string;
}

@Injectable()
export class AuthenticateUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private userRepository: UserRepository,
        private jwtService: JwtService,
    ) {}

    async execute(credentials: AuthCredentialsParams): Promise<{ accessToken: string }> {
        const result = await this.userRepository.findByEmailWithPasswordHash(credentials.email);
        if (!result) throw new InvalidCredentialsError();
        const isValid = await PasswordService.compare(credentials.password, result.passwordHash);
        if (!isValid) throw new InvalidCredentialsError();
        const accessToken = this.jwtService.sign({ sub: result.user.id, email: result.user.email });
        return { accessToken };
    }
}
