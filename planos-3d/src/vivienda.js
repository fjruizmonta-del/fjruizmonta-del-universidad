// Datos de la vivienda. Unidades: metros. x crece hacia el este, y hacia el sur.
// Para cambiar la casa se edita este archivo; planta, 3D y superficies salen de aquí.

export const ANCHO = 15, FONDO = 12, ALTO = 2.7;

const p = (en, w, bisagra = 'a', lado = 1, extra) => ({ tipo: 'puerta', en, w, alto: 2.1, bajo: 0, bisagra, lado, ...extra });
const v = (en, w, bajo = 0.9, alto = 2.2) => ({ tipo: 'ventana', en, w, bajo, alto });
const paso = (en, w) => ({ tipo: 'paso', en, w, bajo: 0, alto: 2.3 });

// Muro: eje 'h' (horizontal, c = y del eje) o 'v' (vertical, c = x del eje), de a hasta b.
const m = (eje, c, a, b, huecos = [], g = 0.1) => ({ eje, c, a, b, g, huecos });

export const muros = [
  m('h', 0.15, 0, 15, [v(1.4, 1.4, 1.1), v(5.4, 0.7, 1.3), p(7.4, 1, 'a', 1, { entrada: true }), v(9.8, 1.4), v(12.6, 1.4)], 0.3),
  m('h', 11.85, 0, 15, [v(1.2, 2.6, 0), v(4.6, 2.2, 0), v(8.4, 1.8, 0), v(11.6, 2.4, 0)], 0.3),
  m('v', 0.15, 0.3, 11.7, [v(1.4, 1.4, 1.1), v(5.4, 1.8), v(8.6, 1.8)], 0.3),
  m('v', 14.85, 0.3, 11.7, [v(4.4, 0.8), v(6, 0.8, 1.5)], 0.3),
  m('h', 4.15, 0.3, 6.8, [paso(1.6, 2.4)]),
  m('h', 4.15, 9, 14.7, [p(9.3, 0.8, 'a', -1), p(13.7, 0.8, 'b', -1)]),
  m('v', 4.85, 0.3, 4.1, [p(1.1, 0.8, 'a', 1)]),
  m('h', 2.25, 4.9, 6.7),
  m('v', 6.75, 0.3, 5.5, [p(3.2, 0.75, 'a', -1), paso(4.3, 1)]),
  m('v', 9.05, 0.3, 4.1),
  m('v', 11.9, 0.3, 4.1),
  m('h', 5.45, 6.7, 14.7, [p(8.85, 0.75, 'b', 1), p(9.9, 0.8, 'b', 1), p(11, 0.8, 'a', 1)]),
  m('v', 7.65, 5.5, 11.7),
  m('h', 7.45, 7.6, 9.8),
  m('v', 9.75, 5.5, 7.5),
  m('v', 10.85, 5.5, 11.7),
  m('v', 12.05, 5.5, 7.5, [p(6.55, 0.75, 'b', 1)]),
  m('h', 7.45, 12, 14.7),
];

// rects: [x, y, ancho, fondo]. rotulo: centro del texto. pie: dónde te coloca el paseo. mira: hacia dónde.
const e = (id, nombre, suelo, rects, rotulo, pie, mira) => ({ id, nombre, suelo, rects, rotulo, pie, mira });
export const estancias = [
  e('salon', 'Salón comedor', 'madera', [[0.3, 4.2, 6.4, 7.5], [6.7, 5.5, 0.9, 6.2]], [1.75, 8.6], [6.2, 5.9], [2.5, 10]),
  e('cocina', 'Cocina', 'gres', [[0.3, 0.3, 4.5, 3.8]], [2.9, 1.5], [4.3, 3.6], [1.5, 1]),
  e('lavadero', 'Lavadero', 'gres', [[4.9, 0.3, 1.8, 1.9]], [5.97, 1.8], [5.6, 1.7], [6.4, 0.8]),
  e('aseo', 'Aseo', 'gres', [[4.9, 2.3, 1.8, 1.8]], [6.02, 2.65], [6.2, 3.2], [5, 3]),
  e('recibidor', 'Recibidor', 'madera', [[6.8, 0.3, 2.2, 5.1]], [7.65, 2.4], [7.9, 1.3], [7.6, 5]),
  e('pasillo', 'Pasillo', 'madera', [[9, 4.2, 5.7, 1.2]], [11.85, 4.8], [9.5, 4.8], [14, 4.8]),
  e('dorm3', 'Dormitorio 3', 'madera', [[9.1, 0.3, 2.75, 3.8]], [10.45, 2.85], [10.1, 2.9], [10.8, 0.5]),
  e('dorm4', 'Dormitorio 4', 'madera', [[11.95, 0.3, 2.75, 3.8]], [13.35, 2.85], [13.7, 2.9], [12.9, 0.5]),
  e('bano', 'Baño', 'gres', [[7.7, 5.5, 2, 1.9]], [8.95, 6.35], [8.9, 6.3], [8, 6.2]),
  e('dorm2', 'Dormitorio 2', 'madera', [[7.7, 7.5, 3.1, 4.2], [9.8, 5.5, 1, 2]], [9.25, 10.8], [10.2, 8.3], [8.2, 10.5]),
  e('principal', 'Dormitorio principal', 'madera', [[10.9, 7.5, 3.8, 4.2], [10.9, 5.5, 1.1, 2]], [12.8, 11.2], [11.6, 8.3], [13.8, 10.3]),
  e('suite', 'Baño principal', 'gres', [[12.1, 5.5, 2.6, 1.9]], [13.15, 6.5], [12.8, 6.3], [14.4, 6.2]),
];

