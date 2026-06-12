import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from '@/features/shared/decorators/public.decorator';
import { USER_REPOSITORY, type UserRepository } from '@/features/user/ports/user.repository';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private reflector: Reflector,
        @Inject(USER_REPOSITORY) private userRepository: UserRepository,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
        if (isPublic) return true;

        const req = this.getRequest(context);
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) throw new UnauthorizedException('Missing or invalid token');
        const token = authHeader.slice(7);
        try {
            const payload = this.jwtService.verify<{ sub: string; email: string }>(token);
            const user = await this.userRepository.findById(payload.sub);
            if (!user) throw new UnauthorizedException('User no longer exists');
            req.user = user;
        } catch (err) {
            if (err instanceof UnauthorizedException) throw err;
            throw new UnauthorizedException('Invalid or expired token');
        }

        return true;
    }

    private getRequest(context: ExecutionContext): { headers: Record<string, string | undefined>; user?: unknown } {
        if (context.getType() === 'http') {
            return context.switchToHttp().getRequest();
        }
        const ctx = GqlExecutionContext.create(context);
        return ctx.getContext<{ req: { headers: Record<string, string | undefined>; user?: unknown } }>().req;
    }
}
