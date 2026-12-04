import { BountyHunter } from '../../src/domain/entities/BountyHunter';
import { CreateHunterUseCase } from '../../src/application/use-cases/CreateHunterUseCase';
import { AuthenticateHunterUseCase } from '../../src/application/use-cases/AuthenticateHunterUseCase';
import { RefreshTokenUseCase } from '../../src/application/use-cases/RefreshTokenUseCase';
import { GetCurrentHunterUseCase } from '../../src/application/use-cases/GetCurrentHunterUseCase';
import { UpdateHunterRoleUseCase } from '../../src/application/use-cases/UpdateHunterRoleUseCase';
import { InMemoryHunterRepository } from '../mocks/in-memory-hunter-repository';
import { InMemoryTokenRepository } from '../mocks/in-memory-token-repository';
import { FakeHashProvider } from '../mocks/fake-hash-provider';
const input = {
  id: 'hunter',
  nome: 'Han Solo',
  idade: 35,
  email: 'han@example.com',
  senha: 'strong123',
};
describe('Caçadores e ciclo de sessão', () => {
  let hunters: InMemoryHunterRepository, tokens: InMemoryTokenRepository, hash: FakeHashProvider;
  beforeEach(() => {
    hunters = new InMemoryHunterRepository();
    tokens = new InMemoryTokenRepository();
    hash = new FakeHashProvider();
  });
  test('cadastro, ID automático, role USER, hash e DTO seguro', async () => {
    const useCase = new CreateHunterUseCase(hunters, hash);
    const hunter = await useCase.execute({
      ...input,
      id: undefined,
      email: 'HAN@example.com',
      role: 'ADMIN',
    });
    expect(hunter.id).toBeTruthy();
    expect(hunter.role).toBe('USER');
    expect(hunter.senhaHash).toBe('hashed_strong123');
    expect(hunter.toJSON()).not.toHaveProperty('senhaHash');
    await expect(useCase.execute(input)).rejects.toMatchObject({ statusCode: 409 });
    await useCase.execute({ ...input, email: 'other@example.com' });
    await expect(useCase.execute({ ...input, email: 'new@example.com' })).rejects.toMatchObject({
      statusCode: 409,
    });
  });
  test.each([{ id: '' }, { nome: '' }, { idade: 0 }, { idade: 1.5 }, { email: '' }])(
    'invariante %j',
    (changes) => {
      expect(() => new BountyHunter({ ...input, ...changes })).toThrow();
    },
  );
  test('autenticação, renovação, reutilização, expiração e DTO', async () => {
    await new CreateHunterUseCase(hunters, hash).execute(input);
    const login = new AuthenticateHunterUseCase(hunters, hash, tokens);
    await expect(
      login.execute({ email: 'missing@example.com', senha: input.senha }),
    ).rejects.toMatchObject({ statusCode: 401 });
    await expect(login.execute({ email: input.email, senha: 'wrong' })).rejects.toMatchObject({
      statusCode: 401,
    });
    await hunters.create(new BountyHunter({ ...input, id: 'nohash', email: 'nohash@example.com' }));
    await expect(
      login.execute({ email: 'nohash@example.com', senha: input.senha }),
    ).rejects.toMatchObject({ statusCode: 401 });
    const first = await login.execute({ email: 'HAN@example.com', senha: input.senha });
    expect(first.token).toBeTruthy();
    expect(first.hunter).not.toHaveProperty('senhaHash');
    const refresh = new RefreshTokenUseCase(tokens, hunters);
    const second = await refresh.execute({ refreshToken: first.refreshToken });
    expect(second.token).not.toBe(first.token);
    expect(second.refreshToken).not.toBe(first.refreshToken);
    await expect(refresh.execute({ refreshToken: first.refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });
    await tokens.createRefreshToken(input.id, 'expired', new Date(0));
    await expect(refresh.execute({ refreshToken: 'expired' })).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(await tokens.findRefreshToken('expired')).toBeNull();
    await tokens.createRefreshToken('missing', 'orphan', new Date(Date.now() + 10000));
    await expect(refresh.execute({ refreshToken: 'orphan' })).rejects.toMatchObject({
      statusCode: 401,
    });
    const current = new GetCurrentHunterUseCase(hunters);
    expect(await current.execute(input.id)).not.toHaveProperty('senhaHash');
    await expect(current.execute('missing')).rejects.toMatchObject({ statusCode: 404 });
  });
  test('renovação concorrente só permite um uso e atualização de role', async () => {
    await new CreateHunterUseCase(hunters, hash).execute(input);
    const first = await new AuthenticateHunterUseCase(hunters, hash, tokens).execute(input);
    const refresh = new RefreshTokenUseCase(tokens, hunters);
    const results = await Promise.allSettled([
      refresh.execute({ refreshToken: first.refreshToken }),
      refresh.execute({ refreshToken: first.refreshToken }),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const update = new UpdateHunterRoleUseCase(hunters);
    expect((await update.execute({ hunterId: input.id, newRole: 'ADMIN' })).role).toBe('ADMIN');
    await expect(update.execute({ hunterId: 'missing', newRole: 'ADMIN' })).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});
