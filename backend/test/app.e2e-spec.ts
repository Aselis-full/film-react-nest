import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { HttpExceptionFilter } from '../src/common/http-exception.filter';

describe('Film API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('returns the catalogue and film schedule', async () => {
    const { body: catalogue } = await request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200);
    expect(catalogue.total).toBeGreaterThan(0);
    const { body: schedule } = await request(app.getHttpServer())
      .get('/api/afisha/films/' + catalogue.items[0].id + '/schedule')
      .expect(200);
    expect(schedule.total).toBeGreaterThan(0);
    expect(Array.isArray(schedule.items[0].taken)).toBe(true);
    await request(app.getHttpServer())
      .get('/content/afisha' + catalogue.items[0].image)
      .expect(200);
  });

  it('persists bookings and rejects concurrent duplicates', async () => {
    const { body: catalogue } = await request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200);
    const film = catalogue.items[0].id;
    const { body: schedule } = await request(app.getHttpServer())
      .get('/api/afisha/films/' + film + '/schedule')
      .expect(200);
    const session = schedule.items.find(
      (item: { taken: string[] }) => !item.taken.includes('1:1'),
    ).id;
    const order = {
      email: 'test@example.com',
      phone: '+79991234567',
      tickets: [{ film, session, row: 1, seat: 1 }],
    };
    const responses = await Promise.all([
      request(app.getHttpServer()).post('/api/afisha/order').send(order),
      request(app.getHttpServer()).post('/api/afisha/order').send(order),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([
      200, 400,
    ]);
    const { body: updated } = await request(app.getHttpServer())
      .get('/api/afisha/films/' + film + '/schedule')
      .expect(200);
    expect(
      updated.items.find((item: { id: string }) => item.id === session).taken,
    ).toContain('1:1');
    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({ ...order, tickets: [] })
      .expect(400);
  });
});
