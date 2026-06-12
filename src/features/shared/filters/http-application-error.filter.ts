import { type ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { ApplicationError } from '../errors/application-error';

@Catch(ApplicationError)
export class HttpApplicationErrorFilter implements ExceptionFilter {
    catch(exception: ApplicationError, host: ArgumentsHost) {
        const http = exception.toHttpException();
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        response.status(http.getStatus()).json({
            statusCode: http.getStatus(),
            code: exception.code,
            message: exception.message,
        });
    }
}
