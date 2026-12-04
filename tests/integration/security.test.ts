import { api, register, login, bearer } from '../helpers/http';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
beforeAll(resetDatabase);
afterAll(async () => {
  await prisma.$disconnect();
});
test('headers, Zod, CORS, RBAC, entrada maliciosa e rate limit', async () => {
  await api
    .get('/health')
    .expect(200)
    .expect('X-Content-Type-Options', 'nosniff')
    .expect((r) => {
      expect(r.body).toMatchObject({
        status: 'healthy',
        database: 'connected',
        uptime: expect.any(Number),
        timestamp: expect.any(String),
      });
      expect(r.headers['x-request-id']).toBeTruthy();
    });
  await api.get('/api/v1/characters').query({ $where: 'invalid' }).expect(400);
  await api
    .post('/api/v1/auth/register')
    .send({
      nome: 'Test',
      idade: 30,
      email: 'test@example.com',
      senha: 'strong123',
      extra: { 'invalid.key': true },
    })
    .expect(400);
  await api.get('/api/v1/characters').set('Origin', 'https://untrusted.example').expect(403);
  await api
    .post('/api/v1/auth/register')
    .send({
      nome: '<script>alert(1)</script>',
      idade: 30,
      email: 'x@example.com',
      senha: 'strong123',
    })
    .expect(400);
  await api
    .post('/api/v1/auth/register')
    .send({ nome: 'Test', idade: 30, email: 'bad', senha: 'x' })
    .expect(400);
  await register('user').expect(201);
  const logged = await login('user').expect(200);
  const auth = bearer(logged.body.data.token);
  await api
    .patch('/api/v1/hunters/user/role')
    .set('Authorization', auth)
    .send({ role: 'ADMIN' })
    .expect(403);
  await api.post('/api/v1/characters').set('Authorization', auth).send({}).expect(403);
  await api.get('/api/v1/me/personagens').set('Authorization', 'Basic invalid').expect(401);
  await api.get('/api/v1/characters?page=1&page=2').expect(400);
  await api.get('/api/v1/characters?page=2abc').expect(400);
  for (let i = 0; i < 4; i++)
    await api
      .post('/api/v1/auth/login')
      .send({ email: 'user@example.com', senha: 'wrong' })
      .expect(401);
  await api
    .post('/api/v1/auth/login')
    .send({ email: 'user@example.com', senha: 'wrong' })
    .expect(429);
});
