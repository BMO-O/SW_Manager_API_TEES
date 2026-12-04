import {
  Character,
  CharacterRace,
  CharacterClass,
  CharacterAlliance,
} from '../../src/domain/entities/Character';
import { InMemoryCharacterRepository } from '../../src/infrastructure/database/in-memory/InMemoryCharacterRepository';
import { InMemoryCharacterExternalGateway } from '../../src/infrastructure/gateways/InMemoryCharacterExternalGateway';
import { InMemoryCaptureRepository } from '../mocks/in-memory-capture-repository';
import { CreateCharacterUseCase } from '../../src/application/use-cases/CreateCharacterUseCase';
import { UpdateCharacterUseCase } from '../../src/application/use-cases/UpdateCharacterUseCase';
import { DeleteCharacterUseCase } from '../../src/application/use-cases/DeleteCharacterUseCase';
import { GetCharacterByIdUseCase } from '../../src/application/use-cases/GetCharacterByIdUseCase';
import { GetCharacterStatsUseCase } from '../../src/application/use-cases/GetCharacterStatsUseCase';
import { ListCharactersUseCase } from '../../src/application/use-cases/ListCharactersUseCase';
import { EvolveCharacterClassUseCase } from '../../src/application/use-cases/EvolveCharacterClassUseCase';
import { SearchExternalCharacterUseCase } from '../../src/application/use-cases/SearchExternalCharacterUseCase';
import { CaptureCharacterUseCase } from '../../src/application/use-cases/CaptureCharacterUseCase';
import { ReleaseCharacterUseCase } from '../../src/application/use-cases/ReleaseCharacterUseCase';
import { ListHunterCapturesUseCase } from '../../src/application/use-cases/ListHunterCapturesUseCase';
const fixture = (id = 'local') => ({
  id,
  nome: `Personagem ${id}`,
  raca: CharacterRace.HUMANO,
  classes: [CharacterClass.JEDI],
  aliancas: [CharacterAlliance.REBELDE],
  planetaNatal: 'Tatooine',
});
let characters: InMemoryCharacterRepository,
  captures: InMemoryCaptureRepository,
  gateway: InMemoryCharacterExternalGateway;
