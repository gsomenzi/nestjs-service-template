import { NotFoundException } from '@nestjs/common';
import { ApplicationError } from '@/features/shared/errors/application-error';

export class ExampleNotFoundError extends ApplicationError {
    readonly code = 'EXAMPLE_NOT_FOUND';

    constructor(id: string) {
        super(`Example with id ${id} not found`);
    }

    toHttpException() {
        return new NotFoundException(this.message);
    }
}
