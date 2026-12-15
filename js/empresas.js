'use strict';

/*
 * Página de empresas: el formulario de presupuesto compone el mensaje y abre
 * WhatsApp (o el email) con él ya escrito. No se manda nada a ningún servidor.
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-empresas');
  if (!form) return;
  const en = document.documentElement.lang === 'en';
  const error = document.getElementById('emp-error');
  const T = en
    ? { falta: 'Please tell us your name.', asunto: 'Corporate trip quote', hola: 'Hi, I would like a quote for a corporate trip on the Centuria.', empresa: 'Company', nombre: 'Name', personas: 'Guests', fecha: 'Approximate date', duracion: 'Duration', tipo: 'Type', extras: 'Interested in', idea: 'Idea' }
    : { falta: 'Dinos tu nombre, por favor.', asunto: 'Presupuesto salida de empresa', hola: 'Hola, quería pedir presupuesto para una salida de empresa en el Centuria.', empresa: 'Empresa', nombre: 'Nombre', personas: 'Personas', fecha: 'Fecha aproximada', duracion: 'Duración', tipo: 'Tipo', extras: 'Nos interesa', idea: 'Idea' };

  const mensaje = () => {
    const d = new FormData(form);
    const val = k => String(d.get(k) || '').trim();
    const extras = d.getAll('extras').join(', ');
    let fecha = val('fecha');
    if (fecha) fecha = formatoFecha(fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const lineas = [
      T.hola,
      '',
      val('empresa') && `${T.empresa}: ${val('empresa')}`,
      `${T.nombre}: ${val('nombre')}`,
      val('personas') && `${T.personas}: ${val('personas')}`,
      fecha && `${T.fecha}: ${fecha}`,
      `${T.duracion}: ${val('duracion')}`,
      `${T.tipo}: ${val('tipo')}`,
      extras && `${T.extras}: ${extras}`,
      val('mensaje') && `\n${T.idea}: ${val('mensaje')}`
    ];
    return lineas.filter(x => x !== '' && x !== false && x !== undefined).join('\n').replace(/\n{3,}/g, '\n\n');
  };

  const valido = () => {
    const ok = Boolean(form.nombre.value.trim());
    error.hidden = ok;
    error.textContent = ok ? '' : T.falta;
    form.nombre.setAttribute('aria-invalid', String(!ok));
    if (!ok) form.nombre.focus();
    return ok;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!valido()) return;
    window.open(enlaceWhatsApp(mensaje()), '_blank', 'noopener');
  });
  document.getElementById('emp-email').addEventListener('click', () => {
    if (!valido()) return;
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(T.asunto)}&body=${encodeURIComponent(mensaje())}`;
  });
});
