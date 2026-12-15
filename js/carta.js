'use strict';

/*
 * Carta náutica interactiva (portada y página del barco).
 *
 * Carta ESQUEMÁTICA de la costa entre Málaga y Maro, dibujada a partir de
 * coordenadas aproximadas: sirve para orientarse, no para navegar.
 *
 *   - Tres zonas (bahía de Málaga, mar adentro, hasta Maro). Al elegir una, la
 *     carta hace zoom, dibuja la ruta y un barco la recorre.
 *   - Distancias en millas náuticas calculadas sobre la propia ruta, y tiempo a
 *     velocidad de crucero.
 *   - Puntos de la costa que se pueden tocar.
 *   - Viento real ahora mismo (mar.js) y lectura de latitud/longitud bajo el cursor.
 *
 * Para cambiar una ruta o un punto, basta con tocar RUTAS o PUNTOS: [longitud, latitud].
 */

const CARTA = {
  // Proyección plana centrada en 36,7° N: 1 milla náutica = 1 minuto de latitud.
  LON0: -4.74,
  LAT0: 36.98,
  K: 2000, // unidades por grado de latitud
  COS: Math.cos((36.7 * Math.PI) / 180),
  NUDOS: 16, // velocidad de crucero usada para estimar tiempos (cómoda; 20 es incómodo si el mar no está plano)

  // Costa de oeste a este [lon, lat].
  COSTA: [
    [-4.74, 36.5], [-4.66, 36.545], [-4.6, 36.585], [-4.55, 36.592], [-4.5, 36.63], [-4.455, 36.665], [-4.435, 36.69], [-4.425, 36.706], [-4.42, 36.714],
    [-4.414, 36.709], [-4.409, 36.716], [-4.4, 36.7195], [-4.385, 36.7205], [-4.37, 36.7212], [-4.358, 36.7195], [-4.3505, 36.7178], [-4.343, 36.7172],
    [-4.337, 36.7165], [-4.33, 36.7148], [-4.324, 36.7132], [-4.312, 36.712], [-4.3, 36.7128], [-4.275, 36.7165], [-4.245, 36.717], [-4.215, 36.7176],
    [-4.19, 36.7182], [-4.15, 36.723], [-4.12, 36.73], [-4.095, 36.74], [-4.07, 36.748], [-4.04, 36.75], [-4.0, 36.742], [-3.965, 36.731], [-3.948, 36.726],
    [-3.925, 36.732], [-3.9, 36.741], [-3.877, 36.745], [-3.858, 36.748], [-3.84, 36.7515], [-3.822, 36.7495], [-3.8, 36.744], [-3.775, 36.738],
    [-3.74, 36.735], [-3.7, 36.732], [-3.62, 36.74], [-3.5, 36.745]
  ],

  PUERTO: [-4.3505, 36.7165],

  // nivel: densidad mínima (px por grado de longitud) a la que se enseña el nombre.
  PUNTOS: [
    { id: 'malaga', pos: [-4.413, 36.7135], nivel: 0, lado: 'n', es: ['Málaga', 'La bahía, el puerto y La Farola.'], en: ['Málaga', 'The bay, the port and La Farola lighthouse.'] },
    { id: 'banos', pos: [-4.385, 36.7205], nivel: 2600, lado: 'n', es: ['Baños del Carmen', 'El antiguo balneario, visto desde el agua.'], en: ['Baños del Carmen', 'The old seaside baths, seen from the water.'] },
    { id: 'penon', pos: [-4.337, 36.7165], nivel: 2600, lado: 'n', foto: 'imagenes/atardecer_penyon_cuervo.jpg', es: ['Peñón del Cuervo', 'La roca frente a la playa. Parada habitual para el baño y para ver ponerse el sol.'], en: ['Peñón del Cuervo', 'The rock off the beach. A regular stop for a swim and for the sunset.'] },
    { id: 'arana', pos: [-4.322, 36.713], nivel: 5200, lado: 's', es: ['La Araña', 'Calas al resguardo de los acantilados.'], en: ['La Araña', 'Coves sheltered by the cliffs.'] },
    { id: 'rincon', pos: [-4.275, 36.7165], nivel: 1300, lado: 'n', es: ['Rincón de la Victoria', 'Los acantilados de El Cantal.'], en: ['Rincón de la Victoria', 'The cliffs of El Cantal.'] },
    { id: 'torre', pos: [-4.095, 36.74], nivel: 0, lado: 'n', es: ['Torre del Mar', 'Mitad de camino hacia Maro.'], en: ['Torre del Mar', 'Halfway to Maro.'] },
    { id: 'nerja', pos: [-3.877, 36.745], nivel: 0, lado: 'n', es: ['Nerja', 'El Balcón de Europa desde el mar.'], en: ['Nerja', 'The Balcón de Europa from the sea.'] },
    { id: 'maro', pos: [-3.822, 36.7495], nivel: 0, lado: 's', foto: 'imagenes/cascada_maro.jpg', es: ['Maro', 'Acantilados y una cascada que solo se ven bien desde el agua.'], en: ['Maro', 'Cliffs and a waterfall you only see properly from the water.'] }
  ],

  // vista: [lonOeste, lonEste, latSur, latNorte]. ruta: puntos por donde pasa el barco (ida).
  RUTAS: {
    bahia: {
      vista: [-4.432, -4.255, 36.684, 36.736],
      // Paseo: se navega despacio para ver la costa (y se gasta menos).
      nudos: 7,
      // Del Cantal (levante) a la bahía de Málaga (poniente), pasando por el puerto.
      ruta: [[-4.27, 36.7125], [-4.29, 36.7105], [-4.312, 36.7098], [-4.322, 36.7105], [-4.337, 36.7138], [-4.3505, 36.7155], [-4.365, 36.7115], [-4.385, 36.7135], [-4.4, 36.7115], [-4.409, 36.708]],
      salidas: ['paseo', 'atardecer', 'celebracion'],
      es: { pestana: 'Bahía de Málaga', titulo: 'Bahía de Málaga y El Cantal', texto: 'Hacia poniente, Baños del Carmen y la bahía; hacia levante, Peñón del Cuervo, La Araña y el Cantal del Rincón de la Victoria. Se navega despacio, para disfrutar de las vistas: es la ruta de los paseos y de la puesta de sol.' },
      en: { pestana: 'Málaga bay', titulo: 'Málaga bay and El Cantal', texto: 'Westwards, Baños del Carmen and the bay; eastwards, Peñón del Cuervo, La Araña and El Cantal at Rincón de la Victoria. We cruise slowly to enjoy the views: the route for coastal trips and the sunset.' }
    },
    adentro: {
      vista: [-4.45, -4.2, 36.6, 36.735],
      zona: [[-4.4, 36.668], [-4.33, 36.688], [-4.25, 36.676], [-4.215, 36.64], [-4.27, 36.612], [-4.36, 36.612], [-4.415, 36.636]],
      ruta: [[-4.3505, 36.7155], [-4.345, 36.7], [-4.33, 36.672], [-4.31, 36.648]],
      salidas: ['delfines', 'pesca', 'pesca-6h'],
      es: { pestana: 'Mar adentro', titulo: 'Mar adentro', texto: 'Los delfines y la pesca se buscan frente a la bahía, lejos de la costa. La zona es orientativa: cambia cada día según el mar y lo que vea el patrón.', zona: 'Zona orientativa' },
      en: { pestana: 'Offshore', titulo: 'Offshore', texto: 'Dolphins and fishing are found off the bay, away from the coast. The area is indicative: it changes every day with the sea and what the skipper spots.', zona: 'Indicative area' }
    },
    maro: {
      vista: [-4.455, -3.775, 36.655, 36.775],
      ruta: [[-4.3505, 36.7155], [-4.335, 36.7095], [-4.31, 36.7065], [-4.275, 36.709], [-4.215, 36.71], [-4.15, 36.714], [-4.095, 36.729], [-4.04, 36.739], [-3.99, 36.732], [-3.948, 36.717], [-3.905, 36.731], [-3.877, 36.737], [-3.85, 36.742], [-3.826, 36.7455]],
      salidas: ['dia'],
      es: { pestana: 'Hasta Maro', titulo: 'Hacia Maro', texto: 'La Araña, Rincón de la Victoria, Torre del Mar y Nerja, hasta los acantilados y la cascada de Maro. Es la ruta del día completo.' },
      en: { pestana: 'To Maro', titulo: 'Towards Maro', texto: 'La Araña, Rincón de la Victoria, Torre del Mar and Nerja, as far as the cliffs and waterfall of Maro. The full-day route.' }
    }
  },

  TX: {
    es: {
      aria: 'Carta esquemática de la costa entre Málaga y Maro',
      zonas: 'Zonas de navegación',
      distancia: 'Distancia',
      millas: 'millas náuticas',
      tiempo: 'Navegación',
      aNudos: n => `a ${n} nudos, por trayecto`,
      min: m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`),
      salidas: 'Salidas por esta zona',
      aviso: 'Carta esquemática. No válida para la navegación.',
      viento: 'Viento ahora',
      cerrar: 'Cerrar',
      puerto: 'El Candado',
      puertoSub: 'Puerto base',
      mar: 'Mar de Alborán',
      toca: 'Toca un punto de la costa'
    },
    en: {
      aria: 'Schematic chart of the coast between Málaga and Maro',
      zonas: 'Sailing areas',
      distancia: 'Distance',
      millas: 'nautical miles',
      tiempo: 'Under way',
      aNudos: n => `at ${n} knots, each way`,
      min: m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`),
      salidas: 'Trips in this area',
      aviso: 'Schematic chart. Not for navigation.',
      viento: 'Wind now',
      cerrar: 'Close',
      puerto: 'El Candado',
      puertoSub: 'Home port',
      mar: 'Alboran Sea',
      toca: 'Tap a point on the coast'
    }
  }
};

