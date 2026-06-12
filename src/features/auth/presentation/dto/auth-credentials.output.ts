import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AuthCredentialsOutput {
    @Field()
    accessToken: string;
}
