import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { Public } from '@/features/shared/decorators/public.decorator';
import { AuthenticateUseCase } from '../use-cases/authenticate.use-case';
import { AuthCredentialsInput } from './dto/auth-credentials.input';
import { AuthCredentialsOutput } from './dto/auth-credentials.output';

@Resolver()
export class AuthResolver {
    constructor(private authenticateUseCase: AuthenticateUseCase) {}

    @Public()
    @Mutation(() => AuthCredentialsOutput, { name: 'Authenticate' })
    async authenticate(@Args('credentials') credentials: AuthCredentialsInput): Promise<AuthCredentialsOutput> {
        return this.authenticateUseCase.execute(credentials.toParams());
    }
}
