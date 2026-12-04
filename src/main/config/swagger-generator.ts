// The deterministic OpenAPI generator is shared by development and production builds.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, [path.resolve(process.cwd(), 'scripts/generate-swagger.cjs')], {
  stdio: 'inherit',
});
