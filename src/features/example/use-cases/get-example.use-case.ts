import { Inject, Injectable } from '@nestjs/common';
import { ExampleNotFoundError } from '../errors/example-not-found.error';
import { EXAMPLE_REPOSITORY, type ExampleRepository } from '../ports/example.repository';

@Injectable()
export class GetExampleUseCase {
    constructor(@Inject(EXAMPLE_REPOSITORY) private exampleRepository: ExampleRepository) {}

    async execute(id: string) {
        const item = await this.exampleRepository.findById(id);
        if (!item) throw new ExampleNotFoundError(id);
        return item;
    }
}
