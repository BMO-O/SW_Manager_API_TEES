import request from 'supertest';
import { app } from '../../src/main/app';
export const api = request(app);
export const password = 'strong123';
export const credentials = (id: string) => ({ email: `${id}@example.com`, senha: password });
export const register = (id: string) =>
  api
    .post('/api/v1/auth/register')
    .send({ id, nome: `Hunter ${id}`, idade: 30, ...credentials(id), role: 'ADMIN' });
export const login = (id: string) => api.post('/api/v1/auth/login').send(credentials(id));
export const bearer = (token: string) => `Bearer ${token}`;
export const cookie = (response: request.Response) => {
  const header = response.headers['set-cookie'] as unknown as string[] | string;
  return (Array.isArray(header) ? header[0] : header).split(';')[0];
};
