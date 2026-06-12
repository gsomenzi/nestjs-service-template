import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PaginatedOutput } from '@/features/shared/presentation/dto/paginated.output';

@ObjectType()
export class ExampleOutput {
    @Field()
    id: string;

    @Field()
    title: string;

    @Field(() => String, { nullable: true })
    description: string | null;

    @Field(() => Date)
    createdAt: Date;
}

@ObjectType()
export class ExampleListOutput extends PaginatedOutput {
    @Field(() => [ExampleOutput])
    items: ExampleOutput[];

    @Field(() => Int)
    declare total: number;

    @Field(() => Int)
    declare page: number;

    @Field(() => Int)
    declare limit: number;
}
