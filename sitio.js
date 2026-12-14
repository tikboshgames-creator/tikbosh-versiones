// TikBosh — página web: idioma (español / inglés) y el botón de descarga.
//
// El botón de descarga busca solo el instalador de la ÚLTIMA versión publicada en GitHub (la misma de donde
// TikBosh instalado saca sus actualizaciones), así que la página nunca hay que cambiarla al publicar una versión.
'use strict';

// ---------------------------------------------------------------- lo que se puede cambiar
const REPO = 'tikboshgames-creator/tikbosh-versiones'; // dónde se publican las versiones de TikBosh
const DISCORD = ''; // el enlace de invitación del Discord (vacío = «Muy pronto»)

// ---------------------------------------------------------------- idioma
const conTexto = [...document.querySelectorAll('[data-en]')];
for (const el of conTexto) el.dataset.es = el.tagName === 'TITLE' ? el.textContent : el.innerHTML;
let idioma = 'es';
const tr = (es, en) => (idioma === 'en' ? en : es);

function ponerIdioma(i) {
  idioma = i === 'en' ? 'en' : 'es';
  document.documentElement.lang = idioma;
  for (const el of conTexto) {
    const t = idioma === 'en' ? el.dataset.en : el.dataset.es;
    if (el.tagName === 'TITLE') el.textContent = t; else el.innerHTML = t;
  }
  document.getElementById('idioma-texto').textContent = idioma === 'en' ? 'ES' : 'EN';
  pintarDescarga();
  pintarDiscord();
}
function idiomaInicial() {
  const pedido = new URLSearchParams(location.search).get('lang');
  if (pedido === 'es' || pedido === 'en') return pedido;
  try { const g = localStorage.getItem('tikbosh-idioma'); if (g === 'es' || g === 'en') return g; } catch { }
  return /^es\b/i.test(navigator.language || 'es') ? 'es' : 'en';
}
document.getElementById('idioma').addEventListener('click', () => {
  ponerIdioma(idioma === 'en' ? 'es' : 'en');
  try { localStorage.setItem('tikbosh-idioma', idioma); } catch { }
});

// ---------------------------------------------------------------- descarga
// estado: 'buscando' | 'lista' (hay instalador) | 'pronto' (aún no hay versiones) | 'github' (no se pudo preguntar)
let descarga = { estado: 'buscando' };
const PAGINA_VERSIONES = `https://github.com/${REPO}/releases/latest`;
const esMovil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

function pintarDescarga() {
  for (const a of document.querySelectorAll('.js-descargar')) {
    a.classList.toggle('no-listo', descarga.estado === 'pronto');
    if (descarga.estado === 'lista') { a.href = descarga.url; a.removeAttribute('aria-disabled'); }
    else if (descarga.estado === 'github') { a.href = PAGINA_VERSIONES; a.removeAttribute('aria-disabled'); }
    else { a.href = '#instalar'; if (descarga.estado === 'pronto') a.setAttribute('aria-disabled', 'true'); }
  }
  const textos = {
    buscando: [tr('Descargar para Windows', 'Download for Windows'), tr('Gratis · Windows 10 y 11', 'Free · Windows 10 and 11')],
    lista: [tr('Descargar para Windows', 'Download for Windows'),
      tr(`Gratis · Versión ${descarga.version} · ${descarga.mb} MB`, `Free · Version ${descarga.version} · ${descarga.mb} MB`)],
    pronto: [tr('Muy pronto', 'Very soon'), tr('La primera versión sale muy pronto', 'The first version is coming very soon')],
    github: [tr('Descargar para Windows', 'Download for Windows'), tr('Gratis · Windows 10 y 11', 'Free · Windows 10 and 11')],
  }[descarga.estado];
  for (const b of document.querySelectorAll('.js-descargar-texto')) b.textContent = textos[0];
  for (const s of document.querySelectorAll('.js-descargar-detalle')) s.textContent = textos[1];
}
async function buscarInstalador() {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { cache: 'no-cache' });
    if (r.status === 404) { descarga = { estado: 'pronto' }; return; } // todavía no hay ninguna versión publicada
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const v = await r.json();
    const exe = (v.assets || []).find(a => /^TikBosh-Setup-.+\.exe$/i.test(a.name));
    if (!exe) { descarga = { estado: 'pronto' }; return; }
    const version = (exe.name.match(/^TikBosh-Setup-(\d+(?:\.\d+)*)/i) || [])[1] || String(v.tag_name || '').replace(/^v/i, '');
    descarga = { estado: 'lista', url: exe.browser_download_url, version, mb: Math.max(1, Math.round(exe.size / 1048576)) };
  } catch {
    descarga = { estado: 'github' }; // sin respuesta de GitHub: el botón lleva a la página de la versión
  } finally { pintarDescarga(); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('.js-descargar');
  if (a && descarga.estado === 'pronto') e.preventDefault();
});

// ---------------------------------------------------------------- discord
function pintarDiscord() {
  const a = document.getElementById('discord');
  if (!DISCORD) return;
  a.href = DISCORD; a.target = '_blank'; a.rel = 'noopener';
  a.removeAttribute('aria-disabled');
  document.getElementById('discord-texto').textContent = tr('Unirme al Discord', 'Join the Discord');
}
document.getElementById('discord').addEventListener('click', e => { if (!DISCORD) e.preventDefault(); });

// ---------------------------------------------------------------- inicio
document.getElementById('nota-movil').hidden = !esMovil;
ponerIdioma(idiomaInicial());
buscarInstalador();
