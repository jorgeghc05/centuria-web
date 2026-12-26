'use strict';

/*
 * Bono regalo: se elige la salida (mismo selector con foto que en reservas), se personaliza y se paga con Stripe.
 * Después de pagar, la misma página (?sesion=…) enseña el bono para imprimir o enviar.
 * Usa Idioma, SALIDAS, formatoPrecio… de app.js y datos.js.
 */
(function () {
  // Misma regla que js/datos.js: en local, el servidor local.
  const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? 'http://localhost:3000'
    : 'https://centuria-backend-xef0.onrender.com';

  // Por si el servidor está dormido (Render gratis) o no responde.
  const RESPALDO = [
    { id: 'paseo', nombre: 'Paseo por la costa', en: 'Coastal trip', horas: 4, precio: 465 },
    { id: 'atardecer', nombre: 'Puesta de sol', en: 'Sunset trip', horas: 3, precio: 385 },
    { id: 'delfines', nombre: 'Avistamiento de delfines', en: 'Dolphin watching', horas: 4, precio: 465 },
    { id: 'pesca', nombre: 'Pesca con el patrón (4 h)', en: 'Fishing with the skipper (4 h)', horas: 4, precio: 465 },
    { id: 'pesca-6h', nombre: 'Pesca con el patrón (6 h)', en: 'Fishing with the skipper (6 h)', horas: 6, precio: 780 },
    { id: 'celebracion', nombre: 'Celebración a bordo (4 h)', en: 'Celebration on board (4 h)', horas: 4, precio: 465 },
    { id: 'celebracion-6h', nombre: 'Celebración a bordo (6 h)', en: 'Celebration on board (6 h)', horas: 6, precio: 780 },
    { id: 'dia', nombre: 'Salida a Maro', en: 'Trip to Maro', horas: 6, precio: 960 }
  ];

  const T = {
    es: {
      titulo: 'Regala una salida en barco',
      intro: 'Elige la salida, paga y recibe el bono al momento. Quien lo recibe escoge el día en los próximos 12 meses.',
      paso1: 'Elige salida', paso2: 'Personalízalo', paso3: 'Paga y recíbelo',
      cancelado: 'Has vuelto sin pagar. No se ha cobrado nada; puedes revisar los datos y probar otra vez.',
      queSalida: 'Salida que regalas', duracion: 'Duración', desde: 'desde',
      labelPara: 'Para quién es', labelDe: 'De parte de', labelMensaje: 'Mensaje (opcional)',
      labelCodigo: 'Código de descuento (opcional)', aplicar: 'Aplicar',
      codigoOk: 'Código aplicado: {p} % de descuento.', codigoMal: 'Ese código no es válido.', codigoRed: 'No se pudo comprobar el código. Inténtalo de nuevo.',
      phPara: 'Ana y Luis', phDe: 'Tu nombre', phMensaje: '¡Feliz aniversario! Que lo disfrutéis.',
      chip1: 'Hasta 8 personas con patrón', chip2: 'IVA, gasolina y amarre incluidos', chip3: 'Fecha abierta · 12 meses',
      acepto: 'He leído y acepto las <a href="condiciones.html" target="_blank">condiciones</a> y la <a href="condiciones.html#privacidad" target="_blank">política de privacidad</a>.',
      pagar: 'Pagar {p} y recibir el bono', pagarSin: 'Pagar y recibir el bono', redirigiendo: 'Abriendo el pago seguro…',
      seguro: 'Pago seguro con tarjeta (Stripe). Recibirás también el justificante por email.',
      vistaTitulo: 'Así quedará tu bono',
      bonoEtq: 'Bono regalo · Salida privada en barco', bonoPara: 'Para', bonoDe: 'De parte de {de}',
      bonoGrupo: 'Hasta {n} personas · {h} h · con patrón', bonoCodigo: 'Código', bonoValido: 'Válido hasta',
      bonoComo: 'Para reservar, escribe por WhatsApp con este código y elige el día con el patrón. Salida desde el Puerto Deportivo El Candado, Málaga.',
      sinNombre: 'Nombre', pendienteCodigo: 'CEN-····-····',
      listoTitulo: 'Tu bono está listo', listoTexto: 'Guárdalo en PDF o mándaselo directamente. Para reservar, quien lo recibe escribe por WhatsApp con el código y elige el día con el patrón.',
      imprimir: 'Guardar PDF / imprimir', compartir: 'Enviar por WhatsApp', copiar: 'Copiar enlace del bono', copiado: '¡Enlace copiado!',
      guardaEnlace: 'Guarda este enlace: desde él puedes volver a ver e imprimir el bono cuando quieras. Para el PDF, en la ventana de impresión elige «Guardar como PDF».',
      whatsapp: '🎁 Te han regalado una salida en barco: {s}. Código {c}, válido hasta el {f}. Aquí tienes el bono: {u}',
      cargando: 'Cargando…', volver: 'Volver',
      eSalida: 'Elige la salida que quieres regalar.', ePara: 'Escribe para quién es el regalo.', eDe: 'Escribe tu nombre.', eAcepto: 'Tienes que aceptar las condiciones.',
      eRed: 'No hemos podido conectar con el servidor. Si es el primer intento del día puede tardar un poco en despertar: vuelve a probar en unos segundos.',
      eNoActivo: 'La compra de bonos aún no está activa en el servidor. Escríbenos por WhatsApp y te lo preparamos.',
      eBono: 'No hemos encontrado este bono. Revisa el enlace o escríbenos por WhatsApp.', ePendiente: 'El pago aún se está confirmando. Recarga la página en unos segundos.',
      estadoCanjeado: 'Este bono ya se ha usado.', estadoCaducado: 'Este bono ha caducado.', estadoAnulado: 'Este bono se anuló y se devolvió el importe.',
      meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
    },
    en: {
      titulo: 'Give a boat trip as a gift',
      intro: 'Choose the trip, pay and get the voucher right away. They pick the day whenever they like within the next 12 months.',
      paso1: 'Choose a trip', paso2: 'Personalise it', paso3: 'Pay and receive it',
      cancelado: 'You came back without paying. Nothing was charged; check the details and try again.',
      queSalida: 'Trip you are giving', duracion: 'Duration', desde: 'from',
      labelPara: 'Who is it for', labelDe: 'From', labelMensaje: 'Message (optional)',
      labelCodigo: 'Discount code (optional)', aplicar: 'Apply',
      codigoOk: 'Code applied: {p}% off.', codigoMal: 'That code is not valid.', codigoRed: 'The code could not be checked. Please try again.',
      phPara: 'Anna and Luke', phDe: 'Your name', phMensaje: 'Happy anniversary! Enjoy it.',
      chip1: 'Up to 8 people with skipper', chip2: 'VAT, fuel and mooring included', chip3: 'Open date · 12 months',
      acepto: 'I have read and accept the <a href="condiciones.html" target="_blank">terms</a> and the <a href="condiciones.html#privacidad" target="_blank">privacy policy</a>.',
      pagar: 'Pay {p} and get the voucher', pagarSin: 'Pay and get the voucher', redirigiendo: 'Opening secure payment…',
      seguro: 'Secure card payment (Stripe). You will also get the receipt by email.',
      vistaTitulo: 'How your voucher will look',
      bonoEtq: 'Gift voucher · Private boat trip', bonoPara: 'For', bonoDe: 'From {de}',
      bonoGrupo: 'Up to {n} people · {h} h · with skipper', bonoCodigo: 'Code', bonoValido: 'Valid until',
      bonoComo: 'To book, send us this code on WhatsApp and choose the day with the skipper. Departure from Puerto Deportivo El Candado, Málaga.',
      sinNombre: 'Name', pendienteCodigo: 'CEN-····-····',
      listoTitulo: 'Your voucher is ready', listoTexto: 'Save it as a PDF or send it straight away. To book, they message us on WhatsApp with the code and choose the day with the skipper.',
      imprimir: 'Save PDF / print', compartir: 'Send on WhatsApp', copiar: 'Copy voucher link', copiado: 'Link copied!',
      guardaEnlace: 'Keep this link: you can come back to view and print the voucher any time. For a PDF, choose "Save as PDF" in the print window.',
      whatsapp: '🎁 You have been given a boat trip: {s}. Code {c}, valid until {f}. Here is the voucher: {u}',
      cargando: 'Loading…', volver: 'Back',
      eSalida: 'Choose the trip you want to give.', ePara: 'Write who the gift is for.', eDe: 'Write your name.', eAcepto: 'You need to accept the terms.',
      eRed: 'We could not reach the server. If it is the first try of the day it can take a moment to wake up: try again in a few seconds.',
      eNoActivo: 'Voucher sales are not active on the server yet. Message us on WhatsApp and we will prepare it for you.',
      eBono: 'We could not find this voucher. Check the link or message us on WhatsApp.', ePendiente: 'The payment is still being confirmed. Reload the page in a few seconds.',
      estadoCanjeado: 'This voucher has already been used.', estadoCaducado: 'This voucher has expired.', estadoAnulado: 'This voucher was cancelled and refunded.',
      meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    }
  };

  const el = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let salidas = RESPALDO.slice();
  let elegida = '';
  let maxPersonas = 8;
  let bonoPagado = null;
  let descuento = { codigo: '', pct: 0 };

  const idioma = () => (typeof Idioma !== 'undefined' && Idioma.actual === 'en' ? 'en' : 'es');
  function t(k, vars) {
    let s = T[idioma()][k] || T.es[k] || k;
    if (vars) Object.keys(vars).forEach(v => { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const euros = n => n.toLocaleString(idioma() === 'en' ? 'en-GB' : 'es-ES') + ' €';
  function fechaLarga(iso) {
    if (!iso) return '';
    const p = iso.split('-').map(Number);
    return idioma() === 'en' ? p[2] + ' ' + t('meses')[p[1] - 1] + ' ' + p[0] : p[2] + ' de ' + t('meses')[p[1] - 1] + ' de ' + p[0];
  }
  function caducaEstimada() {
    const d = new Date(); d.setMonth(d.getMonth() + 12);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  const salidaElegida = () => salidas.find(s => s.id === elegida) || null;
  const precioFinal = s => Math.max(1, Math.round(s.precio * (100 - Math.min(descuento.pct, 100)) / 100));

  // ---------- Selector de salida (mismas tarjetas que en reservas) ----------
  const datosDe = id => (typeof SALIDAS !== 'undefined' ? SALIDAS.find(s => s.id === id) : null) || null;
  const fotoDe = s => { const l = (s && s.fotos) || []; return l.find(f => /\.(jpe?g|png|webp)$/i.test(f) && !/_entera\./.test(f)) || l.find(f => /\.(jpe?g|png|webp)$/i.test(f)) || ''; };

  function grupos() {
    const mapa = new Map();
    salidas.forEach(s => {
      const d = datosDe(s.id);
      const pid = d && d.grupo ? d.grupo : s.id;
      if (!mapa.has(pid)) mapa.set(pid, []);
      mapa.get(pid).push(s);
    });
    const orden = id => { const i = typeof SALIDAS !== 'undefined' ? SALIDAS.findIndex(s => s.id === id) : -1; return i < 0 ? 999 : i; };
    return [...mapa].map(([id, items]) => ({ id, items: items.sort((a, b) => a.horas - b.horas) })).sort((a, b) => orden(a.id) - orden(b.id));
  }

  function pintarPicker() {
    const l = idioma();
    let duracion = '';
    const tarjetas = grupos().map(g => {
      const dp = datosDe(g.id);
      const nombre = dp && dp[l] ? dp[l].nombre : (l === 'en' ? g.items[0].en : g.items[0].nombre);
      const marcada = g.items.some(i => i.id === elegida);
      const foto = fotoDe(dp) || g.items.map(i => fotoDe(datosDe(i.id))).find(Boolean) || ((typeof SALIDAS !== 'undefined' ? SALIDAS : []).filter(x => x.grupo === g.id).map(fotoDe).find(Boolean)) || '';
      const minPrecio = Math.min(...g.items.map(i => i.precio));
      const horas = g.items.map(i => i.horas).join(' · ');
      const sub = `${horas} h · ${g.items.length > 1 ? t('desde') + ' ' : ''}${euros(minPrecio)}`;
      const pills = marcada && g.items.length > 1
        ? `<div class="pk-duracion" role="radiogroup" aria-label="${t('duracion')}"><span class="pk-etq">${t('duracion')}</span>${g.items.map(i =>
          `<button type="button" class="pk-pill${i.id === elegida ? ' is-on' : ''}" role="radio" aria-checked="${i.id === elegida}" data-id="${esc(i.id)}">${i.horas} h · ${euros(i.precio)}</button>`).join('')}</div>`
        : '';
      return `<button type="button" class="pk-card${marcada ? ' is-on' : ''}" role="radio" aria-checked="${marcada}" data-id="${esc(marcada ? elegida : g.items[0].id)}">
        <span class="pk-foto">${foto ? `<img src="${foto}" alt="" loading="lazy" width="64" height="64">` : ''}</span>
        <span class="pk-texto"><strong>${esc(nombre)}</strong><small>${sub}</small></span>
        <span class="pk-marca" aria-hidden="true"></span>
      </button>${pills}`;
    }).join('');
    el('picker').innerHTML = `<p class="pk-titulo">${t('queSalida')}</p><div class="pk-lista" role="radiogroup" aria-label="${t('queSalida')}">${tarjetas}${duracion}</div>`;
  }

  // ---------- El bono ----------
  function htmlBono(d) {
    const nombre = idioma() === 'en' ? d.salidaEn : d.salida;
    return '<article class="bono">' +
      '<div class="foto"><img src="imagenes/logo-centuria.png" alt=""><div class="nom">CENTURIA<small>SEA ADVENTURE · MÁLAGA</small></div></div>' +
      '<div class="datos">' +
        '<span class="etq">' + esc(t('bonoEtq')) + '</span>' +
        '<p class="para">' + esc(t('bonoPara')) + ' ' + esc(d.para || t('sinNombre')) + '</p>' +
        '<div class="que">' + esc(nombre || '') + '<small>' + esc(t('bonoGrupo', { n: maxPersonas, h: d.horas || '–' })) + '</small></div>' +
        (d.mensaje ? '<p class="msj">“' + esc(d.mensaje) + '”</p>' : '') +
        (d.de ? '<p class="de">' + esc(t('bonoDe', { de: d.de })) + '</p>' : '') +
        '<div class="pie"><div class="codigo"><span>' + esc(t('bonoCodigo')) + '</span><strong>' + esc(d.codigo || t('pendienteCodigo')) + '</strong></div>' +
        '<div style="text-align:right"><span>' + esc(t('bonoValido')) + '</span><strong>' + esc(fechaLarga(d.caduca)) + '</strong></div></div>' +
        '<p class="como">' + esc(t('bonoComo')) + '</p>' +
      '</div></article>';
  }

  function actualizar() {
    const s = salidaElegida();
    el('bonoVista').innerHTML = htmlBono({
      salida: s && s.nombre, salidaEn: s && s.en, horas: s && s.horas,
      para: el('para').value.trim(), de: el('de').value.trim(), mensaje: el('mensaje').value.trim(), caduca: caducaEstimada()
    });
    el('cuenta').textContent = el('mensaje').value.length;
    el('pagarTexto').textContent = s ? t('pagar', { p: euros(precioFinal(s)) }) : t('pagarSin');
  }

  function aplicarIdioma() {
    document.querySelectorAll('[data-rg]').forEach(e => { e.innerHTML = t(e.getAttribute('data-rg')); });
    document.querySelectorAll('[data-rg-ph]').forEach(e => { e.placeholder = t(e.getAttribute('data-rg-ph')); });
    if (bonoPagado) pintarPagado(bonoPagado);
    else { pintarPicker(); actualizar(); }
  }

  // ---------- Código de descuento ----------
  function aplicarCodigo() {
    const c = el('codigo').value.trim().toUpperCase();
    descuento = { codigo: '', pct: 0 };
    el('codigoMsg').textContent = '';
    el('codigoMsg').className = 'code-msg';
    if (!c) { actualizar(); return; }
    fetchJSON(API + '/api/validar-codigo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo: c }) }).then(j => {
      if (j.valido) { descuento = { codigo: c, pct: j.descuento }; el('codigoMsg').textContent = t('codigoOk', { p: j.descuento }); el('codigoMsg').className = 'code-msg ok'; }
      else { el('codigoMsg').textContent = t('codigoMal'); el('codigoMsg').className = 'code-msg ko'; }
      actualizar();
    }).catch(() => { el('codigoMsg').textContent = t('codigoRed'); el('codigoMsg').className = 'code-msg ko'; });
  }

  function mostrarError(msg) {
    el('error').textContent = msg;
    el('error').hidden = !msg;
    if (msg) el('error').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function fetchJSON(url, opciones, intentos) {
    intentos = intentos || 1;
    return fetch(url, opciones).then(r => r.json().catch(() => ({})).then(j => { j._status = r.status; return j; })).catch(e => {
      if (intentos > 1) return new Promise(ok => setTimeout(ok, 3000)).then(() => fetchJSON(url, opciones, intentos - 1));
      throw e;
    });
  }

  // ---------- Pagar ----------
  function enviar(ev) {
    ev.preventDefault();
    mostrarError('');
    const s = salidaElegida();
    const para = el('para').value.trim(), de = el('de').value.trim();
    if (!s) return mostrarError(t('eSalida'));
    if (!para) { el('para').focus(); return mostrarError(t('ePara')); }
    if (!de) { el('de').focus(); return mostrarError(t('eDe')); }
    if (!el('acepto').checked) return mostrarError(t('eAcepto'));
    const boton = el('pagar');
    boton.disabled = true;
    el('pagarTexto').textContent = t('redirigiendo');
    fetchJSON(API + '/api/bono/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ servicio: s.id, para, de, mensaje: el('mensaje').value.trim(), codigoDescuento: descuento.codigo || undefined, idioma: idioma(), aceptaCondiciones: true })
    }, 3).then(j => {
      if (j.url) { location.href = j.url; return; }
      throw new Error(j.error || (j._status === 404 ? t('eNoActivo') : t('eRed')));
    }).catch(e => {
      boton.disabled = false;
      actualizar();
      mostrarError(e && e.message && e.message !== 'Failed to fetch' ? e.message : t('eRed'));
    });
  }

  // ---------- Bono ya pagado ----------
  function pintarPagado(d) {
    el('bonoFinal').innerHTML = htmlBono(d);
    const nombre = idioma() === 'en' ? d.salidaEn : d.salida;
    const texto = t('whatsapp', { s: nombre, c: d.codigo, f: fechaLarga(d.caduca), u: location.href });
    el('compartir').href = 'https://wa.me/?text=' + encodeURIComponent(texto);
    const aviso = { canjeado: 'estadoCanjeado', caducado: 'estadoCaducado', anulado: 'estadoAnulado' }[d.estado];
    const existente = document.querySelector('#pagado .rg-aviso');
    if (existente) existente.remove();
    if (aviso) el('bonoFinal').insertAdjacentHTML('beforebegin', '<div class="rg-aviso info no-print">' + esc(t(aviso)) + '</div>');
    document.title = (idioma() === 'en' ? 'Gift voucher ' : 'Bono regalo ') + d.codigo + ' · Centuria';
  }

  function cargarBono(sesion, intentos) {
    fetchJSON(API + '/api/bono?sesion=' + encodeURIComponent(sesion), {}, 3).then(j => {
      if (j._status === 402 && intentos > 0) return setTimeout(() => cargarBono(sesion, intentos - 1), 2500);
      el('cargando').hidden = true;
      if (j._status !== 200) {
        el('errorBonoTexto').textContent = j._status === 402 ? t('ePendiente') : j._status === 404 || j._status === 400 ? t('eBono') : (j.error || t('eRed'));
        el('errorBono').hidden = false;
        return;
      }
      bonoPagado = j;
      maxPersonas = j.maxPersonas || maxPersonas;
      pintarPagado(j);
      el('pagado').hidden = false;
    }).catch(() => {
      el('cargando').hidden = true;
      el('errorBonoTexto').textContent = t('eRed');
      el('errorBono').hidden = false;
    });
  }

  function iniciar() {
    if (params.get('lang') === 'en' && idioma() !== 'en') Idioma.poner('en');
    Idioma.alCambiar.push(aplicarIdioma);

    el('imprimir').addEventListener('click', () => window.print());
    el('copiar').addEventListener('click', () => {
      const hecho = () => { el('copiar').textContent = t('copiado'); setTimeout(() => { el('copiar').textContent = t('copiar'); }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(hecho, () => prompt('', location.href));
      else prompt('', location.href);
    });

    const sesion = params.get('sesion');
    if (sesion) {
      // Tras pagar: el encabezado pasa a «Tu bono está listo».
      document.querySelector('[data-rg="titulo"]').setAttribute('data-rg', 'listoTitulo');
      document.querySelector('[data-rg="intro"]').setAttribute('data-rg', 'listoTexto');
      document.querySelector('.steps').hidden = true;
      aplicarIdioma();
      cargarBono(sesion, 4);
      return;
    }

    const pedido = params.get('servicio');
    elegida = salidas.some(s => s.id === pedido) ? pedido : 'paseo';
    el('picker').addEventListener('click', e => {
      const b = e.target.closest('button[data-id]');
      if (!b) return;
      elegida = b.dataset.id;
      pintarPicker();
      actualizar();
    });
    el('form').addEventListener('submit', enviar);
    el('aplicarCodigo').addEventListener('click', aplicarCodigo);
    el('codigo').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aplicarCodigo(); } });
    el('codigo').addEventListener('input', () => {
      if (descuento.codigo && el('codigo').value.trim().toUpperCase() !== descuento.codigo) { descuento = { codigo: '', pct: 0 }; el('codigoMsg').textContent = ''; actualizar(); }
    });
    el('form').addEventListener('input', actualizar);
    if (params.get('cancelado')) el('avisoCancelado').hidden = false;
    aplicarIdioma();
    el('cargando').hidden = true;
    el('comprar').hidden = false;

    // Precios del servidor (y lo despierta antes de pagar).
    fetchJSON(API + '/api/bono/salidas').then(j => {
      if (j && Array.isArray(j.salidas) && j.salidas.length) {
        salidas = j.salidas;
        if (!salidas.some(s => s.id === elegida)) elegida = salidas[0].id;
        pintarPicker();
        actualizar();
      }
    }).catch(() => {});
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
