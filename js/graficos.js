'use strict';

/*
 * Gráficos de la ficha «Más información» de cada salida y fecha especial.
 * (La puesta de sol tiene el suyo en sol.js.)
 *
 * Los datos del mar son medias de 2023-2025 frente a El Candado (36,68 N, 4,33 O),
 * de Open-Meteo (open-meteo.com, licencia CC BY 4.0).
 */

const MAR_DATOS = {
  // Temperatura media del agua en superficie, enero a diciembre (°C).
  agua: [15.5, 15.3, 15.5, 17.2, 19.0, 21.6, 24.2, 25.9, 24.0, 20.7, 18.1, 16.6],
  // % de días con olas de 0,5 m como mucho entre las 9:00 y las 19:00, enero a diciembre.
  tranquilo: [66, 53, 48, 47, 58, 63, 67, 70, 62, 61, 68, 59],
  // Viento medio por hora de mayo a octubre (nudos), de las 8:00 a las 20:00.
  viento: [3.7, 3.9, 5.0, 6.1, 6.8, 7.2, 6.9, 6.8, 6.4, 5.9, 5.3, 4.5, 3.9]
};

const GRAF_TX = {
  es: {
    fuente: 'Medias de 2023 a 2025 frente a El Candado. Datos: Open-Meteo.',
    toca: 'Toca una barra para verla.',
    aguaT: '¿Cómo está el agua para el baño?',
    aguaL: (mes, v) => `En <strong>${mes}</strong> el agua está a unos <strong>${v} °C</strong>.`,
    vientoT: '¿Por qué salir temprano? El viento a lo largo del día',
    vientoL: (h, v) => `A las <strong>${h}</strong> sopla de media a <strong>${v} nudos</strong>.`,
    vientoP: 'De mayo a octubre. Con menos viento el mar está más liso y las aletas se ven mejor. No garantiza ver delfines.',
    olasT: '¿Qué meses está más tranquilo el mar?',
    olasL: (mes, v) => `En <strong>${mes}</strong>, <strong>${v} de cada 100 días</strong> el mar no pasa de medio metro de ola.`,
    precioT: '¿A cuánto sale cada uno?',
    precioN: 'Sois',
    personas: n => `${n} personas`,
    precioL: (n, a, b) => `Siendo <strong>${n}</strong>: <strong>${a}</strong> cada uno en 4 horas o <strong>${b}</strong> en 6 horas.`,
    precioP: 'El precio es por salida, se reparte entre los que vengáis. Extras aparte.',
    maroT: 'Vuestro día a Maro, hora a hora',
    maroS: 'Hora de salida',
    maroP: 'Horas aproximadas navegando a 16 nudos. Cambian con el mar y las paradas.',
    salida: 'Salida de El Candado', rincon: 'Rincón de la Victoria', torre: 'Torre del Mar', nerja: 'Nerja',
    maro: 'Acantilados y cascada de Maro', fondeo: t => `Unas ${t} para bañarse y comer fondeados`,
    regreso: 'Rumbo de vuelta', puerto: 'De vuelta en El Candado',
    diaT: 'Cómo va el día, hora a hora',
    embarque: 'Embarque en El Candado', vuelta: 'Vuelta a puerto',
    aprox: 'Las horas intermedias son aproximadas.',
    travesia: 'Llegamos a la zona (aprox.)', regresoZona: 'Volvemos hacia El Candado (aprox.)',
    totalidad: 'Totalidad: casi dos minutos sin sol', conGafas: 'Fondeados, mirando con gafas de eclipse',
    gafas: 'Las gafas solo se quitan durante la totalidad.',
    fuegos: 'Medianoche: empiezan los fuegos', fondeados: 'Fondeados frente a La Malagueta',
    sol: 'Se pone el sol', procesion: 'Acompañamos la procesión por El Palo y Pedregalejo',
    buque: 'Vemos la llegada del buque al puerto', encuentro: 'Encuentro de las dos Vírgenes en el mar',
    exhibicion: 'Exhibición aérea frente a la playa', organiza: 'La hora exacta de cada acto la marca la organización.'
  },
  en: {
    fuente: '2023–2025 averages off El Candado. Data: Open-Meteo.',
    toca: 'Tap a bar to read it.',
    aguaT: 'How warm is the water for a swim?',
    aguaL: (mes, v) => `In <strong>${mes}</strong> the water is around <strong>${v} °C</strong>.`,
    vientoT: 'Why go early? Wind through the day',
    vientoL: (h, v) => `At <strong>${h}</strong> the average wind is <strong>${v} knots</strong>.`,
    vientoP: 'May to October. Less wind means a flatter sea, so fins are easier to spot. It does not guarantee dolphins.',
    olasT: 'Which months is the sea calmest?',
    olasL: (mes, v) => `In <strong>${mes}</strong>, on <strong>${v} days out of 100</strong> waves stay at half a metre or less.`,
    precioT: 'What does each person pay?',
    precioN: 'You are',
    personas: n => `${n} people`,
    precioL: (n, a, b) => `With <strong>${n}</strong>: <strong>${a}</strong> each for 4 hours or <strong>${b}</strong> for 6 hours.`,
    precioP: 'The price is per trip and split between whoever comes. Extras not included.',
    maroT: 'Your day to Maro, hour by hour',
    maroS: 'Departure time',
    maroP: 'Approximate times cruising at 16 knots. They change with the sea and the stops.',
    salida: 'Leave El Candado', rincon: 'Rincón de la Victoria', torre: 'Torre del Mar', nerja: 'Nerja',
    maro: 'Maro cliffs and waterfall', fondeo: t => `About ${t} to swim and have lunch at anchor`,
    regreso: 'Head back', puerto: 'Back at El Candado',
    diaT: 'How the trip goes, hour by hour',
    embarque: 'Boarding at El Candado', vuelta: 'Back to port',
    aprox: 'Times in between are approximate.',
    travesia: 'We reach the area (approx.)', regresoZona: 'We head back to El Candado (approx.)',
    totalidad: 'Totality: almost two minutes without sun', conGafas: 'At anchor, watching with eclipse glasses',
    gafas: 'Glasses only come off during totality.',
    fuegos: 'Midnight: the fireworks start', fondeados: 'At anchor off La Malagueta',
    sol: 'Sunset', procesion: 'We follow the procession off El Palo and Pedregalejo',
    buque: 'We watch the ship arrive at the port', encuentro: 'The two Virgins meet at sea',
    exhibicion: 'Air display off the beach', organiza: 'The organisers set the exact time of each event.'
  }
};

