// Aula 18–19: cada caso de uso deve superar 80% de cobertura de ramificações.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.resolve(__dirname, '../src/application/use-cases');
const summary = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../coverage/coverage-summary.json'), 'utf8'));
const entries = new Map(Object.entries(summary).filter(([file]) => file !== 'total').map(([file, metrics]) => [path.resolve(file), metrics]));
let failed = false;
for (const name of fs.readdirSync(dir).filter((file) => file.endsWith('.ts'))) {
  const metrics = entries.get(path.join(dir, name));
  const branches = metrics?.branches;
  const pct = branches?.total === 0 ? 100 : branches?.pct;
  if (typeof pct !== 'number' || pct <= 80) {
    console.error(`FAIL ${name}: branches ${pct ?? 'ausente'}% (exigido >80%)`);
    failed = true;
  } else {
    console.log(`PASS ${name}: branches ${pct}%`);
  }
}
if (failed) process.exitCode = 1;
