import { api, register, login, bearer, cookie } from '../helpers/http';
import { resetDatabase } from '../helpers/reset-db';
import { prisma } from '../../src/infrastructure/database/prisma/client';
beforeAll(resetDatabase);
afterAll(async () => {
  await prisma.$disconnect();
});
test('cadastro, login, perfil, rotação, replay e logout', async () => {
  const registered = await register('one').expect(201);
  expect(registered.body.data.role).toBe('USER');
  expect(registered.body.data).not.toHaveProperty('senhaHash');
  const record = await prisma.bountyHunter.findUniqueOrThrow({ where: { id: 'one' } });
  expect(record.senhaHash).not.toBe('strong123');
  const logged = await login('one').expect(200);
  const first = logged.body.data.token;
  const originalCookie = cookie(logged);
  expect(JSON.stringify(logged.body)).not.toContain('refreshToken');
  expect(JSON.stringify(logged.headers['set-cookie'])).toContain('HttpOnly');
  await api.get('/api/v1/auth/me').set('Authorization', bearer(first)).expect(200);
  const refreshed = await api
    .post('/api/v1/auth/refresh-token')
    .set('Cookie', originalCookie)
    .expect(200);
  const second = refreshed.body.data.token;
  expect(second).not.toBe(first);
  await api.post('/api/v1/auth/refresh-token').set('Cookie', originalCookie).expect(401);
  await api.post('/api/v1/auth/logout').set('Authorization', bearer(second)).expect(200);
  await api.get('/api/v1/auth/me').set('Authorization', bearer(second)).expect(401);
  await api.post('/api/v1/auth/refresh-token').set('Cookie', cookie(refreshed)).expect(401);
  expect(await prisma.refreshToken.count()).toBe(0);
  expect(await prisma.revokedToken.count()).toBe(1);
});
