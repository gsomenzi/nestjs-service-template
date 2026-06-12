import { Args, Query, Resolver } from '@nestjs/graphql';
import { Public } from '@/features/shared/decorators/public.decorator';
import { GetExampleUseCase } from '../use-cases/get-example.use-case';
import { ListExamplesUseCase } from '../use-cases/list-examples.use-case';
import { ExampleListOutput, ExampleOutput } from './dto/example.output';
import { ListExamplesInput } from './dto/list-examples.input';

@Resolver(() => ExampleOutput)
export class ExampleResolver {
    constructor(
        private getExampleUseCase: GetExampleUseCase,
        private listExamplesUseCase: ListExamplesUseCase,
    ) {}

    @Public()
    @Query(() => ExampleListOutput, { name: 'Examples' })
    async examples(@Args('input', { nullable: true }) input?: ListExamplesInput): Promise<ExampleListOutput> {
        const params = input?.toParams() ?? { page: 1, limit: 10 };
        const result = await this.listExamplesUseCase.execute(params);
        return {
            items: result.items.map((item) => ({
                id: item.id,
                title: item.title,
                description: item.description,
                createdAt: item.createdAt,
            })),
            total: result.total,
            page: result.page,
            limit: result.limit,
        };
    }

    @Public()
    @Query(() => ExampleOutput, { name: 'Example' })
    async example(@Args('id') id: string): Promise<ExampleOutput> {
        const item = await this.getExampleUseCase.execute(id);
        return {
            id: item.id,
            title: item.title,
            description: item.description,
            createdAt: item.createdAt,
        };
    }
}
