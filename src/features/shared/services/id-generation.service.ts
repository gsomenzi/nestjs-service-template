import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';

@Injectable()
// biome-ignore lint/style/useNamingConvention: ID is an abbreviation for Identifier and must be on uppercase
export class IDGenerationService {
    static generate() {
        return randomUUID();
    }
}
