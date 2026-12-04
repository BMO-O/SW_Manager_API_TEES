import nock from 'nock';
import { SwapiAxiosGateway } from '../../src/infrastructure/gateways/SwapiAxiosGateway';
import { env } from '../../src/main/config/env';

const base = env.SWAPI_BASE_URL.replace(/\/$/, '');
const luke = {
  name: 'Luke Skywalker',
  url: `${base}/people/1/`,
  homeworld: `${base}/planets/1/`,
  species: [`${base}/species/1/`],
  height: '172',
  mass: '77',
  hair_color: 'blond',
  eye_color: 'blue',
  birth_year: '19BBY',
  gender: 'male',
  films: ['film1', 'film2'],
};

beforeAll(() => nock.disableNetConnect());
afterEach(() => {
  const pending = nock.pendingMocks();
  nock.cleanAll();
  expect(pending).toEqual([]);
});
afterAll(() => nock.enableNetConnect());

test('consulta HTTP, planeta, espécie e DTO da SWAPI', async () => {
  nock(base)
    .get('/people/')
    .query({ search: 'Luke Skywalker' })
    .reply(200, { count: 1, results: [luke] });
  nock(base).get('/planets/1/').reply(200, { name: 'Tatooine' });
  nock(base).get('/species/1/').reply(200, { name: 'Human' });
  await expect(new SwapiAxiosGateway().findByName('Luke Skywalker')).resolves.toMatchObject({
    name: 'Luke Skywalker',
    externalId: '1',
    homeworld: 'Tatooine',
    species: 'Human',
    heightCm: 172,
    massKg: 77,
    filmsCount: 2,
  });
});

test('resultado vazio e personagem inexistente por ID', async () => {
  nock(base).get('/people/').query({ search: 'Inexistente' }).reply(200, { count: 0, results: [] });
  nock(base).get('/people/999/').reply(404);
  const gateway = new SwapiAxiosGateway();
  await expect(gateway.findByName('Inexistente')).resolves.toBeNull();
  await expect(gateway.findById('999')).resolves.toBeNull();
});

test('indisponibilidade externa vira erro de aplicação 503', async () => {
  nock(base).get('/people/').query({ search: 'Luke' }).reply(503);
  await expect(new SwapiAxiosGateway().findByName('Luke')).rejects.toMatchObject({
    statusCode: 503,
  });
});
