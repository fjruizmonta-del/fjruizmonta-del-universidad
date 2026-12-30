// Genera vivienda-180m2.html: un solo archivo que se abre con doble clic.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const aqui = (r) => new URL(r, import.meta.url);
const { outputFiles: [js] } = await build({ entryPoints: [aqui('src/main.js').pathname], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'inline' });
writeFileSync(aqui('vivienda-180m2.html'), readFileSync(aqui('src/index.html'), 'utf8').replace('__CODIGO__', () => js.text));
