'use strict';

/*
 * Página privada «Tu salida» (tu-salida.html?r=CODIGO).
 *
 * El código llega en el enlace que se ve al pagar (pago-exito.html) y que el
 * patrón tiene en la descripción de la reserva en su calendario. Con él, el
 * backend devuelve la reserva y lo que se puede cambiar según los plazos de las
 * condiciones (extras hasta 48 h antes; fecha u hora: libre con más de 72 h,
 * una vez entre 72 y 24 h).
 *
 * El parte del mar viene de Open-Meteo (gratis, sin clave), directamente desde
 * el navegador, para la hora de la salida. Solo hay previsión a 7 días vista.
 */

const TS_TX = {
  es: {
    cargando: 'Cargando tu salida…',
    despertando: 'Despertando el servidor, puede tardar unos segundos…',
    sinCodigo: 'Este enlace está incompleto. Usa el enlace completo que recibiste al pagar o pídeselo al patrón por WhatsApp.',
    noEncontrada: 'No encontramos esta reserva',
    errorRed: 'No se pudo cargar tu salida. Revisa la conexión e inténtalo de nuevo.',
    reintentar: 'Reintentar',
    escribirPatron: 'Escribir al patrón',
    kicker: 'Tu salida en el Centuria',
    hola: n => (n ? `Hola, ${n}` : 'Tu salida'),
    faltan: 'Faltan',
    hoyEs: '¡Es hoy!',
    enCurso: 'Salida en curso',
    pasadaTitulo: 'Esperamos que lo pasarais genial',
    pasadaTexto: 'Si os gustó, una reseña en Google nos ayuda muchísimo: es lo que más mira la gente antes de reservar.',
    dejarResena: 'Dejar una reseña en Google',
    dias: n => `${n} ${n === 1 ? 'día' : 'días'}`,
    horas: n => `${n} h`,
    minutos: n => `${n} min`,
    cambiadaAviso: 'Has hecho cambios desde esta página. El patrón los ve en su calendario.',
    // Resumen
    resumen: 'Tu reserva',
    rFecha: 'Fecha',
    rHorario: 'Salida y vuelta',
    rPersonas: 'Personas',
    rTotal: 'Precio total',
    rExtras: 'Extras',
    rSenal: 'Señal pagada',
    rResto: 'Resto a pagar',
    personas: n => `${n} ${n === 1 ? 'persona' : 'personas'}`,
    restoEfectivo: 'en efectivo en el barco',
    restoBizum: 'por Bizum o transferencia antes de salir',
    aConsultar: 'a confirmar con el patrón',
    calendario: 'Añadir a mi calendario',
    compartir: 'Compartir con el grupo',
    copiar: 'Copiar enlace',
    copiado: 'Enlace copiado',
    whatsapp: 'Escribir al patrón',
    guarda: 'Guarda este enlace: es la llave de tu reserva. Puedes pasárselo a tu grupo para que vean la hora, el punto de encuentro y el parte del mar.',
    compartirTexto: (s, f, h) => `Nuestra salida en barco en el Centuria: ${s}, ${f}${h ? ` a las ${h}` : ''}. Aquí está todo (punto de encuentro, qué llevar y el parte del mar):`,
    // Parte del mar
    mar: 'El mar ese día',
    marCargando: 'Consultando la previsión…',
    marLejos: f => `La previsión del mar aparece 7 días antes de la salida, a partir del ${f}. Vuelve a mirar esos días.`,
    marError: 'Ahora mismo no se puede consultar la previsión. Inténtalo más tarde.',
    marNota: 'Previsión de Open-Meteo para las horas de tu salida. La víspera, el patrón revisa el parte oficial y decide: si el mar no está para salir, te propone otra fecha o te devuelve la señal.',
    viento: 'Viento',
    rachas: v => `rachas de ${Math.round(v * 0.539957)} nudos`,
    olas: 'Olas',
    agua: 'Agua',
    aire: 'Aire',
    veredicto: { calma: 'Mar en calma', buena: 'Buen día de mar', movida: 'Mar movido: lo revisará el patrón' },
    direcciones: ['del norte', 'del noreste', 'de levante', 'del sureste', 'del sur', 'del suroeste', 'de poniente', 'del noroeste'],
    cielo: c =>
      c === 0 ? 'Despejado' : c <= 2 ? 'Poco nuboso' : c === 3 ? 'Nublado' : c <= 48 ? 'Niebla' : c <= 67 ? 'Lluvia' : c <= 77 ? 'Nieve' : c <= 82 ? 'Chubascos' : 'Tormenta',
    // Encuentro
    encuentro: 'Punto de encuentro',
    encuentroTexto: 'Puerto Deportivo El Candado<br>Carretera de Almería (La Araña), 74 · 29018 Málaga',
    llegaAntes: h => `Llega 5 minutos antes${h ? `, sobre las <strong>${h}</strong>` : ''}. El patrón te manda el pantalán exacto por WhatsApp.`,
    comoLlegar: 'Cómo llegar',
    coche: '<strong>En coche:</strong> A-7 o N-340, salida El Candado. Hay aparcamiento alrededor del club.',
    bus: '<strong>En autobús:</strong> líneas 3 y 11 de la EMT desde el centro.',
    // Qué llevar
    llevar: 'Qué llevar',
    llevarModo: {
      sol: 'Una sudadera: a la vuelta, ya de noche, refresca en el mar.',
      delfines: 'Gafas de sol polarizadas: se ve mucho mejor dentro del agua.',
      pesca: 'Gorra y algo de abrigo para primera hora. El material de pesca lo pone el patrón.',
      dia: 'Comida para el día (hay nevera a bordo) y agua de sobra.'
    },
    mareo: 'Si sueles marearte, tómate lo de siempre antes de embarcar.',
    // Extras
    extras: 'Tus extras',
    extrasTexto: f => `Puedes añadir o quitar extras hasta el <strong>${f}</strong>. Se pagan en el barco, no ahora.`,
    extrasCerrados: 'Los extras ya están cerrados (se pueden cambiar hasta 48 h antes). Para algo de última hora, escribe al patrón.',
    extrasNinguno: 'No has pedido extras.',
    guardar: 'Guardar extras',
    guardando: 'Guardando…',
    guardado: 'Extras guardados. El patrón ya los ve en su calendario.',
    gratis: 'gratis',
    // Cambio de fecha
    cambio: 'Cambiar fecha u hora',
    cambioLibre: f => `Puedes moverla gratis hasta el <strong>${f}</strong>. Después, una sola vez hasta 24 horas antes de salir.`,
    cambioUna: f => `Quedan menos de 72 horas: puedes cambiarla <strong>una sola vez</strong>, hasta el ${f}.`,
    cambioNo: {
      evento: 'Las fechas especiales solo se hacen ese día, así que no se pueden mover. Si no podéis venir, escribe al patrón.',
      yaCambiada: 'Ya has usado el cambio de última hora. Si necesitas algo más, escribe al patrón.',
      plazo: 'Quedan menos de 24 horas: para cualquier cambio, escribe al patrón.'
    },
    elegirDia: 'Nuevo día',
    elegirHora: 'Horarios libres ese día',
    buscando: 'Buscando huecos…',
    sinHuecos: 'Ese día no hay hueco para tu salida. Prueba otro.',
    elegirPrimero: 'Elige un día para ver los horarios libres.',
    mover: (f, h) => `Mover mi salida al ${f} a las ${h}`,
    confirmar: 'Pulsa otra vez para confirmar',
    moviendo: 'Moviendo tu reserva…',
    movida: (f, h) => `Hecho: tu salida es ahora el ${f} a las ${h}. El patrón lo ve en su calendario.`,
    sol: 'Puesta de sol'
  },
  en: {
    cargando: 'Loading your trip…',
    despertando: 'Waking the server up, this can take a few seconds…',
    sinCodigo: 'This link is incomplete. Use the full link you got after paying, or ask the skipper for it on WhatsApp.',
    noEncontrada: 'We could not find this booking',
    errorRed: 'Your trip could not be loaded. Check your connection and try again.',
    reintentar: 'Try again',
    escribirPatron: 'Message the skipper',
    kicker: 'Your trip on the Centuria',
    hola: n => (n ? `Hi, ${n}` : 'Your trip'),
    faltan: 'Starts in',
    hoyEs: "It's today!",
    enCurso: 'Trip under way',
    pasadaTitulo: 'We hope you had a great time',
    pasadaTexto: 'If you enjoyed it, a Google review helps us a lot: it is what people check before booking.',
    dejarResena: 'Leave a Google review',
    dias: n => `${n} ${n === 1 ? 'day' : 'days'}`,
    horas: n => `${n} h`,
    minutos: n => `${n} min`,
    cambiadaAviso: 'You have made changes on this page. The skipper sees them in his calendar.',
    resumen: 'Your booking',
    rFecha: 'Date',
    rHorario: 'Out and back',
    rPersonas: 'Guests',
    rTotal: 'Total price',
    rExtras: 'Extras',
    rSenal: 'Deposit paid',
    rResto: 'Left to pay',
    personas: n => `${n} ${n === 1 ? 'guest' : 'guests'}`,
    restoEfectivo: 'in cash on board',
    restoBizum: 'by Bizum or bank transfer before departure',
    aConsultar: 'to be confirmed by the skipper',
    calendario: 'Add to my calendar',
    compartir: 'Share with the group',
    copiar: 'Copy link',
    copiado: 'Link copied',
    whatsapp: 'Message the skipper',
    guarda: 'Keep this link: it is the key to your booking. You can pass it to your group so they see the time, meeting point and sea forecast.',
    compartirTexto: (s, f, h) => `Our boat trip on the Centuria: ${s}, ${f}${h ? ` at ${h}` : ''}. Everything is here (meeting point, what to bring and the sea forecast):`,
    mar: 'The sea that day',
    marCargando: 'Checking the forecast…',
    marLejos: f => `The sea forecast shows up 7 days before the trip, from ${f}. Check back then.`,
    marError: 'The forecast cannot be loaded right now. Try again later.',
    marNota: 'Open-Meteo forecast for the hours of your trip. The evening before, the skipper checks the official forecast and decides: if the sea is not right, he offers you another date or refunds the deposit.',
    viento: 'Wind',
    rachas: v => `gusts of ${Math.round(v * 0.539957)} kn`,
    olas: 'Waves',
    agua: 'Water',
    aire: 'Air',
    veredicto: { calma: 'Calm sea', buena: 'Good day at sea', movida: 'Choppy: the skipper will check' },
    direcciones: ['from the north', 'from the north-east', 'easterly (levante)', 'from the south-east', 'from the south', 'from the south-west', 'westerly (poniente)', 'from the north-west'],
    cielo: c =>
      c === 0 ? 'Clear' : c <= 2 ? 'A few clouds' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Storm',
    encuentro: 'Meeting point',
    encuentroTexto: 'El Candado Marina<br>Carretera de Almería (La Araña), 74 · 29018 Málaga',
    llegaAntes: h => `Please arrive 5 minutes early${h ? `, around <strong>${h}</strong>` : ''}. The skipper sends you the exact pontoon on WhatsApp.`,
    comoLlegar: 'Get directions',
    coche: '<strong>By car:</strong> A-7 or N-340, El Candado exit. There is parking around the club.',
    bus: '<strong>By bus:</strong> EMT lines 3 and 11 from the city centre.',
    llevar: 'What to bring',
    llevarModo: {
      sol: 'A sweatshirt: on the way back, after dark, it gets cooler at sea.',
      delfines: 'Polarised sunglasses: you see much better into the water.',
      pesca: 'A cap and a warm layer for the early start. The skipper brings the fishing gear.',
      dia: 'Food for the day (there is a cool box with ice on board) and plenty of water.'
    },
    mareo: 'If you tend to get seasick, take your usual remedy before boarding.',
    extras: 'Your extras',
    extrasTexto: f => `You can add or remove extras until <strong>${f}</strong>. They are paid on board, not now.`,
    extrasCerrados: 'Extras are now closed (they can be changed up to 48 h before). For anything last-minute, message the skipper.',
    extrasNinguno: 'You have not ordered any extras.',
    guardar: 'Save extras',
    guardando: 'Saving…',
    guardado: 'Extras saved. The skipper can already see them in his calendar.',
    gratis: 'free',
    cambio: 'Change date or time',
    cambioLibre: f => `You can move it for free until <strong>${f}</strong>. After that, once only, up to 24 hours before departure.`,
    cambioUna: f => `Less than 72 hours to go: you can change it <strong>once only</strong>, until ${f}.`,
    cambioNo: {
      evento: 'Special dates only happen on that day, so they cannot be moved. If you cannot make it, message the skipper.',
      yaCambiada: 'You have already used your last-minute change. If you need anything else, message the skipper.',
      plazo: 'Less than 24 hours to go: for any change, message the skipper.'
    },
    elegirDia: 'New day',
    elegirHora: 'Free times that day',
    buscando: 'Looking for free slots…',
    sinHuecos: 'There is no slot for your trip that day. Try another one.',
    elegirPrimero: 'Pick a day to see the free times.',
    mover: (f, h) => `Move my trip to ${f} at ${h}`,
    confirmar: 'Tap again to confirm',
    moviendo: 'Moving your booking…',
    movida: (f, h) => `Done: your trip is now on ${f} at ${h}. The skipper sees it in his calendar.`,
    sol: 'Sunset'
  }
};

