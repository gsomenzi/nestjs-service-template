import { Optional } from '@nestjs/common';
import { Field, InputType, Int } from '@nestjs/graphql';
import { IsPositive, Max } from 'class-validator';

type GenericListingParams = { page: number; limit: number };

@InputType()
export abstract class GenericListInput<T = GenericListingParams> {
    @Field(() => Int)
    @IsPositive()
    @Optional()
    page: number = 1;

    @Field(() => Int)
    @Max(100)
    @IsPositive()
    @Optional()
    limit: number = 10;

    abstract toParams(): T;
}
