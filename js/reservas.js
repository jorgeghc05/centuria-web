'use strict';

/*
 * Página de reservas: calendario con tres franjas (mañana, mediodía y tarde)
 * leídas del Google Calendar del patrón (vía backend), elección de hora,
 * formulario y pago de la señal.
 *
 * Estado de cada franja que devuelve el backend: 'libre' | 'ocupado' |
 * 'retenido' (alguien está pagando ese hueco) | 'cerrado'.
 * Si un día no aparece, está cerrado.
 *
 * Lo que se elige (this.eleccion) depende de la salida (ver Horario.opciones):
 * una franja ('manana'), una hora de salida ('09:30'), 'sol' o 'evento'.
 */

// Textos y dibujos de los extras (tarjetas del formulario de reserva).
// Extras destacados arriba del todo. Vacío = cada extra aparece solo en su bloque.
const EXTRAS_POPULARES = [];
const EXTRAS_TX = {
  es: { populares: 'Lo que más se pide', gratis: 'Gratis', consultar: 'A consultar', elegido: 'elegido', elegidos: 'elegidos', extra: 'extra', extras: 'extras', efectivo: 'en efectivo', aConsultar: 'a consultar' },
  en: { populares: 'Most popular', gratis: 'Free', consultar: 'On request', elegido: 'selected', elegidos: 'selected', extra: 'extra', extras: 'extras', efectivo: 'in cash', aConsultar: 'to confirm' }
};
const svgExtra = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONOS_EXTRAS = {
  gratis: svgExtra('<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/>'),
  agua: svgExtra('<path d="M2 8c2.5-2 5-2 7.5 0s5 2 7.5 0 3-1.5 5-1M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3-1.5 5-1M2 20c2.5-2 5-2 7.5 0s5 2 7.5 0 3-1.5 5-1"/>'),
  comida: svgExtra('<path d="M8 2h8l-1 7a3 3 0 0 1-6 0zM12 12v8M8 22h8"/>'),
  fiesta: svgExtra('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>')
};

