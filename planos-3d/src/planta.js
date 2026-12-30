// Planta acotada en SVG. 100 unidades = 1 metro.
import * as V from './vivienda.js';

const n = (k) => +(k * 100).toFixed(1);
export const metros = (k, d = 2) => k.toFixed(d).replace('.', ',');
const rect = (o, clase, extra = '') => `<rect class="${clase}" x="${n(o.x)}" y="${n(o.y)}" width="${n(o.w)}" height="${n(o.d)}" ${extra}/>`;
const linea = (x1, y1, x2, y2, clase) => `<line class="${clase}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;

function hueco(q, h) {
  const t = V.tramo(q, h.en, h.en + h.w), H = q.eje === 'h';
  const a = h.en, b = h.en + h.w, L = (c) => H ? linea(a, c, b, c, 'fino') : linea(c, a, c, b, 'fino');
  if (h.tipo === 'ventana') return rect(t, 'vidrio') + L(q.c - 0.03) + L(q.c + 0.03);
  if (h.tipo === 'paso') return '';
  const { bisagra: [bx, by], punta: [px, py], cierre: [cx, cy] } = V.hoja(q, h);
  const giro = (px - bx) * (cy - by) - (py - by) * (cx - bx) > 0 ? 1 : 0, r = n(h.w);
  return `<line class="hoja" x1="${n(bx)}" y1="${n(by)}" x2="${n(px)}" y2="${n(py)}"/><path class="fino" d="M${n(px)} ${n(py)}A${r} ${r} 0 0 ${giro} ${n(cx)} ${n(cy)}"/>`;
}

function mueble(o) {
  let s = rect(o, 'mueble', `rx="${o.tipo === 'maceta' ? n(o.w / 2) : 3}"`);
  const { x, y, w, d, espalda: c } = o, H = c === 'n' || c === 's';
  // Franja de grosor g pegada a la espalda del mueble.
  const franja = (g) => ({ x: c === 'e' ? x + w - g : x, y: c === 's' ? y + d - g : y, w: H ? w : g, d: H ? g : d });
  if (o.tipo === 'cama') s += rect(franja(0.5), 'mueble');
  if (o.tipo === 'sofa') s += rect(franja(0.22), 'mueble');
  if (o.tipo === 'silla') s += rect(franja(0.07), 'mueble');
  if (o.tipo === 'wc') s += rect(franja(0.18), 'mueble');
  if (o.tipo === 'armario' || o.tipo === 'nevera') s += linea(x, y, x + w, y + d, 'tenue') + linea(x, y + d, x + w, y, 'tenue');
  if (o.tipo === 'ducha') s += linea(x, y, x + w, y + d, 'tenue');
  if (o.tipo === 'lavabo') s += `<ellipse class="mueble" cx="${n(x + w / 2)}" cy="${n(y + d / 2)}" rx="${n(Math.min(w * .35, .24))}" ry="${n(Math.min(d * .35, .24))}"/>`;
  if (o.tipo === 'lavadora') s += `<circle class="mueble" cx="${n(x + w / 2)}" cy="${n(y + d / 2)}" r="20"/>`;
  return s;
}

function cadena(eje, pos, puntos) {
  let s = '';
  const pt = (a) => eje === 'h' ? [n(a), n(pos)] : [n(pos), n(a)];
  const [x1, y1] = pt(puntos[0]), [x2, y2] = pt(puntos.at(-1));
  s += `<line class="cota" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  puntos.forEach((a, i) => {
    const [x, y] = pt(a);
    s += `<path class="tic" d="M${x - 8} ${y + 8}l16 -16"/>`;
    if (!i) return;
    const [mx, my] = pt((a + puntos[i - 1]) / 2), t = metros(a - puntos[i - 1]);
    s += eje === 'h' ? `<text class="num" x="${mx}" y="${my - 9}">${t}</text>` : `<text class="num" transform="translate(${mx - 9} ${my})rotate(-90)">${t}</text>`;
  });
  return s;
}

export function planta() {
  const suelos = V.estancias.map((r) => `<g class="est" data-id="${r.id}">${r.rects.map(([x, y, w, d]) => rect({ x, y, w, d }, r.suelo)).join('')}</g>`).join('');
  const muros = V.muros.flatMap(V.macizos).map((o) => rect(o, 'muro')).join('');
  const huecos = V.muros.flatMap((q) => q.huecos.map((h) => hueco(q, h))).join('');
  const chico = { aseo: 'Aseo', lavadero: 'Lavadero', suite: 'Baño ppal.', principal: 'Dorm. principal' };
  const rotulos = V.estancias.map((r) => `<text class="rot" x="${n(r.rotulo[0])}" y="${n(r.rotulo[1])}">${chico[r.id] ?? r.nombre}<tspan x="${n(r.rotulo[0])}" dy="24">${metros(V.area(r))} m²</tspan></text>`).join('');
  return `<svg class="planta" viewBox="-190 -190 1880 1610" role="img" aria-label="Planta acotada de la vivienda">
${suelos}<g class="muebles">${V.muebles.map(mueble).join('')}</g>${muros}${huecos}
<g class="cotas">${cadena('h', -1.2, [0, 15])}${cadena('h', -0.6, [0, 4.85, 6.75, 9.05, 11.9, 15])}${cadena('h', 12.75, [0, 7.65, 10.85, 15])}
${cadena('v', -1.2, [0, 12])}${cadena('v', -0.6, [0, 4.15, 12])}${cadena('v', 15.8, [0, 4.15, 5.45, 7.45, 12])}</g>
<g class="rotulos">${rotulos}</g><text class="num" x="790" y="-14">Entrada</text>
<g class="norte" transform="translate(1590 1330)"><circle r="42"/><path d="M0 -42L14 18L0 8L-14 18Z"/><text class="num" y="-52">N</text></g>
<g class="escala" transform="translate(0 1365)">${[0, 1, 2, 3, 4].map((i) => `<rect class="${i % 2 ? 'claro' : 'muro'}" x="${i * 100}" width="100" height="12"/>`).join('')}<text class="num" y="-10">0</text><text class="num" x="500" y="-10">5 m</text></g></svg>`;
}