const Graficos = {
  t(clave) {
    return GRAF_TX[Idioma.actual][clave];
  },

  mes(i, largo = false) {
    const locale = Idioma.actual === 'en' ? 'en-GB' : 'es-ES';
    return new Intl.DateTimeFormat(locale, { month: largo ? 'long' : 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, i, 15))).replace('.', '');
  },

  num(v) {
    return v.toLocaleString(Idioma.actual === 'en' ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 });
  },

  caja(el, titulo, dentro, pie) {
    el.innerHTML = `<h3 class="graf-titulo">${titulo}</h3>${dentro}${pie ? `<p class="graf-pie">${pie}</p>` : ''}`;
  },

  // Barras pulsables. leer(i) devuelve la frase de la barra elegida.
  barras(el, { titulo, valores, etiquetas, nombres, rotulos, inicial, leer, pie }) {
    const max = Math.max(...valores);
    const barras = valores.map((v, i) => `<button type="button" class="graf-barra" data-i="${i}" aria-label="${escapar(nombres[i])}">
        <span class="graf-valor">${rotulos[i]}</span><span class="graf-col"><i style="height:${Math.round((v / max) * 100)}%"></i></span><span class="graf-eje">${etiquetas[i]}</span></button>`).join('');
    this.caja(el, titulo, `<p class="graf-lectura" aria-live="polite"></p><div class="graf-barras">${barras}</div>`, pie);
    const elegir = i => {
      $$('.graf-barra', el).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i)));
      $('.graf-lectura', el).innerHTML = leer(i);
    };
    $$('.graf-barra', el).forEach(b => {
      b.addEventListener('click', () => elegir(Number(b.dataset.i)));
      b.addEventListener('pointerenter', () => elegir(Number(b.dataset.i)));
    });
    elegir(inicial);
  },

  porMeses(el, datos, titulo, leer, rotulo) {
    const meses = datos.map((_, i) => i);
    this.barras(el, {
      titulo,
      valores: datos,
      etiquetas: meses.map(i => this.mes(i).slice(0, 1).toUpperCase()),
      nombres: meses.map(i => this.mes(i, true)),
      rotulos: datos.map(rotulo),
      inicial: Number(hoyISO().slice(5, 7)) - 1,
      leer: i => leer(this.mes(i, true), this.num(datos[i])),
      pie: `${this.t('toca')} ${this.t('fuente')}`
    });
  },

  paseo(el) {
    this.porMeses(el, MAR_DATOS.agua, this.t('aguaT'), this.t('aguaL'), v => `${Math.round(v)}°`);
  },

  pesca(el) {
    this.porMeses(el, MAR_DATOS.tranquilo, this.t('olasT'), this.t('olasL'), v => v);
  },

  delfines(el) {
    const horas = MAR_DATOS.viento.map((_, i) => `${i + 8}:00`);
    this.barras(el, {
      titulo: this.t('vientoT'),
      valores: MAR_DATOS.viento,
      etiquetas: horas.map((_, i) => i + 8),
      nombres: horas,
      rotulos: MAR_DATOS.viento.map(v => Math.round(v)),
      inicial: 2,
      leer: i => this.t('vientoL')(horas[i], this.num(MAR_DATOS.viento[i])),
      pie: `${this.t('vientoP')} ${this.t('fuente')}`
    });
  },

  celebracion(el) {
    const corta = SALIDAS.find(s => s.id === 'celebracion').precio;
    const larga = SALIDAS.find(s => s.id === 'celebracion-6h').precio;
    const grupos = Array.from({ length: CONFIG.maxPersonas - 1 }, (_, i) => i + 2);
    const cada = (p, n) => formatoPrecio(Math.ceil(p / n));
    this.barras(el, {
      titulo: this.t('precioT'),
      valores: grupos.map(n => corta / n),
      etiquetas: grupos,
      nombres: grupos.map(n => this.t('personas')(n)),
      rotulos: grupos.map(n => Math.ceil(corta / n)),
      inicial: grupos.length - 1,
      leer: i => this.t('precioL')(grupos[i], cada(corta, grupos[i]), cada(larga, grupos[i])),
      pie: `${this.t('precioP')} ${this.t('toca')}`
    });
  },

  // --- Líneas de tiempo ------------------------------------------------------

  hora(min) {
    return Horario.bonita(Horario.aHora(((Math.round(min / 5) * 5) % 1440 + 1440) % 1440));
  },

  pasos(lista) {
    return `<ol class="graf-linea">${lista.map(p => `<li${p.clave ? ' class="graf-clave"' : ''}><time>${p.hora}</time><span>${p.texto}</span></li>`).join('')}</ol>`;
  },

  // Millas náuticas de la ruta a Maro hasta una longitud (la ruta va hacia levante).
  millasHasta(lon) {
    const ruta = CARTA.RUTAS.maro.ruta;
    let total = 0;
    for (let i = 1; i < ruta.length; i++) {
      const [x1, y1] = ruta[i - 1];
      const [x2, y2] = ruta[i];
      const tramo = Math.hypot((x2 - x1) * Math.cos((y1 * Math.PI) / 180), y2 - y1) * 60;
      if (x2 >= lon) return total + tramo * Math.max(0, (lon - x1) / (x2 - x1));
      total += tramo;
    }
    return total;
  },

  dia(el) {
    const salida = SALIDAS.find(s => s.id === 'dia');
    const primera = Horario.aMin(JORNADA.primeraSalida);
    const ultima = Horario.ultimaSalidaMin(salida);
    const minutos = lon => (this.millasHasta(lon) / CARTA.NUDOS) * 60;
    const ida = minutos(Infinity);
    this.caja(el, this.t('maroT'), `
      <label class="graf-mando"><span>${this.t('maroS')}: <strong></strong></span>
        <input type="range" min="${primera}" max="${ultima}" step="${JORNADA.pasoMinutos}" value="${primera}"></label>
      <div class="graf-pasos" aria-live="polite"></div>`, this.t('maroP'));
    const pintar = () => {
      const a = Number($('input', el).value);
      const fin = a + salida.horas * 60;
      const libre = Math.round((salida.horas * 60 - 2 * ida) / 10) * 10;
      const duracion = `${Math.floor(libre / 60)} h ${libre % 60 ? `${libre % 60} min` : ''}`.trim();
      $('.graf-mando strong', el).textContent = this.hora(a);
      $('.graf-pasos', el).innerHTML = this.pasos([
        { hora: this.hora(a), texto: this.t('salida') },
        { hora: this.hora(a + minutos(-4.275)), texto: this.t('rincon') },
        { hora: this.hora(a + minutos(-4.095)), texto: this.t('torre') },
        { hora: this.hora(a + minutos(-3.877)), texto: this.t('nerja') },
        { hora: this.hora(a + ida), texto: `${this.t('maro')}<small>${this.t('fondeo')(duracion)}</small>`, clave: true },
        { hora: this.hora(fin - ida), texto: this.t('regreso') },
        { hora: this.hora(fin), texto: this.t('puerto') }
      ]);
    };
    $('input', el).addEventListener('input', pintar);
    pintar();
  },

  // Agenda de una fecha especial. ida: minutos aproximados de travesía hasta la zona.
  evento(el, e) {
    const a = Horario.aMin(e.horario.inicio);
    let b = Horario.aMin(e.horario.fin);
    if (b <= a) b += 1440; // termina pasada la medianoche
    const paso = (min, clave, destacado) => ({ hora: this.hora(min), texto: this.t(clave), clave: destacado });
    const planes = {
      'legion-2027': { ida: 20, medio: () => [{ ...paso(a + 20, 'travesia') }, { hora: '·', texto: this.t('buque'), clave: true }], pie: 'organiza' },
      'virgen-submarinistas-2027': { ida: 20, medio: () => [paso(a + 20, 'travesia'), { hora: '·', texto: this.t('encuentro'), clave: true }], pie: 'organiza' },
      'virgen-carmen-2027': { ida: 15, medio: () => [{ hora: '·', texto: this.t('procesion') }, paso(Horario.aMin(Horario.puestaDeSol(e.fecha)), 'sol', true)], pie: 'organiza' },
      'eclipse-2027': { ida: 20, medio: () => [paso(a + 20, 'conGafas'), paso(10 * 60 + 50, 'totalidad', true)], pie: 'gafas', exacta: '10:48' },
      'fuegos-feria-2027': { ida: 20, medio: () => [paso(a + 20, 'fondeados'), paso(1440, 'fuegos', true)], pie: 'aprox' },
      'festival-aereo-2027': { ida: 50, medio: () => [paso(a + 50, 'travesia'), { hora: '·', texto: this.t('exhibicion'), clave: true }], pie: 'organiza' }
    };
    const plan = planes[e.id];
    if (!plan) return el.remove();
    const medio = plan.medio();
    if (plan.exacta) medio[medio.length - 1].hora = plan.exacta; // sin redondear a 5 minutos
    this.caja(el, this.t('diaT'), this.pasos([
      paso(a, 'embarque'), ...medio, paso(b - plan.ida, 'regresoZona'), paso(b, 'vuelta')
    ]), `${this.t(plan.pie)}${plan.pie === 'aprox' ? '' : ` ${this.t('aprox')}`}`);
  },

  pintar(el) {
    const id = el.dataset.grafico;
    const evento = EVENTOS.find(e => e.id === id);
    if (evento) this.evento(el, evento);
    else if (this[id]) this[id](el);
  }
};