const TX = {
  es: {
    semana: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
    grupoSalidas: 'Salidas',
    grupoEventos: 'Fechas especiales',
    grupoOtros: 'Otros',
    pkDesde: 'desde',
    pkDuracion: 'Duración',
    pkSalida: 'Elige tu salida',
    regalo: 'Bono regalo (se paga aquí, 12 meses)',
    personalizado: 'Plan a medida',
    infoRegalo: 'El bono no necesita fecha. Te lo preparamos por WhatsApp con el nombre de quien lo recibe.',
    infoPersonalizado: 'Cuéntanos la idea en las notas. Si eliges día y franja, lo miramos para esa fecha.',
    notaEvento: n => `Salida con horario fijo y plazas limitadas: el barco se comparte con otros grupos, hasta ${n} personas en total. Se reserva por persona.`,
    infoEvento: (fecha, provisional) => `Solo el ${fecha}.${provisional ? ' Fecha provisional: si la organización la cambia, te ofrecemos la nueva o te devolvemos la señal.' : ''}`,
    gratis: 'gratis',
    sinFecha: 'Toca un día del calendario.',
    fechaElegida: f => `Día elegido: ${f}`,
    marNota: 'Es solo una previsión: el día antes de la salida, el patrón consulta el parte y decide si se puede salir. Si no, se cambia la fecha o se devuelve la señal.',
    sinTurnos: 'Ese día no hay hueco para esta salida.',
    elegirFranja: 'Elige franja',
    elegirHora: 'Elige la hora de salida',
    horaContacto: 'Si la hora de inicio que buscas no figura entre las opciones, <a href="https://wa.me/34687549223" target="_blank" rel="noopener">contacta con el patrón</a>.',
    horaSinDia: 'Elige primero el día en el calendario y aquí aparecerán las horas de salida.',
    horaFija: 'Horario',
    salida: 'Salida',
    vuelta: 'Vuelta',
    vueltaA: h => `vuelta a las ${h}`,
    solSePone: h => `Ese día el sol se pone a las ${h}.`,
    ocupaFranjas: l => `Ocupa ${l}.`,
    horaNoLibre: 'No disponible',
    franjaEstado: { libre: '', ocupado: 'Reservada', retenido: 'Reservándose', cerrado: 'No disponible', especial: 'Fecha especial' },
    linea: 'El día en el barco',
    cargando: 'Cargando disponibilidad… La primera vez puede tardar unos segundos.',
    errorCarga: 'No se ha podido cargar el calendario. Puedes reservar por WhatsApp mientras tanto.',
    abrirWa: 'Abrir WhatsApp',
    contactarPatron: 'Contactar con el patrón',
    mesSinHuecos: 'Este mes no hay hueco para esta salida. Prueba el mes siguiente o escríbenos.',
    liberado: 'Has vuelto sin pagar: el hueco vuelve a estar libre y puedes cambiar lo que quieras.',
    pagar: n => `Pagar señal de ${n} €`,
    pedirWa: 'Enviar por WhatsApp',
    notaPago: 'Te llevamos a la pasarela de pago de Stripe. Allí te pedirá email y teléfono para el recibo y para contactarte.',
    notaWa: 'Se abre WhatsApp con el mensaje escrito; solo tienes que enviarlo.',
    conectando: 'Conectando con la pasarela…',
    rSalida: 'Salida',
    rDia: 'Día',
    rTurno: 'Horario',
    rPersonas: 'Personas',
    lPlazas: 'Plazas',
    rPlazas: n => n > 0 ? `Quedan ${n} plaza${n === 1 ? '' : 's'} libres en esta salida` : 'Salida completa: ya no quedan plazas',
    rPrecio: 'Precio',
    rSenal: 'Señal ahora',
    rExtras: 'Extras',
    rTotalExtras: 'Total con extras',
    rResto: 'Resto en efectivo el día de la salida',
    rRestoNoEfectivo: 'Resto por Bizum o transferencia',
    rIncluye: 'IVA y gasolina incluidos. El resto y los extras se pagan en efectivo en el barco.',
    rLimite: 'Como el total llega a 1.000 €, la ley no permite pagarlo en efectivo: el resto se paga por Bizum o transferencia antes de salir. Los extras, en efectivo.',
    rConsultar: 'El precio de esta salida te lo confirma el patrón. La señal se descuenta del total y el resto se paga en efectivo.',
    eFecha: 'Elige un día en el calendario.',
    eTurno: 'Elige la hora de salida.',
    eNombre: 'Escribe tu nombre.',
    ePersonas: n => `Entre 1 y ${n} personas.`,
    eAcepto: 'Para pagar hay que aceptar las condiciones de reserva.',
    eRed: 'No se ha podido conectar con el servidor. Inténtalo de nuevo o escríbenos por WhatsApp.',
    codigoOk: pct => `Código válido: ${pct} % de descuento en el precio de la salida.`,
    rDescuento: 'Descuento',
    rTotal: 'Total',
    codigoKo: 'Ese código no es válido.',
    diaAria: (f, m, t) => `${f}. Mañana: ${m}. Tarde: ${t}.`,
    y: 'y',
    estado: { libre: 'libre', ocupado: 'reservado', retenido: 'reservado', cerrado: 'no disponible' }
  },
  en: {
    semana: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    grupoSalidas: 'Trips',
    grupoEventos: 'Special dates',
    grupoOtros: 'Other',
    pkDesde: 'from',
    pkDuracion: 'Duration',
    pkSalida: 'Choose your trip',
    regalo: 'Gift voucher (pay online, 12 months)',
    personalizado: 'Tailor-made plan',
    infoRegalo: 'The voucher needs no date. We prepare it on WhatsApp with the recipient’s name.',
    infoPersonalizado: 'Tell us your idea in the notes. If you pick a day and time slot, we will check that date.',
    notaEvento: n => `Fixed-time trip with limited spots: the boat is shared with other groups, up to ${n} people in total. Booked per person.`,
    infoEvento: (fecha, provisional) => `Only on ${fecha}.${provisional ? ' Provisional date: if the organisers move it, we offer you the new date or refund the deposit.' : ''}`,
    gratis: 'free',
    sinFecha: 'Tap a day on the calendar.',
    fechaElegida: f => `Chosen day: ${f}`,
    marNota: 'This is only a forecast: the day before your trip, the skipper checks the weather report and decides whether it is safe to go out. If not, you change the date or get the deposit back.',
    sinTurnos: 'No room that day for this trip.',
    elegirFranja: 'Pick a time slot',
    elegirHora: 'Pick your start time',
    horaContacto: 'If the start time you are looking for is not among the options, please <a href="https://wa.me/34687549223" target="_blank" rel="noopener">contact the skipper</a>.',
    horaSinDia: 'First choose a day in the calendar and the start times will appear here.',
    horaFija: 'Time',
    salida: 'Departure',
    vuelta: 'Back',
    vueltaA: h => `back at ${h}`,
    solSePone: h => `That day the sun sets at ${h}.`,
    ocupaFranjas: l => `Takes up the ${l} slot${l.includes(' and ') ? 's' : ''}.`,
    horaNoLibre: 'Not available',
    franjaEstado: { libre: '', ocupado: 'Booked', retenido: 'Being booked', cerrado: 'Not available', especial: 'Special date' },
    linea: 'The boat’s day',
    cargando: 'Loading availability… The first time may take a few seconds.',
    errorCarga: 'The calendar could not be loaded. You can book on WhatsApp in the meantime.',
    abrirWa: 'Open WhatsApp',
    contactarPatron: 'Contact the skipper',
    mesSinHuecos: 'No room this month for this trip. Try next month or message us.',
    liberado: 'You came back without paying: the slot is free again and you can change anything you like.',
    pagar: n => `Pay €${n} deposit`,
    pedirWa: 'Send on WhatsApp',
    notaPago: 'You will go to Stripe’s payment page, which asks for your email and phone for the receipt and so we can contact you.',
    notaWa: 'WhatsApp opens with the message written; you just send it.',
    conectando: 'Connecting to payment…',
    rSalida: 'Trip',
    rDia: 'Day',
    rTurno: 'Time',
    rPersonas: 'Guests',
    rPrecio: 'Price',
    rSenal: 'Deposit now',
    rExtras: 'Extras',
    rTotalExtras: 'Total with extras',
    rResto: 'Rest in cash on the day',
    rRestoNoEfectivo: 'Rest by bank transfer or Bizum',
    rIncluye: 'VAT and fuel included. The rest and any extras are paid in cash on board.',
    rLimite: 'As the total reaches €1,000, Spanish law does not allow paying it in cash: the rest is paid by bank transfer or Bizum before departure. Extras in cash.',
    rConsultar: 'The skipper will confirm the price of this trip. The deposit is taken off the total.',
    lPlazas: 'Spots',
    rPlazas: n => n > 0 ? `${n} spot${n === 1 ? '' : 's'} left on this trip` : 'This trip is full: no spots left',
    eFecha: 'Pick a day on the calendar.',
    eTurno: 'Pick a start time.',
    eNombre: 'Enter your name.',
    ePersonas: n => `Between 1 and ${n} guests.`,
    eAcepto: 'You need to accept the booking terms to pay.',
    eRed: 'Could not reach the server. Try again or message us on WhatsApp.',
    codigoOk: pct => `Valid code: ${pct}% off the price of the trip.`,
    rDescuento: 'Discount',
    rTotal: 'Total',
    codigoKo: 'That code is not valid.',
    diaAria: (f, m, t) => `${f}. Morning: ${m}. Afternoon: ${t}.`,
    y: 'and',
    estado: { libre: 'free', ocupado: 'booked', retenido: 'booked', cerrado: 'not available' }
  }
};

