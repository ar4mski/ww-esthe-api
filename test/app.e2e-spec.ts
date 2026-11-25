import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Treatments (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/treatments (GET)', () => {
    return request(app.getHttpServer()).get('/treatments').expect(200);
  });

  it('/treatments/not-found (GET)', () => {
    return request(app.getHttpServer())
      .get('/treatments/not-found')
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
