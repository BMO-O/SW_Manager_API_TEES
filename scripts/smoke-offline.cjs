// Requires a locally installed TypeScript compiler (or NODE_PATH pointing to a global one).
// This is NOT a replacement for the Jest, Prisma or HTTP tests.
const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
let checked = 0;
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) walk(file);
    else if (file.endsWith('.ts')) {
      const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
      assert.equal(source.parseDiagnostics.length, 0, file); checked++;
    }
  }
}
for (const dir of ['src','tests']) walk(path.join(root, dir));
for (const name of ['prisma.config.ts']) {
  const file=path.join(root,name); const source=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);assert.equal(source.parseDiagnostics.length,0,file);checked++;
}
console.log(`PASS: ${checked} TypeScript files parsed (syntax only).`);
require.extensions['.ts'] = (module, file) => {
  module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop:true } }).outputText, file);
};
const { CaptureCharacterUseCase } = require('../src/application/use-cases/CaptureCharacterUseCase.ts');
const { ReleaseCharacterUseCase } = require('../src/application/use-cases/ReleaseCharacterUseCase.ts');
const { ListHunterCapturesUseCase } = require('../src/application/use-cases/ListHunterCapturesUseCase.ts');
const { ListCharactersUseCase } = require('../src/application/use-cases/ListCharactersUseCase.ts');
const { CreateHunterUseCase } = require('../src/application/use-cases/CreateHunterUseCase.ts');
const { GetCurrentHunterUseCase } = require('../src/application/use-cases/GetCurrentHunterUseCase.ts');
const { InMemoryCharacterRepository } = require('../src/infrastructure/database/in-memory/InMemoryCharacterRepository.ts');
const { InMemoryCharacterExternalGateway } = require('../src/infrastructure/gateways/InMemoryCharacterExternalGateway.ts');
const { InMemoryCaptureRepository } = require('../tests/mocks/in-memory-capture-repository.ts');
const { InMemoryHunterRepository } = require('../tests/mocks/in-memory-hunter-repository.ts');
const { FakeHashProvider } = require('../tests/mocks/fake-hash-provider.ts');
const { Character, CharacterClass, CharacterRace, CharacterAlliance } = require('../src/domain/entities/Character.ts');
(async () => {
  const hunters = new InMemoryHunterRepository();
  const create = new CreateHunterUseCase(hunters, new FakeHashProvider());
  const hunter = await create.execute({ nome:'Han Solo', idade:35, email:'HAN@example.com', senha:'password123', role:'ADMIN' });
  assert.equal(hunter.role,'USER'); assert.equal(hunter.email,'han@example.com'); assert.ok(hunter.id); assert.ok(hunter.createdAt instanceof Date);
  assert.equal(hunter.senhaHash,'hashed_password123');
  assert.equal(Object.hasOwn(await new GetCurrentHunterUseCase(hunters).execute(hunter.id),'senhaHash'),false);
  await assert.rejects(create.execute({ nome:'Other', idade:30, email:'han@example.com', senha:'password123' }),e=>e.statusCode===409);
  console.log('PASS: hunter registration, safe DTO and duplicate email.');
  const catalog = new InMemoryCharacterRepository(), captures = new InMemoryCaptureRepository();
  const uc = new CaptureCharacterUseCase(captures, catalog, new InMemoryCharacterExternalGateway());
  const release = new ReleaseCharacterUseCase(captures);
  const first = await uc.execute({hunterId:hunter.id,nome:'Luke Skywalker'});
  assert.equal(first.characterId,'swapi-1'); const imported=await catalog.findById('swapi-1'); assert.equal(imported.externalData.heightCm,172);assert.deepEqual(imported.classes,['DESCONHECIDO']);
  await assert.rejects(uc.execute({hunterId:'other',nome:'Luke Skywalker'}),e=>e.statusCode===409);
  for(let i=0;i<6;i++) await catalog.create(new Character({id:`local${i}`,nome:`Local ${i}`,raca:CharacterRace.HUMANO,classes:[CharacterClass.JEDI],aliancas:[CharacterAlliance.REBELDE],planetaNatal:'Tatooine'}));
  for(let i=0;i<5;i++) await uc.execute({hunterId:hunter.id,characterId:`local${i}`});
  await assert.rejects(uc.execute({hunterId:hunter.id,characterId:'local5'}),e=>e.statusCode===409);
  assert.equal((await new ListHunterCapturesUseCase(captures,catalog).execute(hunter.id)).length,6);
  await assert.rejects(release.execute({captureId:first.id,currentHunterId:'other',currentHunterRole:'USER'}),e=>e.statusCode===403);
  await release.execute({captureId:first.id,currentHunterId:'admin',currentHunterRole:'ADMIN'});
  await uc.execute({hunterId:'other',characterId:'swapi-1'});
  await uc.execute({hunterId:hunter.id,characterId:'local5'});
  assert.equal((await new ListCharactersUseCase(catalog).execute({page:2,limit:2})).data.length,2);
  console.log('PASS: external import, exclusivity, six-target limit, admin release, recapture and pagination.');
  const doc = require('../src/main/config/swagger-output.json');
  let operations=0; const refs=[]; function visit(value){if(!value||typeof value!=='object')return;for(const [k,v] of Object.entries(value)){if(k==='$ref')refs.push(v);else visit(v);}}
  visit(doc); for(const ref of refs) {const pieces=ref.slice(2).split('/');let value=doc; for(const piece of pieces)value=value?.[piece];assert.ok(value,ref);}
  for(const operationsForPath of Object.values(doc.paths))operations+=Object.keys(operationsForPath).length;
  assert.ok(doc.paths['/api/v1/auth/login'].post);assert.ok(doc.paths['/api/v1/me/personagens'].get);assert.ok(doc.paths['/health'].get);
  console.log(`PASS: OpenAPI document, ${Object.keys(doc.paths).length} paths, ${operations} operations, ${refs.length} resolved references.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