const Reservas = {
  listo: false,
  meses: new Map(), // 'YYYY-MM' -> { estado: 'cargando'|'ok'|'error', dias }
  mesVisto: null, // Date día 1
  fecha: '',
  eleccion: '',
  codigoValido: false,
  descuentoPct: 0,

  tx(clave, ...args) {
    const v = TX[Idioma.actual][clave];
    return typeof v === 'function' ? v(...args) : v;
  },

  // -------------------------------------------------------------------------
  // Servicio elegido
  // -------------------------------------------------------------------------
  servicio() {
    const id = $('#servicio').value;
    const salida = SALIDAS.find(s => s.id === id);
    if (salida) return { id, tipo: 'salida', datos: salida };
    const evento = EVENTOS.find(e => e.id === id);
    if (evento) return { id, tipo: 'evento', datos: evento };
    if (id === 'regalo') return { id, tipo: 'regalo', datos: null };
    // Plan a medida: se elige franja (opcional) y se manda por WhatsApp.
    return { id: 'personalizado', tipo: 'personalizado', datos: { modo: 'turno', horas: 4, turnos: Object.keys(TURNOS) } };
  },

  esPago() {
    const srv = this.servicio();
    // Las salidas cortas (2 y 3 h) no se pagan aquí: se piden y las confirma el patrón.
    if (srv.tipo === 'salida' && srv.datos.confirmar) return false;
    return srv.tipo === 'salida' || srv.tipo === 'evento';
  },

  nombreServicio(srv, lang = Idioma.actual) {
    if (srv.tipo === 'regalo') return TX[lang].regalo;
    if (srv.tipo === 'personalizado') return TX[lang].personalizado;
    return srv.datos[lang].nombre;
  },

  pintarSelectorServicio() {
    const sel = $('#servicio');
    const previo = sel.value;
    const l = Idioma.actual;
    const hoy = hoyISO();
    const opt = (v, txt) => `<option value="${v}">${escapar(txt)}</option>`;
    sel.innerHTML =
      `<optgroup label="${this.tx('grupoSalidas')}">${SALIDAS
        .filter(s => !s.grupo)
        .flatMap(s => [s, ...SALIDAS.filter(v => v.grupo === s.id)].sort((a, b) => a.horas - b.horas))
        .map(s => opt(s.id, `${(SALIDAS.find(p => p.id === s.grupo) || s)[l].nombre} · ${s[l].duracion}${s.precio ? ` · ${formatoPrecio(s.precio)}` : ''}`))
        .join('')}</optgroup>` +
      `<optgroup label="${this.tx('grupoEventos')}">${EVENTOS.filter(e => e.fecha >= hoy)
        .map(e => opt(e.id, `${e[l].nombre} · ${formatoFecha(e.fecha, { day: 'numeric', month: 'short', year: 'numeric' })} · ${Idioma.t('porPersona', formatoPrecio(e.precioPersona))}`))
        .join('')}</optgroup>` +
      `<optgroup label="${this.tx('grupoOtros')}">${opt('regalo', this.tx('regalo'))}${opt('personalizado', this.tx('personalizado'))}</optgroup>`;
    if (previo && sel.querySelector(`option[value="${previo}"]`)) sel.value = previo;
    this.pintarPicker();
  },

  // Selector visual: tarjetas por salida, duración, fechas especiales y otras opciones.
  // El <select id="servicio"> sigue existiendo (oculto) y es la fuente de verdad.
  pintarPicker() {
    const sel = $('#servicio');
    let caja = $('#picker');
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'picker';
      caja.className = 'picker';
      sel.after(caja);
      sel.hidden = true;
      const etq = document.querySelector('label[for="servicio"]');
      if (etq) etq.classList.add('visually-hidden');
      sel.setAttribute('aria-hidden', 'true');
      sel.tabIndex = -1;
      caja.addEventListener('click', e => {
        const b = e.target.closest('button[data-id]');
        if (!b) return;
        sel.value = b.dataset.id;
        sel.dispatchEvent(new Event('change'));
      });
    }
    const l = Idioma.actual;
    const hoy = hoyISO();
    const actual = sel.value;
    const abierto = EVENTOS.some(e => e.id === actual) || Boolean(caja.querySelector('details[open]'));
    const imagen = s => (s.fotos || []).find(f => /\.(jpe?g|png|webp)$/i.test(f) && !/_entera\./.test(f)) || '';
    const padres = SALIDAS.filter(s => !s.grupo);
    const variantes = p => [p, ...SALIDAS.filter(v => v.grupo === p.id)].sort((a, b) => a.horas - b.horas);
    const padreDe = id => {
      const s = SALIDAS.find(x => x.id === id);
      return s ? SALIDAS.find(x => x.id === s.grupo) || s : null;
    };
    const elegido = padreDe(actual);

    const srvActual = SALIDAS.find(x => x.id === actual);
    const modoHoraLibre = Boolean(srvActual && srvActual.modo === 'inicio');
    let duracion = '';
    if (elegido) {
      const vs = variantes(elegido);
      if (vs.length > 1) {
        duracion = `<div class="pk-duracion" role="radiogroup" aria-label="${this.tx('pkDuracion')}"><span class="pk-etq">${this.tx('pkDuracion')}</span>${vs.map(v =>
          `<button type="button" class="pk-pill${v.id === actual ? ' is-on' : ''}" role="radio" aria-checked="${v.id === actual}" data-id="${v.id}">${v.horas} h${v.precio ? ` · ${formatoPrecio(v.precio)}` : ''}</button>`).join('')}</div>`;
      }
    }

    const tarjetas = padres.map(p => {
      const vs = variantes(p);
      const minPrecio = Math.min(...vs.map(v => v.precio).filter(Boolean));
      const horas = vs.map(v => v.horas).join(' · ');
      const precio = Number.isFinite(minPrecio) ? `${vs.length > 1 ? this.tx('pkDesde') + ' ' : ''}${formatoPrecio(minPrecio)}` : '';
      const img = imagen(p) || vs.map(imagen).find(Boolean) || '';
      const marcada = elegido && elegido.id === p.id;
      return `<button type="button" class="pk-card${marcada ? ' is-on' : ''}" role="radio" aria-checked="${marcada}" data-id="${marcada ? actual : p.id}">
        <span class="pk-foto">${img ? `<img src="${img}" alt="" loading="lazy" width="64" height="64">` : ''}</span>
        <span class="pk-texto"><strong>${escapar(p[l].nombre)}</strong><small>${horas} h${precio ? ` · ${precio}` : ''}</small></span>
        <span class="pk-marca" aria-hidden="true"></span>
      </button>${marcada ? duracion + (modoHoraLibre ? '<div id="turnos-hueco"></div>' : '') : ''}`;
    }).join('');

    const eventos = EVENTOS.filter(e => e.fecha >= hoy).map(e => {
      const [y, m, d] = e.fecha.split('-').map(Number);
      const fecha = new Date(y, m - 1, d);
      const mes = new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : 'es-ES', { month: 'short' }).format(fecha).replace('.', '');
      const on = e.id === actual;
      const foto = imagen(e) || ((e.fotos || []).find(f => /\.mp4$/i.test(f)) || '').replace(/\.mp4$/i, '_poster.jpg');
      return `<button type="button" class="pk-evento${on ? ' is-on' : ''}" role="radio" aria-checked="${on}" data-id="${e.id}">
        <span class="pk-foto pk-foto--evento">${foto ? `<img src="${foto}" alt="" loading="lazy" width="48" height="48" onerror="this.remove()">` : ''}<i class="pk-badge"><b>${d}</b> ${mes}</i></span>
        <span class="pk-texto"><strong>${escapar(e[l].nombre)}</strong><small>${d} ${mes} ${y} · ${escapar(Idioma.t('porPersona', formatoPrecio(e.precioPersona)))}</small></span>
        <span class="pk-marca" aria-hidden="true"></span>
      </button>`;
    }).join('');

    const otro = (id, txt) => `<button type="button" class="pk-pill pk-pill--otro${actual === id ? ' is-on' : ''}" role="radio" aria-checked="${actual === id}" data-id="${id}">${escapar(txt)}</button>`;

    // La barra de horas (#turnos) se mueve junto a la duración en las salidas de hora libre: antes de repintar se devuelve a su sitio.
    const turnos = $('#turnos');
    const ref = $('#nota-evento');
    if (turnos && ref && turnos.parentNode !== ref.parentNode) ref.before(turnos);

    caja.innerHTML = `
      <div class="pk-grupo" role="radiogroup" aria-label="${this.tx('grupoSalidas')}">
        <p class="pk-titulo">${this.tx('grupoSalidas')}</p>
        <div class="pk-lista">${tarjetas}</div>
      </div>
      ${eventos ? `<details class="pk-grupo pk-det"${abierto ? ' open' : ''}><summary class="pk-titulo">${this.tx('grupoEventos')}</summary><div class="pk-eventos" role="radiogroup" aria-label="${this.tx('grupoEventos')}">${eventos}</div></details>` : ''}
      <div class="pk-grupo" role="radiogroup" aria-label="${this.tx('grupoOtros')}"><p class="pk-titulo">${this.tx('grupoOtros')}</p><div class="pk-otros">${otro('regalo', this.tx('regalo'))}${otro('personalizado', this.tx('personalizado'))}</div></div>`;
    // Si la salida es de hora libre, la barra de horas va justo debajo de la duración.
    const hueco = $('#turnos-hueco');
    if (hueco && $('#turnos')) hueco.appendChild($('#turnos'));
  },

  // -------------------------------------------------------------------------
  // Disponibilidad
  // -------------------------------------------------------------------------
  claveMes(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  },

  async cargarMes(d, { forzar = false } = {}) {
    const clave = this.claveMes(d);
    const actual = this.meses.get(clave);
    if (!forzar && actual && actual.estado !== 'error') return;

    this.meses.set(clave, { estado: 'cargando', dias: {} });
    this.pintar();

    const ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const url = `${CONFIG.api}/api/disponibilidad?desde=${clave}-01&hasta=${clave}-${String(ultimo).padStart(2, '0')}`;
    const ctrl = new AbortController();
    const temporizador = setTimeout(() => ctrl.abort(), 70000); // Render gratis tarda en despertar
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      this.meses.set(clave, { estado: 'ok', dias: json.dias || {} });
    } catch (err) {
      console.error('Disponibilidad:', err);
      this.meses.set(clave, { estado: 'error', dias: {} });
    } finally {
      clearTimeout(temporizador);
    }
    this.pintar();
  },

  diaDisp(fecha) {
    const mes = this.meses.get(fecha.slice(0, 7));
    return mes && mes.dias[fecha];
  },

  // Horarios de la salida para ese día, cada uno con libre: true/false.
  opcionesDia(fecha, srv = this.servicio()) {
    if (!srv.datos || !fecha) return [];
    if (srv.tipo === 'evento' && srv.datos.fecha !== fecha) return [];
    const dia = this.diaDisp(fecha);
    return Horario.opciones(srv.datos, fecha).map(o => ({
      ...o,
      libre:
        Boolean(dia) &&
        o.turnos.length > 0 &&
        o.turnos.every(t => {
          const evento = dia.eventos && dia.eventos[t];
          return dia[t] === 'libre' && (!evento || evento.id === srv.id);
        })
    }));
  },

  hayHueco(fecha, srv = this.servicio()) {
    return this.opcionesDia(fecha, srv).some(o => o.libre);
  },

  opcionElegida() {
    return this.opcionesDia(this.fecha).find(o => o.valor === this.eleccion && o.libre) || null;
  },

  listaFranjas(turnos) {
    const n = turnos.map(t => Idioma.t('turno', t).toLowerCase());
    return n.length > 1 ? `${n.slice(0, -1).join(', ')} ${this.tx('y')} ${n.at(-1)}` : n[0] || '';
  },

  // -------------------------------------------------------------------------
  // Pintado
  // -------------------------------------------------------------------------
  pintar() {
    if (!this.listo) return;
    this.pintarCalendario();
    this.pintarFormulario();
  },

  pintarCalendario() {
    const d = this.mesVisto;
    const srv = this.servicio();
    const mes = this.meses.get(this.claveMes(d)) || { estado: 'cargando', dias: {} };
    const locale = Idioma.actual === 'en' ? 'en-GB' : 'es-ES';

    const titulo = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
    $('#mes-titulo').textContent = titulo.charAt(0).toUpperCase() + titulo.slice(1);
    const hoy = new Date();
    $('#mes-anterior').disabled = d.getFullYear() === hoy.getFullYear() && d.getMonth() === hoy.getMonth();
    const limite = new Date(hoy.getFullYear(), hoy.getMonth() + 15, 1);
    $('#mes-siguiente').disabled = d >= limite;
    $('#cal-semana').innerHTML = this.tx('semana').map(s => `<span>${s}</span>`).join('');
    $('#cal').classList.toggle('loading', mes.estado === 'cargando');

    const total = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    // En el mes actual no se pintan las semanas que ya han pasado entera.
    let inicio = 1;
    if (d.getFullYear() === hoy.getFullYear() && d.getMonth() === hoy.getMonth()) {
      inicio = Math.max(1, hoy.getDate() - ((hoy.getDay() + 6) % 7));
    }
    const huecos = (new Date(d.getFullYear(), d.getMonth(), inicio).getDay() + 6) % 7;
    const estados = TX[Idioma.actual].estado;
    let html = '<span></span>'.repeat(huecos);
    let algunoUsable = false;

    for (let n = inicio; n <= total; n++) {
      const fecha = `${this.claveMes(d)}-${String(n).padStart(2, '0')}`;
      const dia = this.diaDisp(fecha);
      // En el calendario solo se pintan las franjas que se reservan (el mediodía es hueco entre ambas).
      const est = ['manana', 'tarde'].map(t => (dia ? dia[t] : 'cerrado'));
      const usable = srv.tipo !== 'regalo' && this.hayHueco(fecha, srv);
      if (usable) algunoUsable = true;
      const etiqueta = this.tx('diaAria', formatoFecha(fecha, { weekday: 'long', day: 'numeric', month: 'long' }), ...est.map(e => estados[e]));
      html += `
        <button type="button" class="day${dia && dia.eventos ? ' evento' : ''}${usable ? ' usable' : ''}" data-fecha="${fecha}"${usable && this.marDia(fecha) ? ` data-mar="${this.marDia(fecha).veredicto}"` : ''}
          aria-pressed="${fecha === this.fecha}" aria-label="${escapar(etiqueta)}" ${usable ? '' : 'disabled'}>
          <span class="num">${n}</span>
          ${dia ? `<span class="franjas">${est.map(e => `<i class="${e}"></i>`).join('')}</span>` : ''}
        </button>`;
    }
    $('#cal-dias').innerHTML = html;

    const aviso = $('#cal-aviso');
    aviso.hidden = true;
    if (mes.estado === 'cargando') {
      aviso.textContent = this.tx('cargando');
      aviso.hidden = false;
    } else if (mes.estado === 'error') {
      aviso.innerHTML = `${this.tx('errorCarga')} <a href="${enlaceWhatsApp('Hola, quería reservar una salida en el Centuria.')}" target="_blank" rel="noopener">${this.tx('abrirWa')}</a>`;
      aviso.hidden = false;
    } else if (!algunoUsable && srv.tipo !== 'regalo' && srv.tipo !== 'evento') {
      aviso.textContent = this.tx('mesSinHuecos');
      aviso.hidden = false;
    }
  },

  pintarFormulario() {
    const srv = this.servicio();
    // El bono regalo se compra y se paga en su propia página, no por WhatsApp.
    if (srv.tipo === 'regalo') {
      location.replace('regalo.html');
      return;
    }
    const pago = this.esPago();
    const l = Idioma.actual;

    // Información de la salida elegida
    let info = '';
    if (srv.tipo === 'regalo') info = this.tx('infoRegalo');
    else if (srv.tipo === 'personalizado') info = this.tx('infoPersonalizado');
    else if (srv.tipo === 'evento') {
      info = srv.datos[l].texto + ' ' + this.tx('infoEvento', formatoFecha(srv.datos.fecha, { day: 'numeric', month: 'long', year: 'numeric' }), srv.datos.provisional);
    } else info = srv.datos[l].texto;
    $('#servicio-info').textContent = info;

    $('#bloque-fecha').hidden = srv.tipo === 'regalo';
    // Las notas de franjas (10-14 / 16-20, 2 y 3 h, grupo numeroso) son de las salidas normales:
    // una fecha especial tiene su horario fijo y se comparte con otros grupos.
    $$('.nota-duracion:not(.nota-evento)').forEach(n => { n.hidden = srv.tipo === 'evento'; });
    const notaEv = $('#nota-evento');
    notaEv.hidden = srv.tipo !== 'evento';
    if (srv.tipo === 'evento') notaEv.textContent = this.tx('notaEvento', CONFIG.maxPersonas);
    $('#bloque-pago').hidden = !pago;
    $('#bloque-acepto').hidden = !pago;
    $('#acepto').required = pago;

    // Fecha y turnos
    $('#fecha-elegida').textContent = this.fecha
      ? this.tx('fechaElegida', formatoFecha(this.fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
      : this.tx('sinFecha');

    // Parte del mar de ese día (solo hay previsión a 8 días; ver mar.js)
    const parte = this.fecha ? this.marDia(this.fecha) : null;
    const cajaMar = $('#mar-dia');
    if (cajaMar) {
      cajaMar.hidden = !parte;
      if (parte) cajaMar.innerHTML = `<i class="punto punto--${parte.veredicto}" aria-hidden="true"></i><span><strong>${escapar(Mar.frase(parte))}.</strong> ${this.tx('marNota')}</span>`;
    }

    this.pintarHorarios();

    // Extras: tarjetas (siguen siendo casillas, así el resto del código no cambia),
    // los más pedidos arriba y el resto en bloques plegables.
    const marcados = new Set($$('#extras input:checked').map(i => i.value));
    const abiertos = new Set($$('#extras details[open]').map(d => d.dataset.grupo));
    const T = EXTRAS_TX[l] || EXTRAS_TX.es;
    const esEvento = this.servicio().tipo === 'evento';
    const POPULARES = EXTRAS_POPULARES;
    const disponibles = EXTRAS.filter(x => !(esEvento && x.id === 'snorkel'));
    const tarjeta = x => {
      const chip = x.gratis
        ? `<span class="extra-chip extra-chip--gratis">${T.gratis}</span>`
        : x.precio
          ? `<span class="extra-chip extra-chip--precio">${escapar(x.precio)}</span>`
          : `<span class="extra-chip extra-chip--consultar">${T.consultar}</span>`;
      // Aviso propio del extra (p. ej. «máximo hora y media»), dentro de su tarjeta para que no haya dudas de a qué se refiere.
      const nota = x.aviso && x.id !== 'mascota' ? `<span class="extra-nota">⏱ ${escapar(x.aviso[l])}</span>` : '';
      return `<label class="extra-card"><input type="checkbox" value="${x.id}" ${marcados.has(x.id) ? 'checked' : ''}><span class="extra-ico" aria-hidden="true">${ICONOS_EXTRAS[x.grupo] || ''}</span><span class="extra-nom">${escapar(x[l])}</span>${chip}${nota}</label>`;
    };
    const populares = POPULARES.map(id => disponibles.find(x => x.id === id)).filter(Boolean);
    const bloqueTop = populares.length
      ? `<p class="extras-grupo">${T.populares}</p><div class="extras-rejilla">${populares.map(tarjeta).join('')}</div>`
      : '';
    const grupos = Object.entries(GRUPOS_EXTRAS)
      .map(([grupo, titulo]) => {
        const items = disponibles.filter(x => x.grupo === grupo && !POPULARES.includes(x.id));
        if (!items.length) return '';
        const abierto = abiertos.has(grupo) || items.some(x => marcados.has(x.id));
        return `<details class="extras-bloque" data-grupo="${grupo}" ${abierto ? 'open' : ''}><summary><span class="extra-ico" aria-hidden="true">${ICONOS_EXTRAS[grupo] || ''}</span><span class="extras-bloque-tit">${escapar(grupo === 'gratis' ? T.gratis : titulo[l])}</span><span class="extras-bloque-cuenta" data-cuenta="${grupo}"></span></summary><div class="extras-rejilla">${items.map(tarjeta).join('')}</div></details>`;
      })
      .join('');
    $('#extras').innerHTML = `${bloqueTop}${grupos}<div class="extras-barra" id="extras-barra" hidden></div>`;
    this.pintarAvisosExtras();

    this.pintarResumen();
  },

  // Elección de hora según el tipo de salida, más la línea del día.
  pintarHorarios() {
    const srv = this.servicio();
    const caja = $('#turnos');
    const ops = this.opcionesDia(this.fecha, srv);
    const libres = ops.filter(o => o.libre);
    if (this.eleccion && !libres.some(o => o.valor === this.eleccion)) this.eleccion = '';
    if (!this.eleccion && libres.length === 1 && srv.tipo !== 'personalizado') this.eleccion = libres[0].valor;

    if (!this.fecha || srv.tipo === 'regalo') {
      caja.innerHTML = srv.tipo !== 'regalo' && srv.tipo !== 'evento' && srv.datos && srv.datos.modo === 'inicio'
        ? `<p class="small">${this.tx('horaSinDia')}</p>` : '';
      caja.className = 'horarios';
      return;
    }
    if (!libres.length) {
      caja.className = 'horarios';
      caja.innerHTML = `<p class="small">${this.tx('sinTurnos')}</p>`;
      return;
    }

    const dia = this.diaDisp(this.fecha) || {};
    const modo = srv.tipo === 'evento' ? 'evento' : srv.datos.modo;
    const radio = (o, extra = '') =>
      `<input type="radio" name="horario" value="${o.valor}" ${o.valor === this.eleccion ? 'checked' : ''} ${o.libre ? '' : 'disabled'} ${extra}>`;
    let html = '';

    if (modo === 'turno') {
      // Una tarjeta por franja: nombre, horas de la salida y estado.
      html = `<p class="horarios-titulo">${this.tx('elegirFranja')}</p><div class="franjas-elegir">${ops
        .map(o => {
          const t = o.turnos[0];
          const estado = o.libre ? '' : dia.eventos && dia.eventos[t] && dia[t] === 'libre' ? 'especial' : dia[t] || 'cerrado';
          return `<label class="franja-op">${radio(o)}
            <strong>${Idioma.t('turno', t)}</strong>
            <span>${Horario.rango(o.inicio, o.fin)}</span>
            ${estado ? `<em>${this.tx('franjaEstado')[estado]}</em>` : ''}</label>`;
        })
        .join('')}</div>`;
    } else if (modo === 'inicio') {
      // Rejilla de horas de salida, cada 30 minutos.
      html = `<p class="horarios-titulo">${this.tx('elegirHora')}</p><div class="horas-elegir">${ops
        .map(o => `<label class="hora-op" title="${o.libre ? escapar(this.tx('vueltaA', Horario.bonita(o.fin))) : this.tx('horaNoLibre')}">${radio(o)}<span>${Horario.bonita(o.inicio)}</span></label>`)
        .join('')}</div><p class="small horas-contacto">${this.tx('horaContacto')}</p>`;
    } else {
      // Puesta de sol o fecha especial: la hora viene dada.
      const o = ops[0];
      html = `<div class="hora-fija">${radio(o, 'hidden')}
        <div><span>${this.tx('salida')}</span><strong>${Horario.bonita(o.inicio)}</strong></div>
        <div><span>${this.tx('vuelta')}</span><strong>${Horario.bonita(o.fin)}</strong></div>
        ${modo === 'sol' ? `<p>${this.tx('solSePone', Horario.bonita(Horario.puestaDeSol(this.fecha)))}</p>` : ''}</div>`;
    }

    caja.className = 'horarios';
    caja.innerHTML = html + this.htmlLinea(dia, this.opcionElegida());
  },

  // Línea del día de 8:00 a 22:30 con las tres franjas y, encima, la salida elegida.
  htmlLinea(dia, op) {
    const ini = 8 * 60;
    const fin = 22.5 * 60;
    const pct = m => `${(((Math.min(Math.max(m, ini), fin) - ini) / (fin - ini)) * 100).toFixed(2)}%`;
    const tramos = Object.entries(TURNOS)
      .map(([t, f]) => {
        const [a, b] = Horario.intervalo(f);
        const estado = dia[t] || 'cerrado';
        return `<span class="linea-franja ${estado}" style="left:${pct(a)};width:calc(${pct(b)} - ${pct(a)})" title="${escapar(Idioma.t('turno', t))}: ${escapar(TX[Idioma.actual].estado[estado])}"></span>`;
      })
      .join('');
    const marcas = [8.5, 12.5, 16.5, 21].map(h => `<span class="linea-hora" style="left:${pct(h * 60)}">${Horario.bonita(Horario.aHora(h * 60))}</span>`).join('');
    let salida = '';
    let pie = '';
    if (op) {
      const [a, b] = Horario.intervalo(op);
      salida = `<span class="linea-salida" style="left:${pct(a)};width:calc(${pct(b)} - ${pct(a)})"></span>`;
      pie = `<p class="linea-pie"><strong>${Horario.rango(op.inicio, op.fin)}</strong> · ${escapar(this.tx('ocupaFranjas', this.listaFranjas(op.turnos)))}</p>`;
    }
    return `<div class="linea" aria-hidden="true"><span class="linea-titulo">${this.tx('linea')}</span>
      <div class="linea-pista">${tramos}${salida}</div><div class="linea-horas">${marcas}</div></div>${pie}`;
  },

  // Contador de cada bloque y barra fija con el total de extras.
  pintarBarraExtras() {
    const T = EXTRAS_TX[Idioma.actual] || EXTRAS_TX.es;
    const ids = $$('#extras input:checked').map(i => i.value);
    const elegidos = ids.map(id => EXTRAS.find(x => x.id === id)).filter(Boolean);
    $$('#extras [data-cuenta]').forEach(c => {
      const n = elegidos.filter(x => x.grupo === c.dataset.cuenta && !EXTRAS_POPULARES.includes(x.id)).length;
      c.textContent = n ? `${n} ${n === 1 ? T.elegido : T.elegidos}` : '';
      c.classList.toggle('on', n > 0);
    });
    const barra = $('#extras-barra');
    if (!barra) return;
    const dinero = precioExtras(ids);
    const aConsultar = elegidos.filter(x => !x.gratis && !x.precio).length;
    const partes = [`${elegidos.length} ${elegidos.length === 1 ? T.extra : T.extras}`];
    if (dinero) partes.push(`${dinero} € ${T.efectivo}`);
    if (aConsultar) partes.push(`${aConsultar} ${T.aConsultar}`);
    barra.textContent = partes.join(' · ');
    barra.hidden = !elegidos.length;
  },

  // Avisos de los extras marcados (p. ej. mascota: confirmarlo por WhatsApp).
  pintarAvisosExtras() {
    const l = Idioma.actual;
    this.pintarBarraExtras();
    const marcados = $$('#extras input:checked')
      .map(i => EXTRAS.find(x => x.id === i.value))
      .filter(x => x && x.aviso);
    // Avisos de grupo (agua): una sola vez, debajo de las casillas de ese grupo.
    $$('#extras .aviso-grupo[data-grupo]').forEach(caja => {
      const textos = [...new Set(marcados.filter(x => x.id !== 'mascota' && x.grupo === caja.dataset.grupo).map(x => x.aviso[l]))];
      caja.innerHTML = textos.map(t => `⏱ ${escapar(t)}`).join('<br>');
      caja.hidden = !textos.length;
    });
    // Mascota: aviso con enlace a WhatsApp, debajo de todos los extras.
    const mascota = marcados.find(x => x.id === 'mascota');
    $('#extras-aviso').innerHTML = mascota
      ? `${escapar(mascota.aviso[l])} <a href="${enlaceWhatsApp('Hola, quería reservar una salida en el Centuria y llevar a mi mascota.')}" target="_blank" rel="noopener">(${this.tx('contactarPatron')})</a>`
      : '';
    $('#extras-aviso').hidden = !mascota;
  },

  pintarResumen() {
    const srv = this.servicio();
    const resumen = $('#resumen');
    const boton = $('#enviar');
    if (!this.esPago()) {
      resumen.hidden = true;
      boton.textContent = this.tx('pedirWa');
      $('#nota-envio').textContent = this.tx('notaWa');
      return;
    }
    const personas = Math.min(Math.max(Number($('#personas').value) || 1, 1), CONFIG.maxPersonas);
    const senal = srv.tipo === 'evento' ? personas * CONFIG.senalPorPersona : Math.min(CONFIG.senalFija, precioTotal(srv.datos, personas) || CONFIG.senalFija);
    const precioBase = precioTotal(srv.datos, personas);
    const pct = srv.tipo === 'evento' ? 0 : this.descuentoPct;
    const precio = pct && precioBase ? Math.round(precioBase * (100 - pct) / 100) : precioBase;
    const sinEfectivo = precio >= CONFIG.limiteEfectivo;
    const extras = precio ? precioExtras($$('#extras input:checked').map(i => i.value)) : 0;
    const resto = Math.max(precio - senal, 0) + (sinEfectivo ? 0 : extras);
    const fila = (k, v, clase = '') => `<dt>${this.tx(k)}</dt><dd${clase ? ` class="${clase}"` : ''}>${escapar(v)}</dd>`;
    // En fechas especiales, varios grupos comparten el barco: se enseñan las plazas que quedan.
    const op = this.opcionElegida();
    const dia = this.fecha ? this.diaDisp(this.fecha) : null;
    const evento = srv.tipo === 'evento' && op && dia && dia.eventos ? dia.eventos[op.turnos[0]] : null;
    resumen.hidden = false;
    resumen.innerHTML = `
      <dl>
        ${fila('rSalida', `${this.nombreServicio(srv)} (${srv.datos[Idioma.actual].duracion})`)}
        ${fila('rDia', this.fecha ? formatoFecha(this.fecha, { weekday: 'short', day: 'numeric', month: 'short' }) : '–')}
        ${fila('rTurno', op ? Horario.rango(op.inicio, op.fin) : '–')}
        ${evento ? fila('lPlazas', this.tx('rPlazas', evento.plazasLibres), evento.plazasLibres <= 2 ? 'total' : '') : ''}
        ${fila('rPersonas', String(personas))}
        ${precioBase ? fila('rPrecio', srv.datos.precioPersona ? `${formatoPrecio(precioBase)} (${personas} × ${formatoPrecio(srv.datos.precioPersona)})` : formatoPrecio(precioBase)) : ''}
        ${precio !== precioBase ? fila('rDescuento', `-${formatoPrecio(precioBase - precio)} (${pct} %)`) : ''}
        ${extras ? fila('rExtras', formatoPrecio(extras)) : ''}
        ${extras ? fila('rTotalExtras', formatoPrecio(precio + extras)) : precio !== precioBase ? fila('rTotal', formatoPrecio(precio)) : ''}
        ${fila('rSenal', formatoPrecio(senal), 'total')}
        ${precio ? fila(sinEfectivo ? 'rRestoNoEfectivo' : 'rResto', formatoPrecio(resto)) : ''}
      </dl>
      <p class="small">${this.tx(!precio ? 'rConsultar' : sinEfectivo ? 'rLimite' : 'rIncluye')}</p>`;
    boton.textContent = this.tx('pagar', senal);
    $('#nota-envio').textContent = this.tx('notaPago');
  },

  // -------------------------------------------------------------------------
  // Acciones
  // -------------------------------------------------------------------------
  irAMes(d) {
    this.mesVisto = new Date(d.getFullYear(), d.getMonth(), 1);
    this.pintar();
    this.cargarMes(this.mesVisto);
  },

  alCambiarServicio() {
    const srv = this.servicio();
    this.eleccion = '';
    if (srv.tipo === 'evento') {
      this.fecha = srv.datos.fecha;
      const [y, m] = this.fecha.split('-').map(Number);
      this.irAMes(new Date(y, m - 1, 1));
    } else {
      if (this.fecha && !this.hayHueco(this.fecha, srv)) this.fecha = '';
      this.pintar();
    }
    const url = new URL(location.href);
    url.searchParams.set('servicio', srv.id);
    url.searchParams.delete('cancelado');
    history.replaceState(null, '', url);
  },

  error(msg) {
    const caja = $('#form-error');
    caja.innerHTML = msg;
    caja.hidden = !msg;
    if (msg) caja.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },

  async validarCodigo() {
    const codigo = $('#codigo').value.trim();
    const msg = $('#codigo-msg');
    if (!codigo) {
      msg.textContent = '';
      return;
    }
    try {
      const res = await fetch(`${CONFIG.api}/api/validar-codigo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo })
      });
      const { valido, descuento } = await res.json();
      this.codigoValido = valido;
      this.descuentoPct = valido ? Number(descuento) || 0 : 0;
      msg.textContent = this.tx(valido ? 'codigoOk' : 'codigoKo', this.descuentoPct);
      msg.className = `code-msg ${valido ? 'ok' : 'ko'}`;
      this.pintarResumen();
    } catch {
      msg.textContent = this.tx('eRed');
      msg.className = 'code-msg ko';
    }
  },

  mensajeWhatsApp(srv, personas, nombre, notas) {
    const lineas = [`Hola, soy ${nombre}.`];
    if (srv.tipo === 'regalo') {
      lineas.push(`Quiero un bono regalo para ${personas} persona${personas > 1 ? 's' : ''}.`);
    } else if (srv.tipo === 'salida') {
      lineas.push(`Quería reservar «${srv.datos.es.nombre}» de ${srv.datos.es.duracion} (${formatoPrecio(srv.datos.precio)}) para ${personas} persona${personas > 1 ? 's' : ''}. ¿Hay disponibilidad?`);
      if (this.fecha) {
        const op = this.opcionElegida();
        const hora = op ? ` (${Horario.rango(op.inicio, op.fin)})` : '';
        lineas.push(`Fecha: ${formatoFecha(this.fecha, { weekday: 'long', day: 'numeric', month: 'long' })}${hora}.`);
      }
    } else {
      lineas.push(`Quería proponer un plan a medida para ${personas} persona${personas > 1 ? 's' : ''}.`);
      if (this.fecha) {
        const op = this.opcionElegida();
        const turno = op ? `, ${TURNOS[op.turnos[0]].es.toLowerCase()} (${Horario.rango(op.inicio, op.fin)})` : '';
        lineas.push(`Fecha: ${formatoFecha(this.fecha, { weekday: 'long', day: 'numeric', month: 'long' })}${turno}.`);
      }
    }
    if (notas) lineas.push(notas);
    if (Idioma.actual === 'en') lineas.push('(Escribo desde la web en inglés.)');
    return lineas.join('\n');
  },

  async enviar(e) {
    e.preventDefault();
    this.error('');
    const srv = this.servicio();
    const nombre = $('#nombre').value.trim();
    const personas = Number($('#personas').value);
    const notas = $('#notas').value.trim();

    if (!Number.isInteger(personas) || personas < 1 || personas > CONFIG.maxPersonas) return this.error(this.tx('ePersonas', CONFIG.maxPersonas));
    if (!nombre) return this.error(this.tx('eNombre'));

    if (!this.esPago()) {
      window.open(enlaceWhatsApp(this.mensajeWhatsApp(srv, personas, nombre, notas)), '_blank', 'noopener');
      return;
    }

    if (!this.fecha) return this.error(this.tx('eFecha'));
    if (!this.opcionElegida()) return this.error(this.tx('eTurno'));
    if (!$('#acepto').checked) return this.error(this.tx('eAcepto'));

    const boton = $('#enviar');
    const textoBoton = boton.textContent;
    boton.disabled = true;
    boton.textContent = this.tx('conectando');

    try {
      const res = await fetch(`${CONFIG.api}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servicio: srv.id,
          fecha: this.fecha,
          horario: this.eleccion,
          personas,
          nombre,
          notas,
          extras: $$('#extras input:checked').map(i => EXTRAS.find(x => x.id === i.value).es),
          extrasIds: $$('#extras input:checked').map(i => i.value),
          codigo: $('#codigo').value.trim(),
          aceptaCondiciones: true,
          idioma: Idioma.actual
        })
      });
      const datos = await res.json().catch(() => ({}));
      if (res.ok && datos.url) {
        // Por si vuelve atrás desde Stripe sin pagar: así se suelta el hueco.
        try {
          sessionStorage.setItem('centuria_sesion', datos.sesion || '');
        } catch {
          /* nada */
        }
        location.href = datos.url;
        return;
      }
      if (res.status === 409) {
        // Alguien ha cogido el hueco: recargamos el mes para que se vea.
        this.fecha = '';
        this.eleccion = '';
        this.cargarMes(this.mesVisto, { forzar: true });
      }
      this.error(escapar(datos.error || this.tx('eRed')));
    } catch {
      this.error(`${this.tx('eRed')} <a href="${enlaceWhatsApp('Hola, quería reservar una salida en el Centuria.')}" target="_blank" rel="noopener">${this.tx('abrirWa')}</a>`);
    }
    boton.disabled = false;
    boton.textContent = textoBoton;
  },

  // Previsión del mar para un día, si mar.js está cargado y el día entra en la previsión.
  marDia(fecha) {
    return typeof Mar !== 'undefined' ? Mar.dia(fecha) : null;
  },

  iniciar() {
    if (!$('#reserva')) return;
    if (typeof Mar !== 'undefined') Mar.cargar().then(d => d && this.listo && this.pintar());

    this.pintarSelectorServicio();
    const params = new URLSearchParams(location.search);
    const pedido = params.get('servicio') || params.get('service');
    if (pedido && $(`#servicio option[value="${CSS.escape(pedido)}"]`)) $('#servicio').value = pedido;
    else if ($('#servicio option[value="paseo"]')) $('#servicio').value = 'paseo'; // por defecto, la de 4 h (se paga directamente)
    this.pintarPicker();

    const hoy = new Date();
    this.mesVisto = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const srv = this.servicio();
    if (srv.tipo === 'evento') {
      this.fecha = srv.datos.fecha;
      const [y, m] = this.fecha.split('-').map(Number);
      this.mesVisto = new Date(y, m - 1, 1);
    } else {
      // ?fecha=YYYY-MM-DD (p. ej. desde «Próximo hueco libre» de la portada): ese día ya elegido.
      const fechaPedida = params.get('fecha') || '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(fechaPedida) && fechaPedida >= hoyISO()) {
        this.fecha = fechaPedida;
        const [y, m] = fechaPedida.split('-').map(Number);
        this.mesVisto = new Date(y, m - 1, 1);
      }
    }

    $('#servicio').addEventListener('change', () => { this.alCambiarServicio(); this.pintarPicker(); });
    $('#mes-anterior').addEventListener('click', () => this.irAMes(new Date(this.mesVisto.getFullYear(), this.mesVisto.getMonth() - 1, 1)));
    $('#mes-siguiente').addEventListener('click', () => this.irAMes(new Date(this.mesVisto.getFullYear(), this.mesVisto.getMonth() + 1, 1)));
    $('#cal-dias').addEventListener('click', e => {
      const b = e.target.closest('button[data-fecha]');
      if (!b || b.disabled) return;
      this.fecha = b.dataset.fecha;
      this.eleccion = '';
      this.pintar();
      // En móvil el formulario queda debajo: lo acercamos.
      if (window.matchMedia('(max-width: 1000px)').matches) $('#bloque-fecha').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#turnos').addEventListener('change', e => {
      if (e.target.name === 'horario') {
        this.eleccion = e.target.value;
        this.pintarHorarios();
        this.pintarResumen();
        const marcado = $('#turnos input:checked');
        if (marcado) marcado.focus();
      }
    });
    $('#personas').addEventListener('input', () => this.pintarResumen());
    $('#aplicar-codigo').addEventListener('click', () => this.validarCodigo());
    $('#codigo').addEventListener('input', () => {
      this.codigoValido = false;
      this.descuentoPct = 0;
      $('#codigo-msg').textContent = '';
      this.pintarResumen();
    });
    $('#extras').addEventListener('change', () => { this.pintarAvisosExtras(); this.pintarResumen(); });
    $('#reserva').addEventListener('submit', e => this.enviar(e));

    Idioma.alCambiar.push(() => {
      this.pintarSelectorServicio();
      this.pintar();
    });

    this.listo = true;
    this.pintar();
    this.cargarMes(this.mesVisto).then(() => this.liberarSiVuelve());
  },

  // Si vuelve de Stripe sin pagar, se avisa al backend para soltar el hueco
  // (si no, queda retenido media hora y ni él mismo podría cogerlo).
  async liberarSiVuelve() {
    const params = new URLSearchParams(location.search);
    if (!params.has('cancelado')) return;
    let sesion = '';
    try {
      sesion = sessionStorage.getItem('centuria_sesion') || '';
      sessionStorage.removeItem('centuria_sesion');
    } catch {
      /* nada */
    }
    const url = new URL(location.href);
    url.searchParams.delete('cancelado');
    history.replaceState(null, '', url);
    if (!sesion) return;
    try {
      const res = await fetch(`${CONFIG.api}/api/liberar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sesion })
      });
      const { ok } = await res.json();
      if (!ok) return;
      this.meses.clear();
      await this.cargarMes(this.mesVisto, { forzar: true });
      const aviso = $('#cal-aviso');
      aviso.textContent = this.tx('liberado');
      aviso.hidden = false;
    } catch {
      /* si falla, el hueco se suelta solo en media hora */
    }
  }
};

document.addEventListener('DOMContentLoaded', () => Reservas.iniciar());
