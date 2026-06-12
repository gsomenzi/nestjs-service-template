import { Module } from '@nestjs/common';
import { PersistenceModule } from '@/infrastructure/persistence/persistence.module';
import { ExampleResolver } from './presentation/example.resolver';
import { GetExampleUseCase } from './use-cases/get-example.use-case';
import { ListExamplesUseCase } from './use-cases/list-examples.use-case';

@Module({
    imports: [PersistenceModule],
    providers: [ExampleResolver, GetExampleUseCase, ListExamplesUseCase],
})
export class ExampleModule {}
