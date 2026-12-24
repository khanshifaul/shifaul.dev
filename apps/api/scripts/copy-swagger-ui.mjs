import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const swaggerRequire = createRequire(require.resolve('@nestjs/swagger'));
const sourceDir = dirname(swaggerRequire.resolve('swagger-ui-dist/package.json'));
const targetDir = resolve(import.meta.dirname, '..', 'swagger-ui');

const files = [
  'swagger-ui.css',
  'swagger-ui-bundle.js',
  'swagger-ui-standalone-preset.js',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'oauth2-redirect.html',
];

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
for (const file of files) {
  cpSync(join(sourceDir, file), join(targetDir, file));
}

console.log(`Copied ${files.length} Swagger UI assets to ${targetDir}`);