// Mueble: tipo, x, y, ancho, fondo, alto y lado al que da la espalda (n, s, e, o).
const f = (tipo, x, y, w, d, h, espalda = 'n') => ({ tipo, x, y, w, d, h, espalda });
export const muebles = [
  f('encimera', 0.3, 0.3, 3.9, 0.6, 0.9), f('encimera', 0.3, 0.9, 0.6, 2.4, 0.9, 'o'),
  f('nevera', 0.3, 3.35, 0.65, 0.7, 2, 'o'), f('isla', 1.9, 2.1, 1.9, 0.9, 0.9),
  f('lavadora', 6.1, 0.3, 0.6, 0.6, 0.85, 'e'), f('lavadora', 6.1, 0.92, 0.6, 0.6, 0.85, 'e'),
  f('wc', 4.9, 2.45, 0.65, 0.4, 0.42, 'o'), f('lavabo', 4.9, 3.3, 0.45, 0.65, 0.85, 'o'),
  f('armario', 8.45, 1.4, 0.55, 2, 2.3, 'e'),
  f('mesa', 1.7, 5.7, 2, 1, 0.75),
  f('silla', 1.95, 5.22, 0.45, 0.45, 0.45, 'n'), f('silla', 2.95, 5.22, 0.45, 0.45, 0.45, 'n'),
  f('silla', 1.95, 6.73, 0.45, 0.45, 0.45, 's'), f('silla', 2.95, 6.73, 0.45, 0.45, 0.45, 's'),
  f('alfombra', 3.9, 7.3, 2.8, 2.7, 0.02), f('sofa', 3.2, 7.4, 0.95, 2.4, 0.42, 'o'),
  f('mesa', 4.9, 8.1, 0.7, 1.1, 0.38), f('sofa', 4.9, 10.2, 0.9, 0.85, 0.42, 's'),
  f('tele', 7.2, 7.6, 0.4, 2, 0.45, 'e'), f('maceta', 0.5, 11, 0.45, 0.45, 1.3), f('maceta', 7.05, 11, 0.4, 0.4, 1.1),
  f('cama', 10.8, 0.35, 1, 2, 0.5, 'n'), f('mesa', 9.1, 0.6, 0.6, 1.3, 0.75, 'o'), f('armario', 10.4, 3.5, 1.45, 0.6, 2.3, 's'),
  f('cama', 12, 0.35, 1, 2, 0.5, 'n'), f('mesa', 14.1, 0.6, 0.6, 1.3, 0.75, 'e'), f('armario', 11.95, 3.5, 1.45, 0.6, 2.3, 's'),
  f('ducha', 7.7, 5.5, 0.8, 1.9, 0.06, 'o'), f('wc', 8.65, 6.75, 0.4, 0.65, 0.42, 's'), f('lavabo', 9.25, 6.6, 0.45, 0.75, 0.85, 'e'),
  f('armario', 7.7, 7.5, 1.95, 0.6, 2.3, 'n'), f('cama', 7.7, 8.65, 2, 1.35, 0.5, 'o'), f('mesa', 10.2, 9.6, 0.6, 1.3, 0.75, 'e'),
  f('armario', 12.2, 7.5, 2.5, 0.6, 2.3, 'n'), f('cama', 12.7, 8.85, 2, 1.6, 0.5, 'e'),
  f('mesilla', 14.3, 8.35, 0.4, 0.42, 0.5, 'e'), f('mesilla', 14.3, 10.53, 0.4, 0.42, 0.5, 'e'),
  f('ducha', 13.9, 5.5, 0.8, 1.9, 0.06, 'e'), f('wc', 13.2, 5.5, 0.4, 0.65, 0.42, 'n'), f('lavabo', 12.95, 6.95, 0.9, 0.45, 0.85, 's'),
];

export const area = (r) => r.rects.reduce((s, [, , w, d]) => s + w * d, 0);
export const construida = ANCHO * FONDO;
export const util = estancias.reduce((s, r) => s + area(r), 0);

// Rectángulo en planta de un tramo [desde, hasta] de un muro.
export const tramo = (q, a, b) => q.eje === 'h'
  ? { x: a, y: q.c - q.g / 2, w: b - a, d: q.g }
  : { x: q.c - q.g / 2, y: a, w: q.g, d: b - a };

// Trozos macizos del muro a toda altura (los huecos quedan fuera).
export function macizos(q) {
  const out = [];
  let a = q.a;
  for (const h of [...q.huecos].sort((i, j) => i.en - j.en)) {
    if (h.en > a) out.push(tramo(q, a, h.en));
    a = h.en + h.w;
  }
  if (a < q.b) out.push(tramo(q, a, q.b));
  return out;
}

// Hoja de una puerta abierta 90°: bisagra (x, y), punta de la hoja y punto de cierre.
export function hoja(q, h) {
  const b = h.bisagra === 'a' ? h.en : h.en + h.w, otro = h.bisagra === 'a' ? h.en + h.w : h.en;
  const cara = q.c + h.lado * q.g / 2, punta = cara + h.lado * h.w;
  const pt = (largo, trans) => q.eje === 'h' ? [largo, trans] : [trans, largo];
  return { bisagra: pt(b, cara), punta: pt(b, punta), cierre: pt(otro, cara) };
}

const obstaculos = [...muros.flatMap(macizos),
  ...muros.flatMap((q) => q.huecos.filter((h) => h.tipo === 'ventana' || h.entrada).map((h) => tramo(q, h.en, h.en + h.w))),
  ...muebles.filter((o) => o.h > 0.1)];

// ¿Cabe una persona (radio r) en este punto?
export const libre = (x, y, r = 0.2) => !obstaculos.some((o) =>
  Math.hypot(x - Math.max(o.x, Math.min(x, o.x + o.w)), y - Math.max(o.y, Math.min(y, o.y + o.d))) < r);
