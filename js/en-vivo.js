'use strict';

/*
 * Portada: barra de instrumentos bajo la foto, como el puente de un barco.
 *   - Próximo hueco libre, leído del calendario del patrón (backend).
 *   - Puesta de sol de hoy (calculada aquí, siempre disponible) y hora de salida.
 *   - Viento, olas y temperatura del agua ahora mismo (Open-Meteo, vía mar.js).
 * Cada instrumento se pinta cuando llega su dato; si no llega, se queda en «—».
 */

const VIVO_TX = {
  es: {
    aria: 'Datos en vivo desde El Candado',
    hueco: 'Próxima disponibilidad',
    reservar: 'Reservar o ver más fechas',
    verCalendario: 'Ver el calendario',
    sinHueco: 'Consultar',
    franjas: { manana: 'mañana', mediodia: 'mediodía', tarde: 'tarde' },
    sol: 'Puesta de sol hoy',
    zarpa: h => `La salida zarpa a las ${h}`,
    viento: 'Viento',
    olas: 'Olas',
    agua: 'Agua',
    ahora: 'ahora',
    fuente: 'Viento y mar: Open-Meteo'
  },
  en: {
    aria: 'Live data from El Candado',
    hueco: 'Next availability',
    reservar: 'Book or see more dates',
    verCalendario: 'See the calendar',
    sinHueco: 'Ask us',
    franjas: { manana: 'morning', mediodia: 'midday', tarde: 'afternoon' },
    sol: 'Sunset today',
    zarpa: h => `The trip leaves at ${h}`,
    viento: 'Wind',
    olas: 'Waves',
    agua: 'Water',
    ahora: 'now',
    fuente: 'Wind and sea: Open-Meteo'
  }
};

