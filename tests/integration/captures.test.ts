import { api, register, login, bearer } from '../helpers/http';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
beforeAll(resetDatabase);
afterAll(async () => {
  await prisma.$disconnect();
});
test('integra catálogo, gateway, permissões, limite e exclusividade', async () => {
  await register('a').expect(201);
  await register('b').expect(201);
  await register('admin').expect(201);
  await prisma.bountyHunter.update({ where: { id: 'admin' }, data: { role: 'ADMIN' } });
  const a = bearer((await login('a').expect(200)).body.data.token),
    b = bearer((await login('b').expect(200)).body.data.token),
    admin = bearer((await login('admin').expect(200)).body.data.token);
  await api.get('/api/v1/characters/swapi/search?nome=Luke').expect(200);
  await api.get('/api/v1/characters/swapi/search?nome=missing').expect(404);
  const first = await api
    .post('/api/v1/me/personagens/capturar')
    .set('Authorization', a)
    .send({ nome: 'Luke Skywalker' })
    .expect(201);
  const captureId = first.body.data.id;
  await api
    .post('/api/v1/me/personagens/capturar')
    .set('Authorization', b)
    .send({ nome: 'Luke Skywalker' })
    .expect(409);
  await api
    .get('/api/v1/me/personagens')
    .set('Authorization', a)
    .expect(200)
    .expect((r) => expect(r.body.data[0].character.nome).toBe('Luke Skywalker'));
  await api.get('/api/v1/hunters/a/team').set('Authorization', b).expect(403);
  await api.delete(`/api/v1/me/personagens/${captureId}`).set('Authorization', b).expect(403);
  await api.delete('/api/v1/characters/swapi-1').set('Authorization', admin).expect(409);
  for (let i = 0; i < 6; i++)
    await api
      .post('/api/v1/characters')
      .set('Authorization', admin)
      .send({
        id: `c${i}`,
        nome: `Character ${i}`,
        raca: 'HUMANO',
        classes: ['JEDI'],
        aliancas: ['REBELDE'],
        planetaNatal: 'Tatooine',
      })
      .expect(201);
  for (let i = 0; i < 5; i++)
    await api
      .post('/api/v1/me/personagens/capturar')
      .set('Authorization', a)
      .send({ characterId: `c${i}` })
      .expect(201);
  await api
    .post('/api/v1/me/personagens/capturar')
    .set('Authorization', a)
    .send({ characterId: 'c5' })
    .expect(409);
  await api.delete(`/api/v1/me/personagens/${captureId}`).set('Authorization', admin).expect(204);
  await api
    .post('/api/v1/hunters/b/captures')
    .set('Authorization', b)
    .send({ characterId: 'swapi-1' })
    .expect(201);
  await api
    .get('/api/v1/characters?page=2&limit=2')
    .expect(200)
    .expect((r) => expect(r.body.meta.page).toBe(2));
  // With five active captures, simultaneous requests must not produce a seventh.
  await api
    .post('/api/v1/characters')
    .set('Authorization', admin)
    .send({
      id: 'race',
      nome: 'Race target',
      raca: 'HUMANO',
      classes: ['JEDI'],
      aliancas: ['REBELDE'],
      planetaNatal: 'Tatooine',
    })
    .expect(201);
  const parallel = await Promise.all(
    ['c5', 'race'].map((characterId) =>
      api.post('/api/v1/me/personagens/capturar').set('Authorization', a).send({ characterId }),
    ),
  );
  expect(parallel.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(await prisma.capture.count({ where: { hunterId: 'a' } })).toBe(6);
  await api.get('/api/v1/swapi/characters/1').set('Authorization', a).expect(200);
  await api.get('/health').expect(200);
  await api
    .get('/api/docs.json')
    .expect(200)
    .expect((r) => expect(r.body.openapi).toBe('3.0.0'));
});
