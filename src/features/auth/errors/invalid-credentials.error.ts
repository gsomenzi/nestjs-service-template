import { UnauthorizedException } from '@nestjs/common';
import { ApplicationError } from '@/features/shared/errors/application-error';

export class InvalidCredentialsError extends ApplicationError {
    readonly code = 'INVALID_CREDENTIALS';

    constructor() {
        super('Invalid credentials');
    }

    toHttpException() {
        return new UnauthorizedException(this.message);
    }
}
