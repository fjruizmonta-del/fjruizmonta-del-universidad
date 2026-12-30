import * as V from './vivienda.js';
import { planta, metros } from './planta.js';
import { crearEscena } from './escena.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
$('#plano').innerHTML = planta();
const mayor = Math.max(...V.estancias.map(V.area));
$('#lista').innerHTML = V.estancias.map((r) => `<li><button data-id="${r.id}" aria-pressed="false"><span>${r.nombre}</span><b>${metros(V.area(r))} m²</b><i style="width:${V.area(r) / mayor * 100}%"></i></button></li>`).join('');
$('#util').textContent = `${metros(V.util, 1)} m²`;

let E = null, sel = null;
const textos = {
  maqueta: 'Arrastra para girar. Toca una estancia para ver su superficie.',
  exterior: 'Arrastra para girar y usa la rueda o dos dedos para acercarte.',
  paseo: 'Arrastra para mirar. Anda con las flechas o elige una estancia de la lista.',
};
function ayuda() {
  const v = E?.est.vista, r = V.estancias.find((q) => q.id === sel);
  $('#ayuda').textContent = r && v !== 'paseo' && v !== 'exterior' ? `${r.nombre}: ${metros(V.area(r))} m²` : textos[v] ?? textos.maqueta;
}
function elegir(id) {
  sel = id === sel && E?.est.vista !== 'paseo' ? null : id;
  $$('#lista button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === sel));
  $$('.est').forEach((g) => g.classList.toggle('sel', g.dataset.id === sel));
  E?.elegir(sel); ayuda();
}
$('#lista').onclick = (ev) => { const b = ev.target.closest('button'); if (b) elegir(b.dataset.id); };
$('#plano').onclick = (ev) => { const g = ev.target.closest('.est'); if (g) elegir(g.dataset.id); };

try { E = crearEscena($('#lienzo'), { alElegir: elegir }); }
catch (err) { console.error(err); $('#aviso').hidden = false; $('#mandos').hidden = true; }

if (E) {
  const vista = (n) => {
    E.vista(n); E.elegir(sel);
    $$('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vista === n));
    $('#andar').hidden = n !== 'paseo';
    ayuda();
  };
  $$('[data-vista]').forEach((b) => { b.onclick = () => vista(b.dataset.vista); });
  $('#muebles').onchange = (ev) => { E.muebles(ev.target.checked); $('.planta').classList.toggle('vacia', !ev.target.checked); };
  $('#rotulos').onchange = (ev) => E.rotulos(ev.target.checked);
  $('#hora').oninput = (ev) => { E.hora(+ev.target.value); $('#reloj').textContent = `${ev.target.value}:00`; };
  const mapa = { ArrowUp: 'ade', w: 'ade', ArrowDown: 'atr', s: 'atr', ArrowLeft: 'izq', a: 'izq', ArrowRight: 'der', d: 'der' };
  const tecla = (ev, on) => {
    const k = mapa[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key];
    if (!k || E.est.vista !== 'paseo' || ev.ctrlKey || ev.metaKey || ev.target.type === 'range') return;
    ev.preventDefault(); E.tecla(k, on);
  };
  addEventListener('keydown', (ev) => tecla(ev, true)); addEventListener('keyup', (ev) => tecla(ev, false));
  addEventListener('blur', E.soltar);
  $$('#andar button').forEach((b) => {
    b.onpointerdown = (ev) => { ev.preventDefault(); b.setPointerCapture(ev.pointerId); E.tecla(b.dataset.k, true); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => E.tecla(b.dataset.k, false);
  });
  vista('maqueta');
  document.fonts?.load('600 44px Barlow').then(E.fuentes, () => {});
  window.plano3d = E;
}
