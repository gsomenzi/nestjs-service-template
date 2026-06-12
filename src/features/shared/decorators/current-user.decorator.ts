import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { User } from '@/features/user/entities/user';

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): User => {
    if (context.getType() === 'http') {
        return context.switchToHttp().getRequest<{ user: User }>().user;
    }
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext<{ req: { user: User } }>().req.user;
});
