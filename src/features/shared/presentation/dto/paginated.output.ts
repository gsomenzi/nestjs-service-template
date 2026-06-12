import { Field, Int } from '@nestjs/graphql';

export abstract class PaginatedOutput {
    @Field(() => Int)
    total: number;

    @Field(() => Int)
    page: number;

    @Field(() => Int)
    limit: number;
}