class CartaNautica {
  constructor(raiz) {
    this.raiz = raiz;
    this.zona = raiz.dataset.zona && CARTA.RUTAS[raiz.dataset.zona] ? raiz.dataset.zona : 'bahia';
    this.vb = null; // viewBox actual [x, y, w, h]
    this.anim = 0;
    this.punto = null;
    this.reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.montar();
    Idioma.alCambiar.push(() => this.montar());
    new ResizeObserver(() => this.ajustar(false)).observe(this.lienzo());
    Mar.cargar().then(() => this.pintarViento());
  }

  t(clave, ...args) {
    const v = CARTA.TX[Idioma.actual][clave];
    return typeof v === 'function' ? v(...args) : v;
  }

  // ---- Geometría ----
  xy([lon, lat]) {
    return [(lon - CARTA.LON0) * CARTA.K * CARTA.COS, (CARTA.LAT0 - lat) * CARTA.K];
  }

  lonLat(x, y) {
    return [x / (CARTA.K * CARTA.COS) + CARTA.LON0, CARTA.LAT0 - y / CARTA.K];
  }

  // Curva suave (Catmull-Rom -> Bézier) por una lista de puntos ya proyectados.
  curva(pts, cerrar = false) {
    if (pts.length < 3) return `M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}`;
    const p = cerrar ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
    let d = `M${p[1][0].toFixed(1)} ${p[1][1].toFixed(1)}`;
    for (let i = 1; i < p.length - 2; i++) {
      const [a, b, c, e] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
      const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
      const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d + (cerrar ? 'Z' : '');
  }

  // Millas náuticas a lo largo de una ruta [lon, lat].
  millas(ruta) {
    let total = 0;
    for (let i = 1; i < ruta.length; i++) {
      const dLat = (ruta[i][1] - ruta[i - 1][1]) * 60;
      const dLon = (ruta[i][0] - ruta[i - 1][0]) * 60 * CARTA.COS;
      total += Math.hypot(dLat, dLon);
    }
    return total;
  }

  grados(valor, positivo, negativo) {
    const abs = Math.abs(valor);
    const g = Math.floor(abs);
    const m = ((abs - g) * 60).toFixed(1).padStart(4, '0');
    return `${g}°${m.replace('.', Idioma.actual === 'en' ? '.' : ',')}′${valor >= 0 ? positivo : negativo}`;
  }

  lienzo() {
    return this.raiz.querySelector('.carta-lienzo');
  }

  // ---- Montaje ----
  montar() {
    const l = Idioma.actual;
    const costa = CARTA.COSTA.map(p => this.xy(p));
    const lineaCosta = this.curva(costa);
    const [x0] = costa[0];
    const [x1] = costa[costa.length - 1];
    const tierra = `${lineaCosta} L${x1} -400 L${x0} -400 Z`;
    // Veriles decorativos: la costa desplazada mar adentro.
    const veriles = [14, 34, 62]
      .map((dy, i) => `<path class="carta-veril" d="${this.curva(costa.map(([x, y], j) => [x, y + dy + Math.sin(j * 1.7 + i) * dy * 0.18]))}"/>`)
      .join('');

    // Retícula cada 5′ con sus etiquetas.
    let reticula = '';
    for (let lat = 36.5; lat <= 36.86; lat += 5 / 60) {
      const y = this.xy([0, lat])[1];
      reticula += `<line class="carta-reticula" x1="-200" x2="2600" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
    }
    for (let lon = -4.6667; lon <= -3.5; lon += 5 / 60) {
      const x = this.xy([lon, 0])[0];
      reticula += `<line class="carta-reticula" y1="-200" y2="1200" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}"/>`;
    }

    const rutas = Object.entries(CARTA.RUTAS)
      .map(([id, r]) => {
        const d = this.curva(r.ruta.map(p => this.xy(p)));
        const zona = r.zona ? `<path class="carta-zona" d="${this.curva(r.zona.map(p => this.xy(p)), true)}"/>` : '';
        return `<g class="carta-ruta-g" data-ruta="${id}">${zona}<path class="carta-ruta" d="${d}" pathLength="1"/></g>`;
      })
      .join('');

    const fijo = (pos, contenido, clase = '', extra = '') => {
      const [x, y] = this.xy(pos);
      return `<g class="carta-fijo ${clase}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" ${extra}>${contenido}</g>`;
    };
    const puntos = CARTA.PUNTOS.map(p => {
      const dy = p.lado === 's' ? 20 : -12;
      return fijo(
        p.pos,
        `<circle class="carta-punto-area" r="16"/><circle class="carta-punto-marca" r="3.5"/><text class="carta-nombre" y="${dy}" text-anchor="middle">${escapar(p[l][0])}</text>`,
        'carta-punto',
        `data-punto="${p.id}" data-nivel="${p.nivel}" tabindex="0" role="button" aria-label="${escapar(p[l][0])}"`
      );
    }).join('');
    const puerto = fijo(
      CARTA.PUERTO,
      `<circle class="carta-puerto-halo" r="11"/><circle class="carta-puerto-marca" r="5"/><text class="carta-nombre carta-nombre--puerto" y="26" text-anchor="middle">${this.t('puerto')}</text><text class="carta-nombre-sub" y="39" text-anchor="middle">${this.t('puertoSub')}</text>`,
      'carta-puerto'
    );
    const barco = `<g class="carta-fijo carta-barco" data-x="0" data-y="0" hidden><path d="M0 -9 L5.5 6 L0 3.5 L-5.5 6 Z"/></g>`;
    const nombreMar = fijo([-4.12, 36.63], `<text class="carta-mar" text-anchor="middle">${this.t('mar')}</text>`);

    const pestanas = Object.entries(CARTA.RUTAS)
      .map(([id, r]) => `<button type="button" role="tab" id="carta-tab-${id}" aria-selected="${id === this.zona}" aria-controls="carta-panel" data-zona="${id}" tabindex="${id === this.zona ? 0 : -1}">${escapar(r[l].pestana)}</button>`)
      .join('');

    this.raiz.innerHTML = `
      <div class="carta-pestanas" role="tablist" aria-label="${this.t('zonas')}">${pestanas}</div>
      <div class="carta-cuerpo">
        <div class="carta-lienzo">
          <svg role="img" aria-label="${this.t('aria')}" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="carta-trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="carta-trama-linea"/></pattern>
            </defs>
            <rect class="carta-agua" x="-400" y="-400" width="3200" height="2000"/>
            ${reticula}
            ${veriles}
            <path class="carta-tierra" d="${tierra}"/>
            <path class="carta-costa" d="${lineaCosta}"/>
            ${rutas}
            ${nombreMar}
            ${puntos}
            ${puerto}
            ${barco}
          </svg>
          <div class="carta-viento" hidden></div>
          <div class="carta-escala" aria-hidden="true"><i></i><span></span></div>
          <div class="carta-coords" aria-hidden="true"></div>
          <div class="carta-ficha" hidden></div>
        </div>
        <div class="carta-panel" id="carta-panel" role="tabpanel" aria-live="polite"></div>
      </div>
      <p class="carta-aviso">${this.t('aviso')}</p>`;

    this.svg = this.raiz.querySelector('svg');
    this.fijos = [...this.svg.querySelectorAll('.carta-fijo')];
    this.barco = this.svg.querySelector('.carta-barco');

    this.raiz.querySelector('.carta-pestanas').addEventListener('click', e => {
      const b = e.target.closest('[data-zona]');
      if (b) this.elegir(b.dataset.zona);
    });
    this.raiz.querySelector('.carta-pestanas').addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const ids = Object.keys(CARTA.RUTAS);
      const sig = ids[(ids.indexOf(this.zona) + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
      this.elegir(sig);
      this.raiz.querySelector(`[data-zona="${sig}"]`).focus();
    });
    this.svg.addEventListener('click', e => {
      const p = e.target.closest('[data-punto]');
      this.abrirPunto(p ? p.dataset.punto : null);
    });
    this.svg.addEventListener('keydown', e => {
      const p = e.target.closest('[data-punto]');
      if (p && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.abrirPunto(p.dataset.punto);
      }
    });
    this.svg.addEventListener('pointermove', e => this.pintarCoords(e));
    this.svg.addEventListener('pointerleave', () => (this.raiz.querySelector('.carta-coords').textContent = ''));

    this.vb = null;
    this.ajustar(false);
    this.pintarPanel();
    this.pintarViento();
    this.marcarRuta(false);
  }

