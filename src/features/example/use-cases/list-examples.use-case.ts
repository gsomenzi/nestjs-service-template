import { Inject, Injectable } from '@nestjs/common';
import { EXAMPLE_REPOSITORY, type ExampleListParams, type ExampleRepository } from '../ports/example.repository';

@Injectable()
export class ListExamplesUseCase {
    constructor(@Inject(EXAMPLE_REPOSITORY) private exampleRepository: ExampleRepository) {}

    execute(params: ExampleListParams) {
        return this.exampleRepository.list(params);
    }
}
