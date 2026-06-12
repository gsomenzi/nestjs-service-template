/** biome-ignore-all lint/style/useNamingConvention: AWS SDK field names use snake_case */
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StorageFile, StorageResult, StorageService } from '../ports/storage.service';

@Injectable()
export class S3StorageService implements StorageService {
    private readonly client: S3Client;
    private readonly bucket: string;
    private readonly region: string;
    private readonly cdnUrl?: string;
    private readonly publicRead: boolean;

    constructor(private config: ConfigService) {
        this.region = this.config.getOrThrow<string>('AWS_S3_REGION');
        this.bucket = this.config.getOrThrow<string>('AWS_S3_BUCKET');
        this.cdnUrl = this.config.get<string>('AWS_S3_CDN_URL');
        this.publicRead = this.config.get<string>('AWS_S3_PUBLIC_READ', 'false') === 'true';

        this.client = new S3Client({
            region: this.region,
            ...(this.config.get<string>('AWS_S3_ENDPOINT') && {
                endpoint: this.config.get<string>('AWS_S3_ENDPOINT'),
                forcePathStyle: true,
            }),
        });
    }

    async upload(file: StorageFile, path?: string): Promise<StorageResult> {
        const filename = `${randomUUID()}${extname(file.originalname)}`;
        const key = path ? `${path}/${filename}` : filename;

        await this.client.send(
            new PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                Body: file.buffer,
                ContentType: file.mimetype,
                ...(this.publicRead && { ACL: 'public-read' }),
            }),
        );

        return {
            key,
            url: this.getUrl(key),
        };
    }

    async delete(key: string): Promise<void> {
        await this.client.send(
            new DeleteObjectCommand({
                Bucket: this.bucket,
                Key: key,
            }),
        );
    }

    getUrl(key: string): string {
        if (this.cdnUrl) {
            return `${this.cdnUrl}/${key}`;
        }
        return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
    }
}
