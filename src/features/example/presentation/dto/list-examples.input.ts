import { InputType } from '@nestjs/graphql';
import { GenericListInput } from '@/features/shared/presentation/dto/generic-list.input';
import type { ExampleListParams } from '../../ports/example.repository';

@InputType()
export class ListExamplesInput extends GenericListInput<ExampleListParams> {
    toParams(): ExampleListParams {
        return { page: this.page, limit: this.limit };
    }
}