beforeEach(() => {
  characters = new InMemoryCharacterRepository();
  captures = new InMemoryCaptureRepository();
  gateway = new InMemoryCharacterExternalGateway();
});
test.each([
  { id: '' },
  { nome: '' },
  { raca: undefined },
  { classes: [] },
  { aliancas: [] },
  { planetaNatal: '' },
])('invariante do personagem %j', (changes) => {
  expect(
    () => new Character({ ...fixture(), ...changes } as ConstructorParameters<typeof Character>[0]),
  ).toThrow();
});
test('CRUD, filtros, estatísticas e evolução de classe', async () => {
  const create = new CreateCharacterUseCase(characters);
  const get = new GetCharacterByIdUseCase(characters);
  const update = new UpdateCharacterUseCase(characters);
  const evolve = new EvolveCharacterClassUseCase(characters);
  const remove = new DeleteCharacterUseCase(characters);
  await create.execute(fixture());
  await create.execute({ ...fixture('second'), raca: CharacterRace.WOOKIEE });
  await expect(create.execute(fixture())).rejects.toMatchObject({ statusCode: 409 });
  expect((await get.execute('local')).nome).toBe('Personagem local');
  await expect(get.execute('missing')).rejects.toMatchObject({ statusCode: 404 });
  const edited = await update.execute('local', {
    nome: 'Editado',
    raca: CharacterRace.HUMANO,
    classes: [CharacterClass.JEDI],
    aliancas: [CharacterAlliance.REBELDE],
    planetaNatal: 'Alderaan',
  });
  expect(edited.toJSON().planetaNatal).toBe('Alderaan');
  await expect(update.execute('missing', {})).rejects.toMatchObject({ statusCode: 404 });
  const list = new ListCharactersUseCase(characters);
  expect(
    (
      await list.execute({
        nome: 'Edit',
        classe: 'JEDI',
        raca: 'HUMANO',
        alianca: 'REBELDE',
        page: 1,
        limit: 1,
      })
    ).meta.total,
  ).toBe(1);
  expect((await list.execute({ classe: 'SITH' })).data).toHaveLength(0);
  expect((await list.execute({ raca: 'DROIDE' })).data).toHaveLength(0);
  expect((await list.execute({ alianca: 'IMPERIO' })).data).toHaveLength(0);
  expect((await list.execute({ nome: 'Nada' })).data).toHaveLength(0);
  expect((await list.execute({})).meta.total).toBe(2);
  const stats = await new GetCharacterStatsUseCase(characters).execute();
  expect(stats.classesCount.JEDI).toBe(2);
  await expect(
    evolve.execute({
      id: 'missing',
      fromClass: CharacterClass.JEDI,
      toClass: CharacterClass.MESTRE_JEDI,
    }),
  ).rejects.toMatchObject({ statusCode: 404 });
  await expect(
    evolve.execute({
      id: 'local',
      fromClass: CharacterClass.SITH,
      toClass: CharacterClass.LORDE_SITH,
    }),
  ).rejects.toThrow();
  await expect(
    evolve.execute({ id: 'local', fromClass: CharacterClass.JEDI, toClass: CharacterClass.SITH }),
  ).rejects.toThrow();
  expect(
    (
      await evolve.execute({
        id: 'local',
        fromClass: CharacterClass.JEDI,
        toClass: CharacterClass.MESTRE_JEDI,
      })
    ).classes,
  ).toContain(CharacterClass.MESTRE_JEDI);
  edited.assignHunter('hunter');
  expect(edited.cacadorId).toBe('hunter');
  edited.releaseTarget();
  expect(edited.cacadorId).toBeNull();
  expect(() => edited.assignHunter('')).toThrow();
  await remove.execute('local');
  await expect(remove.execute('local')).rejects.toMatchObject({ statusCode: 404 });
});
test('captura exclusiva, limite de seis, entrega e listagem', async () => {
  const useCase = new CaptureCharacterUseCase(captures, characters, gateway);
  const release = new ReleaseCharacterUseCase(captures);
  await expect(useCase.execute({ hunterId: 'a' })).rejects.toMatchObject({ statusCode: 400 });
  await expect(useCase.execute({ hunterId: 'a', characterId: 'missing' })).rejects.toMatchObject({
    statusCode: 404,
  });
  for (let i = 0; i < 7; i++) await characters.create(new Character(fixture(String(i))));
  const first = await useCase.execute({ hunterId: 'a', characterId: '0' });
  await expect(useCase.execute({ hunterId: 'b', characterId: '0' })).rejects.toMatchObject({
    statusCode: 409,
  });
  for (let i = 1; i < 6; i++) await useCase.execute({ hunterId: 'a', characterId: String(i) });
  await expect(useCase.execute({ hunterId: 'a', characterId: '6' })).rejects.toMatchObject({
    statusCode: 409,
  });
  expect(await new ListHunterCapturesUseCase(captures, characters).execute('a')).toHaveLength(6);
  await expect(
    release.execute({ captureId: first.id, currentHunterId: 'b', currentHunterRole: 'USER' }),
  ).rejects.toMatchObject({ statusCode: 403 });
  await release.execute({
    captureId: first.id,
    currentHunterId: 'admin',
    currentHunterRole: 'ADMIN',
  });
  await expect(
    release.execute({ captureId: first.id, currentHunterId: 'a', currentHunterRole: 'USER' }),
  ).rejects.toMatchObject({ statusCode: 404 });
  const recapture = await useCase.execute({ hunterId: 'b', characterId: '0' });
  await release.execute({
    captureId: recapture.id,
    currentHunterId: 'b',
    currentHunterRole: 'USER',
  });
  await useCase.execute({ hunterId: 'a', characterId: '6' });
});
test('consulta externa e importação sem inventar classes', async () => {
  const search = new SearchExternalCharacterUseCase(gateway);
  const capture = new CaptureCharacterUseCase(captures, characters, gateway);
  expect((await search.execute('Luke')).name).toBe('Luke Skywalker');
  expect((await search.executeById('1')).name).toBe('Luke Skywalker');
  await expect(search.executeById('999')).rejects.toMatchObject({ statusCode: 404 });
  await expect(search.execute('Missing')).rejects.toMatchObject({ statusCode: 404 });
  await expect(capture.execute({ hunterId: 'a', nome: 'Missing' })).rejects.toMatchObject({
    statusCode: 404,
  });
  await expect(capture.execute({ hunterId: 'a', nome: 'Luke' })).rejects.toMatchObject({
    statusCode: 400,
  });
  const first = await capture.execute({ hunterId: 'a', nome: 'Luke Skywalker' });
  expect(first.characterId).toBe('swapi-1');
  const character = await characters.findById(first.characterId);
  expect(character?.classes).toEqual([CharacterClass.DESCONHECIDO]);
  expect(character?.externalData?.heightCm).toBe(172);
  await expect(capture.execute({ hunterId: 'b', nome: 'luke skywalker' })).rejects.toMatchObject({
    statusCode: 409,
  });
  await expect(
    new CaptureCharacterUseCase(captures, characters).execute({ hunterId: 'a', nome: 'Missing' }),
  ).rejects.toMatchObject({ statusCode: 404 });
});

test('importação recupera personagem persistido por outra requisição', async () => {
  const originalCreate = characters.create.bind(characters);
  jest.spyOn(characters, 'create').mockImplementationOnce(async (character) => {
    await originalCreate(character);
    throw new Error('Conflito de importação simultânea');
  });
  const capture = new CaptureCharacterUseCase(captures, characters, gateway);
  const result = await capture.execute({ hunterId: 'a', nome: 'Luke Skywalker' });
  expect(result.characterId).toBe('swapi-1');
  expect(await characters.findAll()).toHaveLength(1);
});
test('importação recupera personagem com mesmo nome e outro ID', async () => {
  const originalCreate = characters.create.bind(characters);
  jest.spyOn(characters, 'create').mockImplementationOnce(async () => {
    await originalCreate(new Character({ ...fixture('manual-luke'), nome: 'Luke Skywalker' }));
    throw new Error('Conflito de nome');
  });
  const capture = new CaptureCharacterUseCase(captures, characters, gateway);
  const result = await capture.execute({ hunterId: 'a', nome: 'Luke Skywalker' });
  expect(result.characterId).toBe('manual-luke');
  expect(await characters.findAll()).toHaveLength(1);
});
test('importação propaga falha de persistência quando personagem não existe', async () => {
  const failure = new Error('Banco indisponível');
  jest.spyOn(characters, 'create').mockRejectedValueOnce(failure);
  const capture = new CaptureCharacterUseCase(captures, characters, gateway);
  await expect(capture.execute({ hunterId: 'a', nome: 'Luke Skywalker' })).rejects.toBe(failure);
  expect(await captures.listByHunter('a')).toHaveLength(0);
});