// Idioma elegido antes de entrar (se lee ya, porque app.js lo guarda al arrancar la página).
const IDIOMA_PREVIO = (() => {
  try {
    return localStorage.getItem('centuria_idioma');
  } catch {
    return null;
  }
})();

// Punto de la previsión: el puerto (tiempo) y un poco mar adentro (olas y agua).
const PREVISION = { tiempo: { lat: 36.7165, lon: -4.3505 }, mar: { lat: 36.7, lon: -4.35 }, diasVista: 7 };

const TuSalida = {
  codigo: '',
  datos: null,
  mar: null, // { estado: 'ok'|'lejos'|'error', ... }
  opciones: null,
  elegida: null,
  confirmando: false,
  temporizador: null,

  t(clave, ...args) {
    const v = TS_TX[Idioma.actual][clave];
    return typeof v === 'function' ? v(...args) : v;
  },

  raiz() {
    return $('#tu-salida');
  },

  url() {
    return `${location.origin}${location.pathname}?r=${encodeURIComponent(this.codigo)}`;
  },

  // ---------------------------------------------------------------------------
  // Carga
  // ---------------------------------------------------------------------------
  async iniciar() {
    this.codigo = new URLSearchParams(location.search).get('r') || '';
    if (!/^[A-Za-z0-9_-]{20,64}$/.test(this.codigo)) return this.pintarError(this.t('sinCodigo'), false);
    Idioma.alCambiar.push(() => this.pintar());
    await this.cargar(true);
  },

  async cargar(primeraVez = false) {
    if (!this.datos) this.pintarCargando();
    // Render gratis se duerme: si tarda, avisamos de que está despertando.
    const aviso = setTimeout(() => {
      const p = $('[data-cargando]');
      if (p) p.textContent = this.t('despertando');
    }, 4000);
    try {
      const res = await fetch(`${CONFIG.api}/api/mi-reserva/${encodeURIComponent(this.codigo)}`, { cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return this.pintarError(json.error || this.t('errorRed'), res.status !== 404, res.status === 404 ? this.t('noEncontrada') : null);
      this.datos = json;
      // Si quien abre el enlace nunca ha elegido idioma en la web, se usa el de la reserva.
      if (primeraVez && !IDIOMA_PREVIO && json.idioma === 'en' && Idioma.actual !== 'en') Idioma.poner('en');
      else this.pintar();
      this.cargarMar();
    } catch {
      this.pintarError(this.t('errorRed'), true);
    } finally {
      clearTimeout(aviso);
    }
  },

  // ---------------------------------------------------------------------------
  // Utilidades de formato
  // ---------------------------------------------------------------------------
  locale() {
    return Idioma.actual === 'en' ? 'en-GB' : 'es-ES';
  },

  fechaLarga(iso) {
    return formatoFecha(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  },

  fechaCorta(iso) {
    return formatoFecha(iso, { weekday: 'long', day: 'numeric', month: 'long' });
  },

  // Fecha y hora de un instante (ISO) en hora de Madrid: «jueves, 3 de junio, 9:30».
  momento(isoInstante) {
    return new Intl.DateTimeFormat(this.locale(), {
      timeZone: 'Europe/Madrid',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date(isoInstante));
  },

  hora(hhmm) {
    return hhmm ? hhmm.replace(/^0/, '') : '';
  },

  euros(n) {
    return new Intl.NumberFormat(this.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
  },

  salida() {
    const id = this.datos.servicio;
    const s = [...SALIDAS, ...(typeof EVENTOS !== 'undefined' ? EVENTOS : [])].find(x => x.id === id);
    return s || null;
  },

  nombreSalida() {
    const s = this.salida();
    if (!s) return this.datos.servicio;
    const t = s[Idioma.actual];
    // Pesca de 4 u 8 h, celebración de 4 o 6 h: se añade la duración para distinguirlas.
    const tieneVariantes = s.grupo || SALIDAS.some(x => x.grupo === s.id);
    return tieneVariantes && t.duracion ? `${t.nombre} · ${t.duracion}` : t.nombre;
  },

  restarMinutos(hhmm, min) {
    if (!hhmm) return '';
    const [h, m] = hhmm.split(':').map(Number);
    const t = (h * 60 + m - min + 1440) % 1440;
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  },

  cuentaAtras() {
    const d = this.datos;
    const ms = Date.parse(d.inicioISO) - Date.now();
    if (ms <= 0) return null;
    const totalMin = Math.floor(ms / 60000);
    const dias = Math.floor(totalMin / 1440);
    const horas = Math.floor((totalMin % 1440) / 60);
    const minutos = totalMin % 60;
    if (d.fecha === hoyISO()) return { hoy: true, texto: dias || horas ? `${this.t('horas', horas)} ${this.t('minutos', minutos)}` : this.t('minutos', minutos) };
    return { hoy: false, texto: dias ? `${this.t('dias', dias)} ${this.t('horas', horas)}` : `${this.t('horas', horas)} ${this.t('minutos', minutos)}` };
  },

  // ---------------------------------------------------------------------------
  // Pintar
  // ---------------------------------------------------------------------------
  pintarCargando() {
    this.raiz().innerHTML = `
      <div class="page-head wrap ts-head"><p class="migas">${this.t('kicker')}</p><h1>…</h1></div>
      <section class="block ts-block"><div class="wrap ts-layout" aria-busy="true">
        <div class="ts-main">
          <p class="ts-cargando" data-cargando role="status">${this.t('cargando')}</p>
          <span class="esqueleto esqueleto--tarjeta"></span><span class="esqueleto esqueleto--tarjeta"></span>
        </div>
        <aside class="ts-aside"><span class="esqueleto esqueleto--tarjeta" style="height:420px"></span></aside>
      </div></section>`;
  },

  pintarError(mensaje, reintentar, titulo = null) {
    this.raiz().innerHTML = `
      <div class="page-head wrap ts-head"><p class="migas">${this.t('kicker')}</p><h1>${escapar(titulo || this.t('hola', ''))}</h1></div>
      <section class="block"><div class="wrap"><div class="ts-card ts-error" role="alert">
        <p>${escapar(mensaje)}</p>
        <div class="ts-acciones">
          ${reintentar ? `<button type="button" class="btn btn--line" data-reintentar>${this.t('reintentar')}</button>` : ''}
          <a class="btn" href="${enlaceWhatsApp(Idioma.actual === 'en' ? 'Hi, I have a booking on the Centuria and the trip link does not work.' : 'Hola, tengo una reserva en el Centuria y no me funciona el enlace de mi salida.')}" target="_blank" rel="noopener">${this.t('escribirPatron')}</a>
        </div>
      </div></div></section>`;
    const b = $('[data-reintentar]');
    if (b) b.addEventListener('click', () => this.cargar());
  },

  pintar() {
    const d = this.datos;
    if (!d) return;
    const pasada = d.pasada;
    const cuenta = this.cuentaAtras();
    const nombre = this.nombreSalida();
    const horario = d.inicio ? `${this.hora(d.inicio)}${d.fin ? ` – ${this.hora(d.fin)}` : ''}` : '—';

    let chip = '';
    if (pasada) chip = '';
    else if (!cuenta) chip = `<span class="ts-chip ts-chip--vivo">${this.t('enCurso')}</span>`;
    else if (cuenta.hoy) chip = `<span class="ts-chip ts-chip--vivo">${this.t('hoyEs')} · ${cuenta.texto}</span>`;
    else chip = `<span class="ts-chip"><span>${this.t('faltan')}</span> <strong data-cuenta>${cuenta.texto}</strong></span>`;

    this.raiz().innerHTML = `
      <div class="page-head wrap ts-head">
        <p class="migas">${this.t('kicker')}</p>
        <h1>${escapar(this.t('hola', d.nombre))}</h1>
        <p class="lead ts-sub"><strong>${escapar(nombre)}</strong><br>${escapar(this.fechaLarga(d.fecha))} · ${horario}</p>
        <div class="ts-chips">${chip}${d.cambiada ? `<span class="ts-chip ts-chip--suave">✎ ${this.t('cambiadaAviso')}</span>` : ''}</div>
      </div>
      <section class="block ts-block">
        <div class="wrap ts-layout">
          <div class="ts-main">
            ${pasada ? this.htmlPasada() : ''}
            ${pasada ? '' : this.htmlMar()}
            ${this.htmlEncuentro()}
            ${pasada ? '' : this.htmlLlevar()}
            ${this.htmlExtras()}
            ${pasada ? '' : this.htmlCambio()}
          </div>
          <aside class="ts-aside">${this.htmlResumen(horario)}</aside>
        </div>
      </section>`;

    this.activar();
    clearInterval(this.temporizador);
    if (!pasada) {
      this.temporizador = setInterval(() => {
        const c = this.cuentaAtras();
        const el = $('[data-cuenta]');
        if (!c || c.hoy) return this.pintar();
        if (el) el.textContent = c.texto;
      }, 30000);
    }
  },

  htmlPasada() {
    const url = CONFIG.urlEscribirResena || CONFIG.urlGoogleMaps;
    return `
      <article class="ts-card ts-card--destacada">
        <h2>${this.t('pasadaTitulo')}</h2>
        <p>${this.t('pasadaTexto')}</p>
        ${url ? `<a class="btn" href="${url}" target="_blank" rel="noopener">${this.t('dejarResena')}</a>` : ''}
      </article>`;
  },

  htmlResumen(horario) {
    const d = this.datos;
    const extras = d.precio ? precioExtras(d.extras) : 0;
    const sinEfectivo = d.pagoResto === 'bizum';
    const restoNum = d.resto === null ? null : d.resto + (sinEfectivo ? 0 : extras);
    const resto =
      d.resto === null
        ? this.t('aConsultar')
        : `${this.euros(restoNum)} <small>${d.pagoResto === 'bizum' ? this.t('restoBizum') : this.t('restoEfectivo')}</small>`;
    return `
      <div class="plan-ficha ts-ficha">
        <h2 class="ts-ficha-titulo">${this.t('resumen')}</h2>
        <dl>
          <div><dt>${this.t('rFecha')}</dt><dd>${escapar(this.fechaCorta(d.fecha))}</dd></div>
          <div><dt>${this.t('rHorario')}</dt><dd><strong>${horario}</strong></dd></div>
          ${d.personas ? `<div><dt>${this.t('rPersonas')}</dt><dd>${this.t('personas', d.personas)}</dd></div>` : ''}
          ${d.precio ? `<div><dt>${this.t('rTotal')}</dt><dd>${this.euros(d.precio)}</dd></div>` : ''}
          ${extras ? `<div><dt>${this.t('rExtras')}</dt><dd>${this.euros(extras)}</dd></div>` : ''}
          <div><dt>${this.t('rSenal')}</dt><dd>${this.euros(d.senal)}</dd></div>
          <div><dt>${this.t('rResto')}</dt><dd>${resto}</dd></div>
        </dl>
        ${d.pasada ? '' : `<button type="button" class="btn btn--block" data-ics>${this.t('calendario')}</button>`}
        <button type="button" class="btn btn--block" data-compartir>${this.t('compartir')}</button>
        <a class="plan-wa" href="${enlaceWhatsApp(this.mensajePatron())}" target="_blank" rel="noopener">${this.t('whatsapp')} →</a>
        <p class="small">${this.t('guarda')}</p>
        <button type="button" class="ts-copiar" data-copiar>${this.t('copiar')}</button>
      </div>`;
  },

  mensajePatron() {
    const d = this.datos;
    return Idioma.actual === 'en'
      ? `Hi Juan, I'm ${d.nombre}. About my trip "${this.nombreSalida()}" on ${this.fechaCorta(d.fecha)} at ${this.hora(d.inicio)}: `
      : `Hola Juan, soy ${d.nombre}. Te escribo por mi salida «${this.nombreSalida()}» del ${this.fechaCorta(d.fecha)} a las ${this.hora(d.inicio)}: `;
  },

  htmlMar() {
    const d = this.datos;
    const dias = Math.round((Date.parse(`${d.fecha}T12:00:00Z`) - Date.parse(`${hoyISO()}T12:00:00Z`)) / 86400000);
    let cuerpo;
    if (dias > PREVISION.diasVista) {
      const desde = new Date(Date.parse(`${d.fecha}T12:00:00Z`) - PREVISION.diasVista * 86400000).toISOString().slice(0, 10);
      cuerpo = `<p class="ts-nota-mar">${this.t('marLejos', escapar(this.fechaCorta(desde)))}</p>`;
    } else if (!this.mar) cuerpo = `<p class="ts-cargando" role="status">${this.t('marCargando')}</p>`;
    else if (this.mar.estado === 'error') cuerpo = `<p class="ts-nota-mar">${this.t('marError')}</p>`;
    else {
      const m = this.mar;
      const dir = this.t('direcciones')[Math.round(((m.direccion % 360) + 360) % 360 / 45) % 8];
      cuerpo = `
        <p class="ts-veredicto ts-veredicto--${m.veredicto}"><span aria-hidden="true"></span>${this.t('veredicto')[m.veredicto]}${m.cielo !== null ? ` · ${this.t('cielo', m.cielo)}` : ''}</p>
        <div class="ts-metricas">
          <div><span>${this.t('viento')}</span><strong>${Math.round(m.viento * 0.539957)} <small>${Idioma.actual === 'en' ? 'kn' : 'nudos'}</small></strong><em>${dir}${m.rachas ? ` · ${this.t('rachas', m.rachas)}` : ''}</em></div>
          <div><span>${this.t('olas')}</span><strong>${m.olas !== null ? `${m.olas.toLocaleString(this.locale(), { maximumFractionDigits: 1 })} <small>m</small>` : '—'}</strong></div>
          <div><span>${this.t('agua')}</span><strong>${m.agua !== null ? `${m.agua}<small>°C</small>` : '—'}</strong></div>
          <div><span>${this.t('aire')}</span><strong>${m.aire !== null ? `${m.aire}<small>°C</small>` : '—'}</strong></div>
        </div>`;
    }
    return `
      <article class="ts-card" id="ts-mar">
        <h2>${this.t('mar')}</h2>
        ${cuerpo}
        <p class="small ts-nota">${this.t('marNota')}</p>
      </article>`;
  },

  htmlEncuentro() {
    const d = this.datos;
    return `
      <article class="ts-card">
        <h2>${this.t('encuentro')}</h2>
        <p class="ts-direccion">${this.t('encuentroTexto')}</p>
        ${d.pasada ? '' : `<p>${this.t('llegaAntes', this.restarMinutos(d.inicio, 15))}</p>`}
        <ul class="ways">
          <li>${this.t('coche')}</li>
          <li>${this.t('bus')}</li>
        </ul>
        <div class="ts-acciones">
          <a class="btn btn--line" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=Centuria+Sea+Adventure+M%C3%A1laga">${this.t('comoLlegar')}</a>
        </div>
      </article>`;
  },

  htmlLlevar() {
    const s = this.salida();
    const modo = this.datos.servicio === 'delfines' ? 'delfines' : this.datos.servicio === 'dia' ? 'dia' : /^pesca/.test(this.datos.servicio) ? 'pesca' : s && s.modo === 'sol' ? 'sol' : null;
    // Los fuegos son de noche: sin crema solar ni gafas de sol.
    const base = Idioma.t('llevarLista').filter((_, i) => !(this.datos.servicio === 'fuegos-feria-2027' && i === 1));
    const lista = [...base, ...(modo ? [this.t('llevarModo')[modo]] : []), this.t('mareo')];
    return `
      <article class="ts-card">
        <h2>${this.t('llevar')}</h2>
        <ul class="ticks ts-ticks">${lista.map(x => `<li>${escapar(x)}</li>`).join('')}</ul>
      </article>`;
  },

  htmlExtras() {
    const d = this.datos;
    const l = Idioma.actual;
    const elegidos = new Set(d.extras);
    if (!d.extrasEditables) {
      const lista = EXTRAS.filter(x => elegidos.has(x.id));
      return `
        <article class="ts-card">
          <h2>${this.t('extras')}</h2>
          ${lista.length ? `<ul class="ticks ts-ticks">${lista.map(x => `<li>${escapar(x[l])}${x.gratis ? '' : ` <span class="small">(${escapar(x.precio)})</span>`}</li>`).join('')}</ul>` : `<p class="small">${this.t('extrasNinguno')}</p>`}
          ${d.pasada ? '' : `<p class="small ts-nota">${this.t('extrasCerrados')}</p>`}
        </article>`;
    }
    const grupos = Object.entries(GRUPOS_EXTRAS)
      .map(([grupo, titulo]) => {
        const items = EXTRAS.filter(x => x.grupo === grupo)
          .map(x => `<label><input type="checkbox" value="${x.id}" ${elegidos.has(x.id) ? 'checked' : ''}><span>${escapar(x[l])} <span class="small">(${x.gratis ? this.t('gratis') : escapar(x.precio)})</span></span></label>`)
          .join('');
        return `<p class="extras-grupo">${escapar(titulo[l])}</p>${items}`;
      })
      .join('');
    return `
      <article class="ts-card form ts-form">
        <h2>${this.t('extras')}</h2>
        <p class="small">${this.t('extrasTexto', escapar(this.momento(d.extrasHasta)))}</p>
        <div class="checks" id="ts-extras">${grupos}</div>
        <div class="ts-acciones">
          <button type="button" class="btn" data-guardar-extras disabled>${this.t('guardar')}</button>
          <p class="ts-estado" data-estado-extras role="status" aria-live="polite"></p>
        </div>
      </article>`;
  },

  htmlCambio() {
    const d = this.datos;
    let regla;
    if (d.cambio === 'libre') regla = this.t('cambioLibre', escapar(this.momento(d.cambioLibreHasta)));
    else if (d.cambio === 'una') regla = this.t('cambioUna', escapar(this.momento(d.cambioHasta)));
    else regla = this.t('cambioNo')[d.motivoCambio] || this.t('cambioNo').plazo;
    if (d.cambio === 'no') {
      return `
        <article class="ts-card">
          <h2>${this.t('cambio')}</h2>
          <p>${regla}</p>
          <div class="ts-acciones"><a class="btn btn--line" href="${enlaceWhatsApp(this.mensajePatron())}" target="_blank" rel="noopener">${this.t('whatsapp')}</a></div>
        </article>`;
    }
    const max = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
    return `
      <article class="ts-card form ts-form" id="ts-cambio">
        <h2>${this.t('cambio')}</h2>
        <p class="small">${regla}</p>
        <div class="field">
          <label for="ts-fecha">${this.t('elegirDia')}</label>
          <input type="date" id="ts-fecha" min="${d.primerDia}" max="${max}" value="${this.opciones ? this.opciones.fecha : ''}">
        </div>
        <fieldset class="field">
          <legend>${this.t('elegirHora')}</legend>
          <div class="horarios" id="ts-opciones">${this.htmlOpciones()}</div>
        </fieldset>
        <div class="ts-acciones">
          <button type="button" class="btn" data-mover ${this.elegida ? '' : 'disabled'}>${this.textoMover()}</button>
          <p class="ts-estado" data-estado-cambio role="status" aria-live="polite"></p>
        </div>
      </article>`;
  },

  etiquetaOpcion(o) {
    if (TURNOS[o.valor]) return TURNOS[o.valor][Idioma.actual];
    if (o.valor === 'sol') return this.t('sol');
    return this.hora(o.inicio);
  },

  htmlOpciones() {
    if (!this.opciones) return `<p class="small">${this.t('elegirPrimero')}</p>`;
    if (this.opciones.cargando) return `<p class="small" role="status">${this.t('buscando')}</p>`;
    if (this.opciones.error) return `<p class="small ts-error-texto">${escapar(this.opciones.error)}</p>`;
    if (!this.opciones.lista.length) return `<p class="small">${this.t('sinHuecos')}</p>`;
    const clase = this.opciones.lista.some(o => TURNOS[o.valor] || o.valor === 'sol') ? 'franjas-elegir' : 'horas-elegir';
    return `<div class="${clase}">${this.opciones.lista
      .map(o =>
        clase === 'franjas-elegir'
          ? `<label class="franja-op"><input type="radio" name="ts-hora" value="${o.valor}" ${this.elegida === o.valor ? 'checked' : ''}><strong>${escapar(this.etiquetaOpcion(o))}</strong><span>${this.hora(o.inicio)} – ${this.hora(o.fin)}</span></label>`
          : `<label class="hora-op"><input type="radio" name="ts-hora" value="${o.valor}" ${this.elegida === o.valor ? 'checked' : ''}>${this.hora(o.inicio)}</label>`
      )
      .join('')}</div>`;
  },

  textoMover() {
    if (this.confirmando) return this.t('confirmar');
    const o = this.opcionElegida();
    if (!o) return this.t('mover', '…', '…');
    return this.t('mover', this.fechaCorta(this.opciones.fecha), this.hora(o.inicio));
  },

  opcionElegida() {
    if (!this.opciones || !this.opciones.lista || !this.elegida) return null;
    return this.opciones.lista.find(o => o.valor === this.elegida) || null;
  },

  // ---------------------------------------------------------------------------
  // Interacción
  // ---------------------------------------------------------------------------
  activar() {
    const ics = $('[data-ics]');
    if (ics) ics.addEventListener('click', () => this.descargarIcs());
    $('[data-compartir]').addEventListener('click', () => this.compartir());
    $('[data-copiar]').addEventListener('click', e => this.copiar(e.currentTarget));

    const extras = $('#ts-extras');
    if (extras) {
      const boton = $('[data-guardar-extras]');
      extras.addEventListener('change', () => {
        boton.disabled = false;
        $('[data-estado-extras]').textContent = '';
      });
      boton.addEventListener('click', () => this.guardarExtras(boton));
    }

    const fecha = $('#ts-fecha');
    if (fecha) {
      fecha.addEventListener('change', () => this.buscarOpciones(fecha.value));
      $('#ts-opciones').addEventListener('change', e => {
        if (e.target.name !== 'ts-hora') return;
        this.elegida = e.target.value;
        this.confirmando = false;
        const b = $('[data-mover]');
        b.disabled = false;
        b.textContent = this.textoMover();
      });
      $('[data-mover]').addEventListener('click', () => this.mover());
    }
  },

  async guardarExtras(boton) {
    const estado = $('[data-estado-extras]');
    const ids = $$('#ts-extras input:checked').map(i => i.value);
    const extras = ids.map(id => ({ id, nombre: (EXTRAS.find(x => x.id === id) || { es: id }).es }));
    boton.disabled = true;
    estado.className = 'ts-estado';
    estado.textContent = this.t('guardando');
    try {
      const res = await fetch(`${CONFIG.api}/api/mi-reserva/${encodeURIComponent(this.codigo)}/extras`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extras })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || this.t('errorRed'));
      this.datos.extras = json.extras;
      this.datos.cambiada = true;
      estado.className = 'ts-estado ts-estado--ok';
      estado.textContent = this.t('guardado');
    } catch (err) {
      boton.disabled = false;
      estado.className = 'ts-estado ts-estado--ko';
      estado.textContent = err.message;
    }
  },

  async buscarOpciones(fecha) {
    this.elegida = null;
    this.confirmando = false;
    if (!fecha) {
      this.opciones = null;
    } else {
      this.opciones = { fecha, cargando: true };
      this.refrescarOpciones();
      try {
        const res = await fetch(`${CONFIG.api}/api/mi-reserva/${encodeURIComponent(this.codigo)}/opciones?fecha=${fecha}`, { cache: 'no-store' });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || this.t('errorRed'));
        if ($('#ts-fecha') && $('#ts-fecha').value !== fecha) return; // ya eligió otro día
        this.opciones = { fecha, lista: json.opciones || [] };
      } catch (err) {
        this.opciones = { fecha, error: err.message };
      }
    }
    this.refrescarOpciones();
  },

  refrescarOpciones() {
    const cont = $('#ts-opciones');
    if (cont) cont.innerHTML = this.htmlOpciones();
    const b = $('[data-mover]');
    if (b) {
      b.disabled = !this.elegida;
      b.textContent = this.textoMover();
    }
  },

  async mover() {
    const o = this.opcionElegida();
    const boton = $('[data-mover]');
    const estado = $('[data-estado-cambio]');
    if (!o) return;
    if (!this.confirmando) {
      this.confirmando = true;
      boton.textContent = this.textoMover();
      return;
    }
    boton.disabled = true;
    estado.className = 'ts-estado';
    estado.textContent = this.t('moviendo');
    try {
      const res = await fetch(`${CONFIG.api}/api/mi-reserva/${encodeURIComponent(this.codigo)}/cambiar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fecha: this.opciones.fecha, horario: o.valor })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || this.t('errorRed'));
      const aviso = this.t('movida', this.fechaCorta(json.fecha), this.hora(json.inicio));
      this.opciones = null;
      this.elegida = null;
      this.confirmando = false;
      this.mar = null;
      await this.cargar();
      const chips = $('.ts-chips');
      if (chips) chips.insertAdjacentHTML('afterbegin', `<span class="ts-chip ts-chip--ok" role="status">${escapar(aviso)}</span>`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      this.confirmando = false;
      boton.disabled = false;
      boton.textContent = this.textoMover();
      estado.className = 'ts-estado ts-estado--ko';
      estado.textContent = err.message;
      // El hueco pudo ocuparse mientras tanto: volvemos a mirar ese día.
      if (this.opciones) this.buscarOpciones(this.opciones.fecha);
    }
  },

  async compartir() {
    const d = this.datos;
    const texto = this.t('compartirTexto', this.nombreSalida(), this.fechaCorta(d.fecha), this.hora(d.inicio));
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Centuria', text: texto, url: this.url() });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${this.url()}`)}`, '_blank', 'noopener');
  },

  async copiar(boton) {
    try {
      await navigator.clipboard.writeText(this.url());
      boton.textContent = this.t('copiado');
      setTimeout(() => (boton.textContent = this.t('copiar')), 2500);
    } catch {
      window.prompt(this.t('copiar'), this.url());
    }
  },

  descargarIcs() {
    const d = this.datos;
    if (!d.inicio) return;
    const inicio = new Date(d.inicioISO);
    const [hi, mi] = d.inicio.split(':').map(Number);
    const [hf, mf] = (d.fin || d.inicio).split(':').map(Number);
    let duracion = hf * 60 + mf - (hi * 60 + mi);
    if (duracion <= 0) duracion += 1440;
    const fin = new Date(inicio.getTime() + duracion * 60000);
    const utc = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = s => String(s).replace(/[\\,;]/g, m => `\\${m}`).replace(/\n/g, '\\n');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Centuria Sea Adventure//Tu salida//ES',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${this.codigo}@centuria`,
      `DTSTAMP:${utc(new Date())}`,
      `DTSTART:${utc(inicio)}`,
      `DTEND:${utc(fin)}`,
      `SUMMARY:${esc(`Centuria · ${this.nombreSalida()}`)}`,
      `LOCATION:${esc('Puerto Deportivo El Candado, Carretera de Almería (La Araña) 74, 29018 Málaga')}`,
      `DESCRIPTION:${esc(`${this.t('llegaAntes', '').replace(/<[^>]+>/g, '')}\n${this.url()}`)}`,
      `URL:${this.url()}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT24H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(`Centuria · ${this.nombreSalida()}`)}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'centuria-salida.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  },

  // ---------------------------------------------------------------------------
  // Parte del mar (Open-Meteo)
  // ---------------------------------------------------------------------------
  async cargarMar() {
    const d = this.datos;
    if (!d || d.pasada || !d.inicio) return;
    const dias = Math.round((Date.parse(`${d.fecha}T12:00:00Z`) - Date.parse(`${hoyISO()}T12:00:00Z`)) / 86400000);
    if (dias > PREVISION.diasVista || (this.mar && this.mar.fecha === d.fecha)) return;
    const f = d.fecha;
    const comun = `&timezone=Europe%2FMadrid&start_date=${f}&end_date=${f}`;
    try {
      const [tiempo, mar] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PREVISION.tiempo.lat}&longitude=${PREVISION.tiempo.lon}&hourly=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m${comun}`).then(r => (r.ok ? r.json() : Promise.reject(new Error('tiempo')))),
        fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${PREVISION.mar.lat}&longitude=${PREVISION.mar.lon}&hourly=wave_height,sea_surface_temperature${comun}`)
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null)
      ]);
      this.mar = { fecha: f, ...this.resumirMar(tiempo, mar, d.inicio, d.fin) };
    } catch {
      this.mar = { fecha: f, estado: 'error' };
    }
    const tarjeta = $('#ts-mar');
    if (tarjeta && this.datos && this.datos.fecha === f) tarjeta.outerHTML = this.htmlMar();
  },

  // Valores para las horas de la salida: viento y olas, el máximo; aire y agua, a la hora de salir.
  resumirMar(tiempo, mar, inicio, fin) {
    const hIni = Number(inicio.slice(0, 2));
    let hFin = fin ? Number(fin.slice(0, 2)) + (Number(fin.slice(3, 5)) > 0 ? 1 : 0) : hIni + 3;
    if (hFin <= hIni) hFin = 24;
    const tramo = (serie, desde = hIni, hasta = hFin) => (serie || []).slice(desde, hasta).filter(v => v !== null && v !== undefined);
    const max = s => (s.length ? Math.max(...s) : null);
    const th = tiempo.hourly;
    const viento = max(tramo(th.wind_speed_10m));
    if (viento === null) return { estado: 'error' };
    const rachas = max(tramo(th.wind_gusts_10m));
    const mh = mar && mar.hourly;
    const olas = mh ? max(tramo(mh.wave_height)) : null;
    const agua = mh ? tramo(mh.sea_surface_temperature, hIni, hIni + 1)[0] ?? null : null;
    const aire = tramo(th.temperature_2m, hIni, hIni + 1)[0] ?? null;
    const codigos = tramo(th.weather_code);
    const cielo = codigos.length ? Math.max(...codigos) : null;
    let veredicto = 'movida';
    if (viento <= 15 && (olas === null || olas <= 0.4)) veredicto = 'calma';
    else if (viento <= 25 && (olas === null || olas <= 0.8)) veredicto = 'buena';
    return {
      estado: 'ok',
      viento: Math.round(viento),
      rachas: rachas !== null && rachas > viento + 5 ? Math.round(rachas) : null,
      direccion: tramo(th.wind_direction_10m, hIni, hIni + 1)[0] ?? 0,
      olas,
      agua: agua !== null ? Math.round(agua) : null,
      aire: aire !== null ? Math.round(aire) : null,
      cielo,
      veredicto
    };
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // app.js arranca el idioma en su propio DOMContentLoaded (se registró antes que este).
  TuSalida.iniciar();
});
