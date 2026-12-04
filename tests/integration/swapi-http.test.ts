import nock from 'nock';
// Exercise the real Axios gateway instead of the deterministic in-memory implementation.
jest.mock('../../src/main/config/env', () => {
  const actual = jest.requireActual<typeof import('../../src/main/config/env')>(
    '../../src/main/config/env',
  );
  return { ...actual, env: { ...actual.env, USE_EXTERNAL_API: true } };
});
import { env } from '../../src/main/config/env';
import { api, register, login, bearer } from '../helpers/http';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';

const base = env.SWAPI_BASE_URL.replace(/\/$/, '');
const raw = {
  name: 'Luke Skywalker',
  url: `${base}/people/1/`,
  height: '172',
  mass: '77',
  hair_color: 'blond',
  eye_color: 'blue',
  birth_year: '19BBY',
  gender: 'male',
  films: [],
};
beforeAll(async () => {
  nock.disableNetConnect();
  nock.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
  await resetDatabase();
});
afterEach(() => {
  const pending = nock.pendingMocks();
  nock.cleanAll();
  expect(pending).toEqual([]);
});
afterAll(async () => {
  nock.enableNetConnect();
  await prisma.$disconnect();
});

test('pesquisa externa, captura persistida e falhas HTTP sem internet', async () => {
  nock(base)
    .get('/people/')
    .query({ search: 'Luke Skywalker' })
    .twice()
    .reply(200, { count: 1, results: [raw] });
  const result = await api
    .get('/api/v1/characters/swapi/search')
    .query({ nome: raw.name })
    .expect(200);
  expect(result.body).toMatchObject({ name: raw.name, externalId: '1' });
  await register('swapi-hunter').expect(201);
  const token = bearer((await login('swapi-hunter').expect(200)).body.data.token);
  await api
    .post('/api/v1/me/personagens/capturar')
    .set('Authorization', token)
    .send({ nome: raw.name })
    .expect(201);
  await api.get('/api/v1/me/personagens').set('Authorization', token).expect(200);
  expect(await prisma.capture.count({ where: { hunterId: 'swapi-hunter' } })).toBe(1);
  nock(base).get('/people/').query({ search: 'Missing' }).reply(200, { count: 0, results: [] });
  await api.get('/api/v1/characters/swapi/search').query({ nome: 'Missing' }).expect(404);
  nock(base).get('/people/').query({ search: 'Offline' }).reply(503);
  await api.get('/api/v1/characters/swapi/search').query({ nome: 'Offline' }).expect(503);
});
