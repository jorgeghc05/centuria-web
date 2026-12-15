'use strict';

/*
 * Después de pagar: enseña el enlace privado a «Tu salida».
 * El backend lo añade a la URL de vuelta de Stripe (pago-exito.html?sesion=…&r=CODIGO).
 */
document.addEventListener('DOMContentLoaded', () => {
  const codigo = new URLSearchParams(location.search).get('r') || '';
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(codigo)) return;
  const url = new URL(`tu-salida.html?r=${encodeURIComponent(codigo)}`, location.href).href;
  const caja = document.getElementById('exito-salida');
  caja.hidden = false;
  document.getElementById('exito-abrir').href = url;

  const texto = () =>
    Idioma.actual === 'en'
      ? `Our boat trip on the Centuria: everything is here (meeting point, what to bring and the sea forecast): ${url}`
      : `Nuestra salida en barco en el Centuria: aquí está todo (punto de encuentro, qué llevar y el parte del mar): ${url}`;
  const wa = document.getElementById('exito-wa');
  const ponerWa = () => (wa.href = `https://wa.me/?text=${encodeURIComponent(texto())}`);
  ponerWa();
  Idioma.alCambiar.push(ponerWa);

  const copiar = document.getElementById('exito-copiar');
  copiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      copiar.textContent = Idioma.actual === 'en' ? EN.exitoPaginaCopiado : 'Enlace copiado';
    } catch {
      window.prompt(copiar.textContent, url);
    }
  });
});