const EnVivo = {
  hueco: { estado: 'cargando' },
  mar: { estado: 'cargando' },

  t(clave, ...args) {
    const v = VIVO_TX[Idioma.actual][clave];
    return typeof v === 'function' ? v(...args) : v;
  },

  iniciar() {
    if (!$('#en-vivo')) return;
    this.pintar();
    Idioma.alCambiar.push(() => this.pintar());
    this.cargarHueco();
    Mar.cargar().then(d => {
      this.mar = d ? { estado: 'ok', ...d.ahora, veredicto: d.ahora.viento === null ? null : Mar.veredicto(d.ahora.viento, d.ahora.olas) } : { estado: 'error' };
      this.pintar();
    });
  },

  async cargarHueco() {
    // Desde hoy mismo: el backend ya marca como cerradas las franjas que no llegan
    // a la antelación mínima, así que si hoy queda la tarde libre, sale.
    const desde = hoyISO();
    const hasta = new Date(Date.parse(`${desde}T12:00:00Z`) + 45 * 86400000).toISOString().slice(0, 10);
    const ctrl = new AbortController();
    const corte = setTimeout(() => ctrl.abort(), 70000); // Render gratis tarda en despertar
    try {
      const res = await fetch(`${CONFIG.api}/api/disponibilidad?desde=${desde}&hasta=${hasta}`, { signal: ctrl.signal });
      if (!res.ok) throw new Error(String(res.status));
      const { dias } = await res.json();
      const libre = (f, t) => dias[f][t] === 'libre' && !(dias[f].eventos && dias[f].eventos[t]);
      // Los dos próximos días con hueco, cada uno con sus franjas libres
      // (p. ej. «hoy: tarde» y «mañana: mañana · tarde»).
      const proximos = Object.keys(dias || {})
        .sort()
        .map(f => ({ fecha: f, franjas: ['manana', 'tarde'].filter(t => libre(f, t)) }))
        .filter(d => d.franjas.length)
        .slice(0, 2);
      this.hueco = proximos.length ? { estado: 'ok', fecha: proximos[0].fecha, franjas: proximos[0].franjas, siguiente: proximos[1] || null } : { estado: 'vacio' };
    } catch {
      this.hueco = { estado: 'error' };
    } finally {
      clearTimeout(corte);
    }
    this.pintar();
  },

  // Hora de salida de la puesta de sol: 2 h 30 min antes, redondeada a cuartos (igual que en la reserva).
  solHoy() {
    const puesta = Horario.puestaDeSol(hoyISO());
    const zarpa = Horario.aHora(Math.floor((Horario.aMin(puesta) - PUERTO.atardecerAntesMin) / 15) * 15);
    return { puesta: Horario.bonita(puesta), zarpa: Horario.bonita(zarpa) };
  },

  diaCorto(fecha) {
    return formatoFecha(fecha, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  },

  celda({ clase = '', etiqueta, valor, unidad = '', sub = '', cargando = false, extra = '' }) {
    return `
      <div class="instr ${clase}" aria-busy="${cargando}">
        <span class="instr-etq">${etiqueta}</span>
        ${cargando ? '<span class="esqueleto esqueleto--instr"></span>' : `<strong class="instr-valor">${valor}${unidad ? `<small>${unidad}</small>` : ''}</strong>`}
        ${sub && !cargando ? `<span class="instr-sub">${sub}</span>` : ''}
        ${extra}
      </div>`;
  },

  pintar() {
    const raiz = $('#en-vivo');
    if (!raiz) return;
    raiz.hidden = false;
    raiz.setAttribute('aria-label', this.t('aria'));
    const h = this.hueco;
    const m = this.mar;
    const sol = this.solHoy();
    const guion = '—';

    let hueco;
    if (h.estado === 'ok') {
      const fecha = formatoFecha(h.fecha, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
      hueco = this.celda({
        clase: 'instr--hueco',
        etiqueta: `<i class="vivo-pulso" aria-hidden="true"></i>${this.t('hueco')}`,
        valor: escapar(fecha),
        sub: h.franjas.map(t => this.t('franjas')[t]).join(' · '),
        extra: `${h.siguiente ? `<span class="instr-sub instr-sub--siguiente">${escapar(this.diaCorto(h.siguiente.fecha))} · ${h.siguiente.franjas.map(t => this.t('franjas')[t]).join(' · ')}</span>` : ''}<a class="instr-enlace" href="disponibilidad.html?fecha=${h.fecha}">${this.t('reservar')}</a>`
      });
    } else {
      hueco = this.celda({
        clase: 'instr--hueco',
        etiqueta: this.t('hueco'),
        valor: h.estado === 'cargando' ? '' : this.t('sinHueco'),
        cargando: h.estado === 'cargando',
        extra: h.estado === 'cargando' ? '' : `<a class="instr-enlace" href="disponibilidad.html">${this.t('verCalendario')}</a>`
      });
    }

    const cargandoMar = m.estado === 'cargando';
    const ok = m.estado === 'ok';
    const flecha = ok && m.direccion !== null ? `<svg class="instr-flecha" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${Math.round(m.direccion) + 180}deg)"><path d="M12 3l5 9h-3.5v9h-3v-9H7z" fill="currentColor"/></svg>` : '';
    const celdas = [
      hueco,
      this.celda({ etiqueta: this.t('sol'), valor: sol.puesta, sub: this.t('zarpa', sol.zarpa) }),
      this.celda({
        etiqueta: this.t('viento'),
        valor: ok && m.viento !== null ? `${flecha}${Mar.nudos(m.viento)}` : guion,
        unidad: ok && m.viento !== null ? (Idioma.actual === 'en' ? 'kn' : 'nudos') : '',
        sub: ok && m.direccion !== null ? Mar.t('rumbos')[Mar.sector(m.direccion)] : '',
        cargando: cargandoMar
      }),
      this.celda({
        etiqueta: this.t('olas'),
        valor: ok && m.olas !== null ? Mar.metros(m.olas) : guion,
        unidad: ok && m.olas !== null ? 'm' : '',
        sub: ok && m.veredicto ? `<i class="punto punto--${m.veredicto}" aria-hidden="true"></i>${Mar.t('corto')[m.veredicto]}` : '',
        cargando: cargandoMar
      }),
      this.celda({ etiqueta: this.t('agua'), valor: ok && m.agua !== null ? m.agua : guion, unidad: ok && m.agua !== null ? '°C' : '', sub: ok ? this.t('ahora') : '', cargando: cargandoMar })
    ];
    $('.instr-grid', raiz).innerHTML = celdas.join('');
  }
};

document.addEventListener('DOMContentLoaded', () => EnVivo.iniciar());
