import { type ArgumentsHost, Catch } from '@nestjs/common';
import { GqlExceptionFilter } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { ApplicationError } from '../errors/application-error';

@Catch(ApplicationError)
export class GqlApplicationErrorFilter implements GqlExceptionFilter {
    catch(exception: ApplicationError, _host: ArgumentsHost) {
        const http = exception.toHttpException();
        const status = http.getStatus();

        return new GraphQLError(exception.message, {
            extensions: { code: this.statusToCode(status), status },
        });
    }

    private statusToCode(status: number): string {
        const map: Record<number, string> = {
            400: 'BAD_REQUEST',
            401: 'UNAUTHORIZED',
            403: 'FORBIDDEN',
            404: 'NOT_FOUND',
            409: 'CONFLICT',
            422: 'UNPROCESSABLE_ENTITY',
        };
        return map[status] ?? 'INTERNAL_SERVER_ERROR';
    }
}
