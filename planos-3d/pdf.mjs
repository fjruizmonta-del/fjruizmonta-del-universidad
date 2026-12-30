// Genera plano-planta-1-50.pdf (A3 apaisado, escala 1:50). Necesita Playwright.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { planta } from './src/planta.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const css = readFileSync(new URL('src/index.html', import.meta.url), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
// 100 unidades = 1 m = 20 mm a escala 1:50. El dibujo se recorta a la altura del A3.
const nav = await chromium.launch(), pag = await nav.newPage();
await pag.setContent(`<html data-theme="light"><style>${css}
body{width:420mm;height:290mm;position:relative;overflow:hidden}
.planta{position:absolute;left:-2mm;top:-4mm;width:376mm;height:322mm;min-width:0}
.norte,.escala{display:none}.cajetin{position:absolute;right:8mm;bottom:8mm;width:50mm;border:.4mm solid #10214d;padding:4mm;background:#fff;font-size:12px}.cajetin b{font-size:17px;display:block}</style>
${planta()}<div class="cajetin"><b>Vivienda de 180 m²</b>Planta acotada<br>Escala 1:50 en A3<br>Norte: arriba<br>Cotas en metros<br>Anteproyecto orientativo</div></html>`);
await pag.pdf({ path: new URL('plano-planta-1-50.pdf', import.meta.url).pathname, preferCSSPageSize: true, printBackground: true, pageRanges: '1' });
await nav.close();
