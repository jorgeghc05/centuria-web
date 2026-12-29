'use strict';

/*
 * «¿A qué hora sale la puesta de sol?» — curva de los próximos doce meses.
 * La hora de la puesta de sol se calcula para El Candado (Horario.puestaDeSol,
 * el mismo cálculo que usa la reserva) y la salida zarpa 2 h 30 min antes.
 * Se puede pasar el dedo o el ratón para leer cualquier día.
 */

const SOL_TX = {
  es: {
    aria: 'Hora de la puesta de sol y de la salida durante los próximos doce meses',
    zarpa: 'Zarpa',
    puesta: 'Puesta de sol',
    vuelta: 'Vuelta',
    reservar: 'Reservar este día',
    leyendaSalida: 'Horas de la salida',
    leyendaSol: 'Puesta de sol',
    cambio: 'cambio de hora',
    ayuda: 'Pasa el dedo o el ratón por la curva para ver cualquier día.'
  },
  en: {
    aria: 'Sunset and departure times over the next twelve months',
    zarpa: 'Departs',
    puesta: 'Sunset',
    vuelta: 'Back',
    reservar: 'Book this day',
    leyendaSalida: 'Trip hours',
    leyendaSol: 'Sunset',
    cambio: 'clocks change',
    ayuda: 'Move your finger or mouse along the curve to read any day.'
  }
};

class CurvaSol {
  constructor(raiz, { compacta = false } = {}) {
    this.raiz = raiz;
    // Compacta: dentro de la ficha lateral, mucho más estrecha que la página.
    this.W = compacta ? 480 : 1000;
    this.H = compacta ? 340 : 360;
    this.M = { izq: 54, der: 16, arr: 18, aba: 38 };
    const hoy = hoyISO();
    this.dias = [];
    const base = Date.parse(`${hoy}T12:00:00Z`);
    for (let i = 0; i < 365; i++) {
      const fecha = new Date(base + i * 86400000).toISOString().slice(0, 10);
      const puesta = Horario.aMin(Horario.puestaDeSol(fecha));
      const zarpa = Math.floor((puesta - PUERTO.atardecerAntesMin) / 15) * 15;
      this.dias.push({ fecha, puesta, zarpa, vuelta: zarpa + 180 });
    }
    this.min = Math.floor((Math.min(...this.dias.map(d => d.zarpa)) - 20) / 60) * 60;
    this.max = Math.ceil((Math.max(...this.dias.map(d => d.vuelta)) + 10) / 60) * 60;
    this.i = 0;
    this.pintar();
  }

  t(clave) {
    return SOL_TX[Idioma.actual][clave];
  }

  x(i) {
    return this.M.izq + (i / 364) * (this.W - this.M.izq - this.M.der);
  }

  y(min) {
    return this.M.arr + ((this.max - min) / (this.max - this.min)) * (this.H - this.M.arr - this.M.aba);
  }

  // Línea en escalón donde cambia la hora (salto de más de 30 min de un día a otro).
  linea(campo) {
    let d = '';
    this.dias.forEach((dia, i) => {
      const salto = i > 0 && Math.abs(dia[campo] - this.dias[i - 1][campo]) > 30;
      d += `${i === 0 || salto ? 'M' : 'L'}${this.x(i).toFixed(1)} ${this.y(dia[campo]).toFixed(1)} `;
    });
    return d;
  }

