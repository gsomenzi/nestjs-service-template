import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('App (e2e)', () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
        process.env.DB_PATH = ':memory:';
        process.env.NODE_ENV = 'test';

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.use(cookieParser());
        app.useGlobalPipes(new ValidationPipe({ transform: true }));
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it('GET /health returns ok', () => {
        return request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
    });

    it('GET / returns service name', () => {
        return request(app.getHttpServer()).get('/').expect(200).expect('nestjs-service-template');
    });

    it('POST /graphql Examples query returns seeded items', () => {
        return request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    query {
                        Examples {
                            total
                            items { id title }
                        }
                    }
                `,
            })
            .expect(200)
            .expect((res) => {
                expect(res.body.data.Examples.total).toBeGreaterThanOrEqual(2);
                expect(res.body.data.Examples.items.length).toBeGreaterThanOrEqual(2);
            });
    });

    it('POST /graphql Authenticate mutation returns accessToken', () => {
        return request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation {
                        Authenticate(credentials: { email: "admin@template.local", password: "changeme" }) {
                            accessToken
                        }
                    }
                `,
            })
            .expect(200)
            .expect((res) => {
                expect(res.body.data.Authenticate.accessToken).toBeDefined();
            });
    });
});