  // ---- Vista ----
  vistaDe(zona) {
    const [lonO, lonE, latS, latN] = CARTA.RUTAS[zona].vista;
    const [xa, ya] = this.xy([lonO, latN]);
    const [xb, yb] = this.xy([lonE, latS]);
    const caja = this.lienzo().getBoundingClientRect();
    const aspecto = caja.width / Math.max(caja.height, 1) || 2.4;
    let w = xb - xa;
    let h = yb - ya;
    const cx = xa + w / 2;
    const cy = ya + h / 2;
    if (w / h < aspecto) w = h * aspecto;
    else h = w / aspecto;
    return [cx - w / 2, cy - h / 2, w, h];
  }

  ajustar(animar) {
    const destino = this.vistaDe(this.zona);
    cancelAnimationFrame(this.anim);
    if (!animar || !this.vb || this.reducido) return this.ponerVista(destino);
    const origen = this.vb.slice();
    const t0 = performance.now();
    const dur = 900;
    const paso = ahora => {
      const k = Math.min(1, (ahora - t0) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.ponerVista(origen.map((v, i) => v + (destino[i] - v) * e));
      if (k < 1) this.anim = requestAnimationFrame(paso);
    };
    this.anim = requestAnimationFrame(paso);
  }

  ponerVista(vb) {
    this.vb = vb;
    this.svg.setAttribute('viewBox', vb.map(n => n.toFixed(2)).join(' '));
    const ancho = this.lienzo().getBoundingClientRect().width || 1;
    const k = vb[2] / ancho; // unidades de carta por píxel
    const densidad = (CARTA.K * CARTA.COS) / k; // px por grado de longitud
    this.svg.style.setProperty('--k', k.toFixed(4));
    for (const g of this.fijos) {
      g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${k.toFixed(4)})${g.dataset.giro ? ` rotate(${g.dataset.giro})` : ''}`);
      if (g.dataset.nivel !== undefined) g.classList.toggle('carta-punto--mudo', densidad < Number(g.dataset.nivel));
    }
    // Escala: la barra mide un número redondo de millas (1 milla = K/60 unidades).
    const pxMilla = CARTA.K / 60 / k;
    const millas = [0.5, 1, 2, 5, 10].find(m => m * pxMilla >= 56) || 10;
    const escala = this.raiz.querySelector('.carta-escala');
    escala.querySelector('i').style.width = `${(millas * pxMilla).toFixed(0)}px`;
    escala.querySelector('span').textContent = `${String(millas).replace('.', Idioma.actual === 'en' ? '.' : ',')} M`;
  }

  // ---- Zonas y rutas ----
  elegir(zona) {
    if (!CARTA.RUTAS[zona] || zona === this.zona) return;
    this.zona = zona;
    this.raiz.querySelectorAll('[data-zona]').forEach(b => {
      const activa = b.dataset.zona === zona;
      b.setAttribute('aria-selected', String(activa));
      b.tabIndex = activa ? 0 : -1;
    });
    this.abrirPunto(null);
    this.pintarPanel();
    this.ajustar(true);
    this.marcarRuta(true);
  }

  marcarRuta(animar) {
    cancelAnimationFrame(this.animBarco);
    this.svg.querySelectorAll('.carta-ruta-g').forEach(g => g.classList.toggle('activa', g.dataset.ruta === this.zona));
    const camino = this.svg.querySelector(`.carta-ruta-g[data-ruta="${this.zona}"] .carta-ruta`);
    const largo = camino.getTotalLength();
    const poner = f => {
      const p = camino.getPointAtLength(largo * f);
      const q = camino.getPointAtLength(Math.min(largo, largo * f + 1));
      this.barco.dataset.x = p.x.toFixed(1);
      this.barco.dataset.y = p.y.toFixed(1);
      this.barco.dataset.giro = ((Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90).toFixed(0);
      this.barco.hidden = false;
      const k = Number(this.svg.style.getPropertyValue('--k')) || 1;
      this.barco.setAttribute('transform', `translate(${this.barco.dataset.x} ${this.barco.dataset.y}) scale(${k}) rotate(${this.barco.dataset.giro})`);
    };
    if (!animar || this.reducido) {
      camino.style.strokeDashoffset = '0';
      return poner(1);
    }
    const t0 = performance.now();
    const dur = 2600;
    const paso = ahora => {
      const f = Math.min(1, Math.max(0, (ahora - t0 - 350) / dur));
      const e = 1 - Math.pow(1 - f, 2.2);
      camino.style.strokeDashoffset = String(1 - e);
      poner(e);
      if (f < 1) this.animBarco = requestAnimationFrame(paso);
    };
    camino.style.strokeDashoffset = '1';
    this.animBarco = requestAnimationFrame(paso);
  }

  pintarPanel() {
    const l = Idioma.actual;
    const r = CARTA.RUTAS[this.zona];
    const millas = this.millas(r.ruta);
    const nudos = r.nudos || CARTA.NUDOS;
    const minutos = Math.round(((millas / nudos) * 60) / 5) * 5;
    const salidas = r.salidas
      .map(id => (typeof SALIDAS !== 'undefined' ? SALIDAS.find(s => s.id === id) : null))
      .filter(Boolean)
      .map(s => {
        const variante = s.grupo || SALIDAS.some(x => x.grupo === s.id) ? ` · ${escapar(s[l].duracion)}` : '';
        return `<li><a href="disponibilidad.html?servicio=${s.id}"><span>${escapar(s[l].nombre)}${variante}</span><span class="carta-precio">${formatoPrecio(s.precio)}</span></a></li>`;
      })
      .join('');
    const num = n => n.toLocaleString(l === 'en' ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 });
    this.raiz.querySelector('.carta-panel').setAttribute('aria-labelledby', `carta-tab-${this.zona}`);
    this.raiz.querySelector('.carta-panel').innerHTML = `
      <h3 class="carta-titulo">${escapar(r[l].titulo)}</h3>
      <p class="carta-texto">${escapar(r[l].texto)}</p>
      <dl class="carta-cifras">
        <div><dt>${this.t('distancia')}</dt><dd><strong>${num(millas)}</strong> ${this.t('millas')}</dd></div>
        <div><dt>${this.t('tiempo')}</dt><dd><strong>≈ ${this.t('min', Math.max(5, minutos))}</strong> ${this.t('aNudos', nudos)}</dd></div>
      </dl>
      ${salidas ? `<p class="carta-etq">${this.t('salidas')}</p><ul class="carta-salidas">${salidas}</ul>` : ''}`;
  }

  abrirPunto(id) {
    const ficha = this.raiz.querySelector('.carta-ficha');
    this.svg.querySelectorAll('[data-punto]').forEach(g => g.classList.toggle('activo', g.dataset.punto === id));
    const p = CARTA.PUNTOS.find(x => x.id === id);
    if (!p) {
      ficha.hidden = true;
      return;
    }
    const [nombre, texto] = p[Idioma.actual];
    ficha.innerHTML = `
      ${p.foto ? `<img src="${p.foto}" alt="" width="96" height="72" loading="lazy" decoding="async">` : ''}
      <div><strong>${escapar(nombre)}</strong><p>${escapar(texto)}</p><span class="carta-ficha-pos">${this.grados(p.pos[1], 'N', 'S')} ${this.grados(p.pos[0], 'E', 'O')}</span></div>
      <button type="button" aria-label="${this.t('cerrar')}">×</button>`;
    ficha.hidden = false;
    ficha.querySelector('button').addEventListener('click', () => this.abrirPunto(null));
  }

  pintarCoords(e) {
    const caja = this.svg.getBoundingClientRect();
    const x = this.vb[0] + ((e.clientX - caja.left) / caja.width) * this.vb[2];
    const y = this.vb[1] + ((e.clientY - caja.top) / caja.height) * this.vb[3];
    const [lon, lat] = this.lonLat(x, y);
    this.raiz.querySelector('.carta-coords').textContent = `${this.grados(lat, 'N', 'S')}  ${this.grados(lon, 'E', Idioma.actual === 'en' ? 'W' : 'O')}`;
  }

  pintarViento() {
    const caja = this.raiz.querySelector('.carta-viento');
    const a = Mar.datos && Mar.datos.ahora;
    if (!caja || !a || a.viento === null || a.direccion === null) return;
    caja.innerHTML = `
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" class="rosa-aro"/>
        <path d="M24 5v5M24 38v5M5 24h5M38 24h5" class="rosa-marcas"/>
        <text x="24" y="4.5" text-anchor="middle" class="rosa-n">N</text>
        <g transform="rotate(${Math.round(a.direccion) + 180} 24 24)"><path d="M24 11l6 14h-4.2v10h-3.6V25H18z" class="rosa-flecha"/></g>
      </svg>
      <div><span>${this.t('viento')}</span><strong>${Mar.nudos(a.viento)} ${Idioma.actual === 'en' ? 'kn' : 'nudos'}</strong><em>${Mar.t('rumbos')[Mar.sector(a.direccion)]}</em></div>`;
    caja.hidden = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-carta]').forEach(el => new CartaNautica(el));
});