  pintar() {
    const l = Idioma.actual;
    const locale = l === 'en' ? 'en-GB' : 'es-ES';
    // Banda de la salida, por tramos entre cambios de hora.
    let banda = '';
    let tramo = [];
    const cerrar = () => {
      if (tramo.length < 2) return;
      const arriba = tramo.map(i => `${this.x(i).toFixed(1)} ${this.y(this.dias[i].vuelta).toFixed(1)}`).join(' L');
      const abajo = tramo
        .slice()
        .reverse()
        .map(i => `${this.x(i).toFixed(1)} ${this.y(this.dias[i].zarpa).toFixed(1)}`)
        .join(' L');
      banda += `<path class="sol-banda" d="M${arriba} L${abajo} Z"/>`;
    };
    const saltos = [];
    this.dias.forEach((dia, i) => {
      if (i > 0 && Math.abs(dia.puesta - this.dias[i - 1].puesta) > 30) {
        cerrar();
        tramo = [];
        saltos.push(i);
      }
      tramo.push(i);
    });
    cerrar();

    let horas = '';
    for (let m = this.min; m <= this.max; m += 60) {
      horas += `<line class="sol-rejilla" x1="${this.M.izq}" x2="${this.W - this.M.der}" y1="${this.y(m).toFixed(1)}" y2="${this.y(m).toFixed(1)}"/><text class="sol-eje" x="${this.M.izq - 10}" y="${(this.y(m) + 4).toFixed(1)}" text-anchor="end">${m / 60}:00</text>`;
    }
    let meses = '';
    this.dias.forEach((dia, i) => {
      if (!dia.fecha.endsWith('-01') && i !== 0) return;
      if (i !== 0) meses += `<line class="sol-rejilla sol-rejilla--mes" x1="${this.x(i).toFixed(1)}" x2="${this.x(i).toFixed(1)}" y1="${this.M.arr}" y2="${this.H - this.M.aba}"/>`;
      const fin = this.dias.findIndex((d, j) => j > i && d.fecha.endsWith('-01'));
      const ancho = this.x(fin === -1 ? 364 : fin) - this.x(i);
      if (ancho < 26) return;
      const nombre = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(new Date(`${dia.fecha}T12:00:00Z`)).replace('.', '');
      meses += `<text class="sol-eje sol-eje--mes" x="${(this.x(i) + ancho / 2).toFixed(1)}" y="${this.H - 14}" text-anchor="middle">${nombre}</text>`;
    });
    const cambios = saltos.map(i => `<text class="sol-cambio" x="${(this.x(i) + 6).toFixed(1)}" y="${this.M.arr + 12}">${this.t('cambio')}</text>`).join('');

    this.raiz.innerHTML = `
      <div class="sol-lectura" aria-live="polite"></div>
      <div class="sol-grafica">
        <svg viewBox="0 0 ${this.W} ${this.H}" role="img" aria-label="${this.t('aria')}">
          ${horas}${meses}${banda}
          <path class="sol-linea sol-linea--zarpa" d="${this.linea('zarpa')}"/>
          <path class="sol-linea sol-linea--puesta" d="${this.linea('puesta')}"/>
          ${cambios}
          <g class="sol-cursor"><line y1="${this.M.arr}" y2="${this.H - this.M.aba}"/><circle class="sol-cursor-puesta" r="5"/><circle class="sol-cursor-zarpa" r="4"/></g>
        </svg>
      </div>
      <p class="sol-leyenda"><span><i class="sol-k sol-k--banda"></i>${this.t('leyendaSalida')}</span><span><i class="sol-k sol-k--sol"></i>${this.t('leyendaSol')}</span><span class="sol-ayuda">${this.t('ayuda')}</span></p>`;

    const svg = this.raiz.querySelector('svg');
    const mover = e => {
      const caja = svg.getBoundingClientRect();
      const px = ((e.clientX - caja.left) / caja.width) * this.W;
      const i = Math.round(((px - this.M.izq) / (this.W - this.M.izq - this.M.der)) * 364);
      this.elegir(Math.max(0, Math.min(364, i)));
    };
    svg.addEventListener('pointermove', mover);
    svg.addEventListener('pointerdown', mover);
    this.elegir(this.i);
  }

  elegir(i) {
    this.i = i;
    const d = this.dias[i];
    const cursor = this.raiz.querySelector('.sol-cursor');
    cursor.querySelector('line').setAttribute('x1', this.x(i));
    cursor.querySelector('line').setAttribute('x2', this.x(i));
    cursor.querySelector('.sol-cursor-puesta').setAttribute('transform', `translate(${this.x(i)} ${this.y(d.puesta)})`);
    cursor.querySelector('.sol-cursor-zarpa').setAttribute('transform', `translate(${this.x(i)} ${this.y(d.zarpa)})`);
    const h = m => Horario.bonita(Horario.aHora(m));
    const fecha = formatoFecha(d.fecha, { weekday: 'long', day: 'numeric', month: 'long' });
    const reservable = i > 0;
    this.raiz.querySelector('.sol-lectura').innerHTML = `
      <strong class="sol-fecha">${escapar(fecha)}</strong>
      <dl>
        <div><dt>${this.t('zarpa')}</dt><dd>${h(d.zarpa)}</dd></div>
        <div class="sol-dato--sol"><dt>${this.t('puesta')}</dt><dd>${h(d.puesta)}</dd></div>
        <div><dt>${this.t('vuelta')}</dt><dd>${h(d.vuelta)}</dd></div>
      </dl>
      ${reservable ? `<a class="btn btn--small" href="disponibilidad.html?servicio=atardecer&amp;fecha=${d.fecha}">${this.t('reservar')}</a>` : ''}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-curva-sol]:not(.ficha [data-curva-sol])').forEach(el => {
    const curva = new CurvaSol(el);
    // La ficha se repinta sola al cambiar de idioma; aquí solo las curvas fijas de la página.
    Idioma.alCambiar.push(() => curva.pintar());
  });
});
