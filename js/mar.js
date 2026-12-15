'use strict';

/*
 * El mar ahora y los próximos días, compartido por toda la web:
 *   - instrumentos de la portada (en-vivo.js)
 *   - flecha de viento de la carta náutica (carta.js)
 *   - parte del mar en el calendario de reservas (reservas.js)
 *
 * Datos de Open-Meteo (gratis, sin clave), pedidos una sola vez por página y
 * guardados 30 minutos en sessionStorage para no repetir la llamada al navegar.
 * Si falla, todo lo que depende de esto simplemente no se pinta.
 */

const Mar = {
  PUNTO: { tiempo: { lat: 36.7165, lon: -4.3505 }, mar: { lat: 36.7, lon: -4.35 } },
  CADUCA_MS: 30 * 60 * 1000,
  datos: null,
  promesa: null,

  TX: {
    es: {
      veredicto: { calma: 'Mar en calma', buena: 'Buen día de mar', movida: 'Mar movido' },
      corto: { calma: 'En calma', buena: 'Buen día', movida: 'Movido' },
      rumbos: ['del norte', 'del noreste', 'de levante', 'del sureste', 'del sur', 'del suroeste', 'de poniente', 'del noroeste'],
      abrev: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
    },
    en: {
      veredicto: { calma: 'Calm sea', buena: 'Good day at sea', movida: 'Choppy sea' },
      corto: { calma: 'Calm', buena: 'Good', movida: 'Choppy' },
      rumbos: ['from the north', 'from the north-east', 'easterly (levante)', 'from the south-east', 'from the south', 'from the south-west', 'westerly (poniente)', 'from the north-west'],
      abrev: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    }
  },

  // Mismo criterio en toda la web (y en el email de recordatorio del backend).
  veredicto(viento, olas) {
    if (viento <= 15 && (olas === null || olas === undefined || olas <= 0.4)) return 'calma';
    if (viento <= 25 && (olas === null || olas === undefined || olas <= 0.8)) return 'buena';
    return 'movida';
  },

  sector(grados) {
    return Math.round((((grados % 360) + 360) % 360) / 45) % 8;
  },

  t(clave) {
    const l = typeof Idioma !== 'undefined' && Idioma.actual === 'en' ? 'en' : 'es';
    return this.TX[l][clave];
  },

  cargar() {
    if (this.promesa) return this.promesa;
    try {
      const guardado = JSON.parse(sessionStorage.getItem('centuria_mar') || 'null');
      if (guardado && Date.now() - guardado.t < this.CADUCA_MS) {
        this.datos = guardado.datos;
        this.promesa = Promise.resolve(this.datos);
        return this.promesa;
      }
    } catch {
      /* sin almacenamiento: se pide y ya */
    }
    const tz = '&timezone=Europe%2FMadrid&forecast_days=8';
    const { tiempo, mar } = this.PUNTO;
    const json = url => fetch(url).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
    this.promesa = Promise.all([
      json(`https://api.open-meteo.com/v1/forecast?latitude=${tiempo.lat}&longitude=${tiempo.lon}&current=wind_speed_10m,wind_direction_10m,temperature_2m&daily=wind_speed_10m_max,wind_direction_10m_dominant${tz}`),
      json(`https://marine-api.open-meteo.com/v1/marine?latitude=${mar.lat}&longitude=${mar.lon}&current=wave_height,sea_surface_temperature&daily=wave_height_max${tz}`).catch(() => null)
    ])
      .then(([t, m]) => {
        const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
        const dias = {};
        t.daily.time.forEach((fecha, i) => {
          const viento = num(t.daily.wind_speed_10m_max[i]);
          const olas = m && m.daily && m.daily.time[i] === fecha ? num(m.daily.wave_height_max[i]) : null;
          if (viento === null) return;
          dias[fecha] = { viento: Math.round(viento), direccion: num(t.daily.wind_direction_10m_dominant[i]), olas, veredicto: this.veredicto(viento, olas) };
        });
        const c = t.current || {};
        const cm = (m && m.current) || {};
        this.datos = {
          ahora: {
            viento: num(c.wind_speed_10m) === null ? null : Math.round(c.wind_speed_10m),
            direccion: num(c.wind_direction_10m),
            aire: num(c.temperature_2m) === null ? null : Math.round(c.temperature_2m),
            olas: num(cm.wave_height),
            agua: num(cm.sea_surface_temperature) === null ? null : Math.round(cm.sea_surface_temperature)
          },
          dias
        };
        try {
          sessionStorage.setItem('centuria_mar', JSON.stringify({ t: Date.now(), datos: this.datos }));
        } catch {
          /* nada */
        }
        return this.datos;
      })
      .catch(() => {
        this.datos = null;
        return null;
      });
    return this.promesa;
  },

  // Previsión de un día (YYYY-MM-DD) si ya está cargada y entra en los 8 días; si no, null.
  dia(fecha) {
    return (this.datos && this.datos.dias[fecha]) || null;
  },

  metros(olas) {
    const l = typeof Idioma !== 'undefined' && Idioma.actual === 'en' ? 'en-GB' : 'es-ES';
    return olas.toLocaleString(l, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  },

  // «Mar en calma · viento de 11 km/h de levante · olas de 0,3 m»
  // Nudos solo para mostrar en pantalla; el criterio (veredicto) sigue en km/h,
  // igual que en el email de recordatorio del backend.
  nudos(kmh) {
    return Math.round(kmh * 0.539957);
  },

  frase(d) {
    if (!d) return '';
    const en = typeof Idioma !== 'undefined' && Idioma.actual === 'en';
    const rumbo = d.direccion === null || d.direccion === undefined ? '' : ` ${this.t('rumbos')[this.sector(d.direccion)]}`;
    const nudos = this.nudos(d.viento);
    const viento = en ? `wind ${nudos} kn${rumbo}` : `viento de ${nudos} nudos${rumbo}`;
    const olas = d.olas === null || d.olas === undefined ? '' : en ? ` · waves ${this.metros(d.olas)} m` : ` · olas de ${this.metros(d.olas)} m`;
    return `${this.t('veredicto')[d.veredicto]} · ${viento}${olas}`;
  }
};
