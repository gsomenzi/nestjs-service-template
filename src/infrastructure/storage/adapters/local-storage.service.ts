import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StorageFile, StorageResult, StorageService } from '../ports/storage.service';

@Injectable()
export class LocalStorageService implements StorageService {
    private readonly destination: string;

    constructor(private config: ConfigService) {
        this.destination = this.config.get<string>('UPLOAD_DEST', './uploads');
    }

    async upload(file: StorageFile, path?: string): Promise<StorageResult> {
        const dir = path ? join(this.destination, path) : this.destination;
        await mkdir(dir, { recursive: true });

        const key = `${randomUUID()}${extname(file.originalname)}`;
        const fullPath = join(dir, key);

        await writeFile(fullPath, file.buffer);

        const storedKey = path ? `${path}/${key}` : key;
        return {
            key: storedKey,
            url: this.getUrl(storedKey),
        };
    }

    async delete(key: string): Promise<void> {
        const fullPath = join(this.destination, key);
        await unlink(fullPath).catch(() => null);
    }

    getUrl(key: string): string {
        const baseUrl = this.config.get<string>('APP_BASE_URL', 'http://localhost:3000');
        return `${baseUrl}/uploads/${key}`;
    }
}
