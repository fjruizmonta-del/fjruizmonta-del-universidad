// Modelo 3D de la vivienda con three.js. El eje y de la planta es el eje z de la escena.
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as V from './vivienda.js';

const CX = V.ANCHO / 2, CZ = V.FONDO / 2, OJOS = 1.6, CORTE = 1.35;

function textura(tipo) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  if (tipo === 'madera') {
    for (let f = 0; f < 8; f++) for (let k = -1; k < 2; k++) {
      const x = k * 340 + (f * 137) % 340, l = 66 + ((f * 5 + k * 3 + 9) % 6) * 2;
      g.fillStyle = `hsl(31 42% ${l - 6}%)`; g.fillRect(x, f * 64, 338, 63);
    }
  } else {
    g.fillStyle = '#b9bfc2'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#dfe3e4';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.repeat.set(1 / 2.4, 1 / 2.4);
  return t;
}

export function crearEscena(lienzo, { alElegir }) {
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(40, 1, 0.05, 200);
  const orbita = new OrbitControls(camara, lienzo);
  Object.assign(orbita, { enableDamping: false, maxPolarAngle: 1.5, minDistance: 4, maxDistance: 45 });

  const mat = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const M = {
    muro: mat('#f6f4ee'), corte: mat('#23324f'), fachada: mat('#f6f4ee'), madera: mat('#fff', { map: textura('madera') }), gres: mat('#fff', { map: textura('gres') }),
    vidrio: new T.MeshStandardMaterial({ color: '#a9d8ee', transparent: true, opacity: 0.28, roughness: 0.1, depthWrite: false }),
    marco: mat('#2b3038'), puerta: mat('#c99f6c'), roble: mat('#b98a57'), blanco: mat('#fbfbf9'), tela: mat('#e8b61c'), gris: mat('#8d969c'),
    oscuro: mat('#30353b'), azul: mat('#2f62c9'), hoja: mat('#3f8a4c'), barro: mat('#c4643c'), terraza: mat('#d9d2c4'), suelo: mat('#7f9f6a'), tejado: mat('#d5d2c9'), alfombra: mat('#e9e4d8'),
    luz: new T.MeshStandardMaterial({ color: '#ffd84a', transparent: true, opacity: 0.55, depthWrite: false }),
  };
  const caja = (padre, m, x, y, z, w, h, d, sombra = true) => {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    o.position.set(x + w / 2, y + h / 2, z + d / 2); o.castShadow = sombra; o.receiveShadow = true;
    padre.add(o); return o;
  };

  const cielo = new T.HemisphereLight('#ffffff', '#b9b2a2', 1.7);
  const sol = new T.DirectionalLight('#fff1d6', 3);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
  sol.target.position.set(CX, 0, CZ);
  escena.add(cielo, sol, sol.target);

  // Terreno, terraza sur y acceso norte.
  const prado = new T.Mesh(new T.CircleGeometry(150, 64).rotateX(-Math.PI / 2), M.suelo);
  prado.position.set(CX, -0.18, CZ); prado.receiveShadow = true; escena.add(prado);
  escena.fog = new T.Fog('#fff', 45, 150);
  caja(escena, M.fachada, 0, -0.18, 0, V.ANCHO, 0.17, V.FONDO);
  caja(escena, M.terraza, 0, -0.18, V.FONDO, V.ANCHO, 0.14, 3);
  caja(escena, M.terraza, 7.1, -0.18, -3, 1.6, 0.14, 3);

  const suelos = [];
  for (const r of V.estancias) for (const [x, y, w, d] of r.rects) {
    const g = new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x + w / 2, 0, y + d / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) g.attributes.uv.setXY(i, pos.getX(i), pos.getZ(i));
    const o = new T.Mesh(g, M[r.suelo]);
    o.receiveShadow = true; o.userData.id = r.id; suelos.push(o); escena.add(o);
  }

  function construirMuros(alto, corte) {
    const G = new T.Group();
    const bloque = (t, y0, y1) => {
      const tope = Math.min(y1, alto);
      if (tope <= y0) return;
      caja(G, M.muro, t.x, y0, t.y, t.w, tope - y0, t.d);
      if (corte && y1 > alto) caja(G, M.corte, t.x, alto, t.y, t.w, 0.012, t.d, false);
    };
    for (const q of V.muros) {
      V.macizos(q).forEach((t) => bloque(t, 0, V.ALTO));
      for (const h of q.huecos) {
        const t = V.tramo(q, h.en, h.en + h.w), tope = Math.min(h.alto, alto), H = q.eje === 'h';
        if (h.bajo) bloque(t, 0, h.bajo);
        bloque(t, h.alto, V.ALTO);
        if (h.tipo === 'ventana' && tope > h.bajo) {
          const barra = (a, y, l, al) => H ? caja(G, M.marco, a, y, q.c - 0.04, l, al, 0.08) : caja(G, M.marco, q.c - 0.04, y, a, 0.08, al, l);
          const alt = tope - h.bajo, n = Math.max(1, Math.round(h.w / 1));
          barra(h.en, h.bajo, h.w, 0.05);
          if (tope === h.alto) barra(h.en, tope - 0.05, h.w, 0.05);
          for (let i = 0; i <= n; i++) barra(h.en + i * (h.w - 0.05) / n, h.bajo, 0.05, alt);
          if (H) caja(G, M.vidrio, h.en, h.bajo, q.c - 0.01, h.w, alt, 0.02, false);
          else caja(G, M.vidrio, q.c - 0.01, h.bajo, h.en, 0.02, alt, h.w, false);
        }
        if (h.tipo === 'puerta') {
          const { bisagra: [bx, by], punta: [px, py], cierre: [cx, cy] } = V.hoja(q, h), g = 0.04;
          const [fx, fy] = h.entrada ? [cx, cy] : [px, py]; // la de entrada, cerrada
          const w = Math.max(Math.abs(fx - bx), g), d = Math.max(Math.abs(fy - by), g);
          caja(G, h.entrada ? M.marco : M.puerta, Math.min(bx, fx) - (w === g ? g / 2 : 0), 0.01, Math.min(by, fy) - (d === g ? g : 0), w, tope - 0.02, d);
        }
      }
    }
    escena.add(G); return G;
  }
  const maqueta = construirMuros(CORTE, true), completa = construirMuros(V.ALTO, false);

  const cubierta = new T.Group();
  caja(cubierta, M.blanco, 0, V.ALTO, 0, V.ANCHO, 0.3, V.FONDO);
  caja(cubierta, M.fachada, -0.4, V.ALTO + 0.3, -0.4, V.ANCHO + 0.8, 0.18, V.FONDO + 2);
  caja(cubierta, M.tejado, -0.25, V.ALTO + 0.48, -0.25, V.ANCHO + 0.5, 0.03, V.FONDO + 1.7);
  escena.add(cubierta);

  const muebles = new T.Group(); escena.add(muebles);
  const altos = []; // armarios y nevera: en la maqueta se cortan como los muros
  for (const o of V.muebles) {
    const { x, y, w, d, h, espalda: c } = o, H = c === 'n' || c === 's';
    const B = (m, y0, al, r = o) => caja(muebles, m, r.x, y0, r.y, r.w, al, r.d);
    const franja = (g, sep = 0, lat = 0) => H
      ? { x: x + lat, y: c === 'n' ? y + sep : y + d - g - sep, w: w - 2 * lat, d: g }
      : { x: c === 'o' ? x + sep : x + w - g - sep, y: y + lat, w: g, d: d - 2 * lat };
    const redondo = (m, r1, r2, y0, al) => {
      const k = new T.Mesh(new T.CylinderGeometry(r1, r2, al, 24), m);
      k.position.set(x + w / 2, y0 + al / 2, y + d / 2); k.castShadow = k.receiveShadow = true; muebles.add(k);
    };
    const L = H ? d : w;
    switch (o.tipo) {
      case 'encimera': case 'isla': B(o.tipo === 'isla' ? M.azul : M.blanco, 0, h - 0.04); B(M.oscuro, h - 0.04, 0.04); break;
      case 'armario': altos.push(B(M.blanco, 0, h)); break;
      case 'nevera': altos.push(B(M.gris, 0, h)); break;
      case 'lavadora': B(M.blanco, 0, h); break;
      case 'cama':
        B(M.roble, 0, 0.25); B(M.blanco, 0.25, 0.25); B(M.roble, 0, 1, franja(0.06));
        B(M.azul, 0.5, 0.05, franja(L * 0.62, L * 0.38)); B(M.gris, 0.5, 0.1, franja(0.38, 0.12, 0.12)); break;
      case 'sofa': {
        B(M.tela, 0.08, h - 0.08); B(M.tela, h, 0.38, franja(0.22));
        const g = 0.16;
        if (H) { B(M.tela, h, 0.18, { x, y, w: g, d }); B(M.tela, h, 0.18, { x: x + w - g, y, w: g, d }); }
        else { B(M.tela, h, 0.18, { x, y, w, d: g }); B(M.tela, h, 0.18, { x, y: y + d - g, w, d: g }); } break;
      }
      case 'silla': B(M.azul, h - 0.05, 0.05); B(M.azul, h, 0.4, franja(0.04)); // y patas
      // falls through
      case 'mesa': {
        const t = h - 0.05;
        if (o.tipo === 'mesa') B(M.roble, t, 0.05);
        for (const [i, k] of [[0, 0], [1, 0], [0, 1], [1, 1]]) caja(muebles, M.oscuro, x + 0.03 + i * (w - 0.1), 0, y + 0.03 + k * (d - 0.1), 0.04, t, 0.04);
        break;
      }
      case 'alfombra': B(M.alfombra, 0, h); break;
      case 'tele': B(M.roble, 0.1, h - 0.1); B(M.oscuro, h + 0.12, 0.85, franja(0.05, 0.03, 0.2)); break;
      case 'maceta': redondo(M.barro, w / 2, w / 2.6, 0, 0.4); redondo(M.hoja, 0.05, w * 0.75, 0.4, h - 0.4); break;
      case 'ducha': B(M.blanco, 0, h); { const f = { x: c === 'e' ? x : x + w - 0.02, y, w: 0.02, d: d * 0.6 }; caja(muebles, M.vidrio, f.x, h, c === 'e' ? f.y : y, f.w, 1.9, f.d, false); } break;
      case 'wc': B(M.blanco, 0, h, franja(L, 0, 0.03)); B(M.blanco, h, 0.4, franja(0.18)); break;
      case 'lavabo': B(M.roble, 0.25, h - 0.33); B(M.blanco, h - 0.08, 0.08); B(M.gris, h, 0.18, H ? { x: x + w / 2 - 0.02, y: franja(0.05, 0.05).y, w: 0.04, d: 0.05 } : { x: franja(0.05, 0.05).x, y: y + d / 2 - 0.02, w: 0.05, d: 0.04 }); break;
      default: B(M.roble, 0, h);
    }
  }

  // Rótulos flotantes.
  const rotulos = new T.Group(); escena.add(rotulos);
  function pintarRotulos() {
    rotulos.clear();
    for (const r of V.estancias) {
      const c = document.createElement('canvas'), g = c.getContext('2d'), fte = '600 44px Barlow, Arial, sans-serif';
      g.font = fte; const w = Math.ceil(g.measureText(r.nombre).width) + 44;
      c.width = w; c.height = 72; g.font = fte;
      g.fillStyle = '#fffffff0'; g.beginPath(); g.roundRect(0, 0, w, 72, 14); g.fill();
      g.fillStyle = '#122a63'; g.textBaseline = 'middle'; g.fillText(r.nombre, 22, 38);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, toneMapped: false }));
      s.userData.prop = w / 72; s.position.set(r.rotulo[0], 1.75, r.rotulo[1]); s.renderOrder = 5;
      rotulos.add(s);
    }
  }
  // En pantallas estrechas la cámara se aleja: los rótulos crecen para seguir leyéndose.
  const escalar = () => { const k = 0.42 * Math.min(1.8, Math.max(1, 900 / (lienzo.clientWidth || 900))); for (const s of rotulos.children) s.scale.set(s.userData.prop * k, k, 1); };
  pintarRotulos();

  const est = { vista: 'maqueta', muebles: true, rotulos: true, hora: 13, sel: null };
  let foco = null, giro = 0, alza = 0, pendiente = false;
  const teclas = new Set();

  function pintar() {
    if (pendiente) return; pendiente = true;
    requestAnimationFrame((t) => { pendiente = false; mover(t); render.render(escena, camara); if (teclas.size && est.vista === 'paseo') pintar(); else antes = 0; });
  }
  let antes = 0;
  function mover(t) {
    if (est.vista !== 'paseo' || !teclas.size) return;
    const dt = antes ? Math.min((t - antes) / 1000, 0.05) : 0.016; antes = t;
    const k = (a) => teclas.has(a) ? 1 : 0;
    giro += (k('izq') - k('der')) * 1.7 * dt;
    const av = (k('ade') - k('atr')) * 2.2 * dt;
    const p = camara.position, dx = -Math.sin(giro) * av, dz = -Math.cos(giro) * av;
    if (V.libre(p.x + dx, p.z)) p.x += dx;
    if (V.libre(p.x, p.z + dz)) p.z += dz;
    mirar();
  }
  const mirar = () => camara.rotation.set(alza, giro, 0, 'YXZ');

  function luz() {
    const a = (est.hora - 13) / 12 * Math.PI, alt = Math.max(Math.cos(a), 0.05);
    // Al mediodía el sol está al sur (z positivo); por la mañana, al este.
    sol.position.set(CX - Math.sin(a) * 26, 3 + alt * 21, CZ + alt * 15);
    const b = Math.min(1, alt * 2);
    sol.intensity = 0.8 + 2.4 * b; sol.color.setHSL(0.09 + 0.02 * b, 1, 0.68 + 0.24 * b);
    cielo.intensity = 1 + 0.8 * b;
    const dia = new T.Color('#2456c8'), ocaso = new T.Color('#3a2f63');
    escena.background = ocaso.lerp(dia, b); escena.fog.color.copy(escena.background);
    // Dentro de casa la luz rebota en paredes y techo: se compensa con más ambiente.
    if (est.vista === 'paseo') cielo.intensity *= 1.9;
  }

  function vista(nombre) {
    est.vista = nombre;
    const dentro = nombre === 'paseo', entera = dentro || nombre === 'exterior';
    maqueta.visible = !entera; completa.visible = cubierta.visible = entera;
    for (const o of altos) { const h = o.geometry.parameters.height, t = entera ? h : Math.min(h, CORTE); o.scale.y = t / h; o.position.y = t / 2; }
    muebles.visible = est.muebles; rotulos.visible = est.rotulos && !entera;
    orbita.enabled = !dentro; camara.fov = dentro ? 68 : 40;
    if (dentro) ir(est.sel ?? 'recibidor');
    else {
      const alto = lienzo.clientHeight || 1, asp = lienzo.clientWidth / alto, k = Math.max(1, 1.5 / asp);
      const [x, y, z] = { maqueta: [3, 15.5, 13.5], cenital: [0, 21.5, 0.02], exterior: [-9.5, 6.5, 17.5] }[nombre];
      orbita.target.set(CX, nombre === 'exterior' ? 1 : 0, CZ + (nombre === 'maqueta' ? 0.7 : 0));
      camara.position.copy(orbita.target).add(new T.Vector3(x, y, z).multiplyScalar(k));
      orbita.maxDistance = 45 * k; orbita.update();
    }
    camara.updateProjectionMatrix(); luz(); pintar();
  }
  function ir(id) {
    const r = V.estancias.find((q) => q.id === id), [x, z] = r.pie;
    camara.position.set(x, OJOS, z);
    giro = Math.atan2(x - r.mira[0], z - r.mira[1]); alza = -0.12; mirar();
  }
  function elegir(id) {
    est.sel = id;
    if (foco) { foco.traverse((o) => o.geometry?.dispose()); escena.remove(foco); foco = null; }
    if (id && est.vista === 'paseo') ir(id);
    if (id && est.vista !== 'paseo') {
      foco = new T.Group();
      for (const [x, y, w, d] of V.estancias.find((r) => r.id === id).rects) caja(foco, M.luz, x, 0.025, y, w, 0.01, d, false);
      escena.add(foco);
    }
    pintar();
  }

  // Arrastrar para mirar en el paseo; clic corto para elegir estancia en las demás vistas.
  let ini = null;
  lienzo.addEventListener('pointerdown', (ev) => { ini = { x: ev.clientX, y: ev.clientY, giro, alza }; if (est.vista === 'paseo') lienzo.setPointerCapture(ev.pointerId); });
  lienzo.addEventListener('pointermove', (ev) => {
    if (!ini || est.vista !== 'paseo') return;
    giro = ini.giro + (ev.clientX - ini.x) * 0.005;
    alza = Math.max(-1.1, Math.min(1.1, ini.alza + (ev.clientY - ini.y) * 0.004)); mirar(); pintar();
  });
  lienzo.addEventListener('pointercancel', () => { ini = null; });
  lienzo.addEventListener('pointerup', (ev) => {
    const corto = ini && Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y) < 6; ini = null;
    if (!corto || est.vista === 'paseo' || est.vista === 'exterior') return;
    const c = lienzo.getBoundingClientRect(), rayo = new T.Raycaster();
    rayo.setFromCamera(new T.Vector2((ev.clientX - c.left) / c.width * 2 - 1, 1 - (ev.clientY - c.top) / c.height * 2), camara);
    alElegir(rayo.intersectObjects(suelos)[0]?.object.userData.id ?? null);
  });
  orbita.addEventListener('change', pintar);

  const medir = new ResizeObserver(() => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    render.setSize(w, h, false); escalar(); camara.aspect = w / h; camara.updateProjectionMatrix(); pintar();
  });
  medir.observe(lienzo);
  luz();
  return {
    est, vista, elegir,
    tecla: (k, on) => { on ? teclas.add(k) : teclas.delete(k); pintar(); },
    soltar: () => teclas.clear(),
    muebles: (on) => { est.muebles = muebles.visible = on; pintar(); },
    rotulos: (on) => { est.rotulos = on; rotulos.visible = on && !completa.visible; pintar(); },
    hora: (h) => { est.hora = h; luz(); pintar(); },
    fuentes: () => { pintarRotulos(); escalar(); pintar(); },
    camara,
  };
}
