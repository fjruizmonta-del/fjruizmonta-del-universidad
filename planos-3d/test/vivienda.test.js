import test from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../src/vivienda.js';

const pisa = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.001 && Math.min(a.y + a.d, b.y + b.d) - Math.max(a.y, b.y) > 0.001;
const rect = ([x, y, w, d]) => ({ x, y, w, d });
const suelos = V.estancias.flatMap((r) => r.rects.map((q) => ({ id: r.id, ...rect(q) })));

test('la superficie construida es de 180 m² y la útil es coherente', () => {
  assert.equal(V.construida, 180);
  assert.ok(V.util > 150 && V.util < 165, String(V.util));
});
test('ninguna estancia pisa a otra ni a un muro', () => {
  suelos.forEach((a, i) => suelos.slice(i + 1).forEach((b) => assert.ok(!pisa(a, b), `${a.id} / ${b.id}`)));
  for (const s of suelos) for (const q of V.muros) assert.ok(!pisa(s, V.tramo(q, q.a, q.b)), `${s.id} / muro ${q.eje}${q.c}`);
});
test('los huecos caben en su muro sin solaparse', () => {
  for (const q of V.muros) {
    let fin = q.a;
    for (const h of [...q.huecos].sort((a, b) => a.en - b.en)) { assert.ok(h.en >= fin && h.en + h.w <= q.b, `${q.eje}${q.c}@${h.en}`); fin = h.en + h.w; }
  }
});
test('los muebles no se pisan ni atraviesan muros', () => {
  const ms = V.muebles.filter((o) => o.tipo !== 'alfombra');
  ms.forEach((a, i) => ms.slice(i + 1).forEach((b) => assert.ok(!pisa(a, b), `${a.tipo}@${a.x},${a.y} / ${b.tipo}@${b.x},${b.y}`)));
  for (const a of ms) for (const q of V.muros) assert.ok(!pisa(a, V.tramo(q, q.a, q.b)), `${a.tipo}@${a.x},${a.y} / ${q.eje}${q.c}`);
});
test('las puertas abren sin chocar con muebles', () => {
  for (const q of V.muros) for (const h of q.huecos.filter((k) => k.tipo === 'puerta')) {
    const { bisagra: [bx, by], punta, cierre } = V.hoja(q, h);
    for (let i = 0; i <= 20; i++) for (let k = 1; k <= 10; k++) {
      const t = i / 20 * Math.PI / 2, r = k / 10;
      const x = bx + r * (Math.cos(t) * (cierre[0] - bx) + Math.sin(t) * (punta[0] - bx));
      const y = by + r * (Math.cos(t) * (cierre[1] - by) + Math.sin(t) * (punta[1] - by));
      const o = V.muebles.find((o) => o.h > 0.1 && x > o.x + .001 && x < o.x + o.w - .001 && y > o.y + .001 && y < o.y + o.d - .001);
      assert.ok(!o, `puerta ${q.eje}${q.c}@${h.en} choca con ${o?.tipo}@${o?.x},${o?.y}`);
    }
  }
});
test('desde la entrada se llega andando a todas las estancias', () => {
  const P = 0.05, k = (i, j) => i + ',' + j, ini = [Math.round(7.9 / P), Math.round(0.8 / P)];
  const vistos = new Set([k(...ini)]), cola = [ini];
  while (cola.length) {
    const [i, j] = cola.pop();
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]])
      if (!vistos.has(k(a, b)) && V.libre(a * P, b * P)) { vistos.add(k(a, b)); cola.push([a, b]); }
  }
  assert.ok(vistos.size < 60000);
  for (const r of V.estancias) assert.ok(vistos.has(k(Math.round(r.pie[0] / P), Math.round(r.pie[1] / P))), r.id);
});
