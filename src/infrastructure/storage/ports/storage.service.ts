export const STORAGE_SERVICE = 'StorageService';

export interface StorageFile {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
}

export interface StorageResult {
    key: string;
    url: string;
}

export interface StorageService {
    upload(file: StorageFile, path?: string): Promise<StorageResult>;
    delete(key: string): Promise<void>;
    getUrl(key: string): string;
}
