import { HttpException } from '@nestjs/common';

export abstract class ApplicationError extends Error {
    abstract readonly code: string;

    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
    }

    abstract toHttpException(): HttpException;
}
