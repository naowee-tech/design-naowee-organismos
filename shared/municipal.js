/* ═══════════════════════════════════════════════════════════════════════
   NAOWEE ORGANISMOS — vistas del Encargado municipal (v1.11.0)
   Réplica de lo que tiene hoy el rol en la plataforma publicada:
   · Jerarquía → Clubes: territorio + contadores (ligas / clubes) + tabla de clubes.
   · Deportistas: lista paginada (deportista, edad, ubicación, estado y club).
   El rol es de consulta: no aprueba. Registra deportistas autodeclarados.
   ═══════════════════════════════════════════════════════════════════════ */
import { organismosDeTerritorio, deportistasDeTerritorio, getOrganismo, getDeportista, edadDe } from './organismos-data.js';
import { TER_MUNICIPAL } from './permissions.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const svg = (b, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const IC = {
  search: svg('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>'),
  eye: svg('<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>'),
  flag: svg('<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>'),
  shield: svg('<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="m9 12 2 2 4-4"/>'),
  chl: svg('<polyline points="15 18 9 12 15 6"/>', 2), chr: svg('<polyline points="9 18 15 12 9 6"/>', 2)
};
const territorio = () => `${TER_MUNICIPAL.depto} · ${TER_MUNICIPAL.municipio}`.toUpperCase();
const ubic = (u) => (u ? `${u.depto} · ${u.ciudad}`.toUpperCase() : '—');

/* Paginador común: «Página [n] de N  < >». */
function pager(page, total) {
  return `<div class="mn-pg">Página <input value="${page}" aria-label="Página actual" readonly> de <b>${total}</b>
    <span class="mn-pg__b"><button type="button" data-pg="-1" aria-label="Anterior"${page <= 1 ? ' disabled' : ''}>${IC.chl}</button><button type="button" data-pg="1" aria-label="Siguiente"${page >= total ? ' disabled' : ''}>${IC.chr}</button></span></div>`;
}

/* ─── Jerarquía → Clubes ─── */
export function montarJerarquiaMunicipal({ detailUrl }) {
  const inner = document.querySelector('.page-inner'); if (!inner) return;
  inner.style.maxWidth = 'none';
  /* La página trae el explorador de columnas de los demás roles: se oculta y se pone esta vista. */
  [...inner.children].forEach((el) => { el.style.display = 'none'; });
  const sec = document.createElement('div'); sec.className = 'mn-view'; inner.appendChild(sec);
  const clubes = organismosDeTerritorio(TER_MUNICIPAL).filter((o) => o.tipo === 'club');
  const ligas = 0;   // el municipio no tiene ligas: sus niveles empiezan en los clubes
  const PAGE = 10; let q = '', page = 1;
  const nDep = (c) => deportistasDeTerritorio(TER_MUNICIPAL).filter((d) => d.clubIds.includes(c.id)).length;

  function draw() {
    const view = clubes.filter((c) => !q || norm(`${c.nombre} ${c.nit}`).includes(norm(q)));
    const total = Math.max(1, Math.ceil(view.length / PAGE)); if (page > total) page = total;
    const rows = view.slice((page - 1) * PAGE, page * PAGE);
    sec.innerHTML = `
      <div class="page-head"><h1 class="page-head__title">Jerarquía del Sistema Nacional del Deporte</h1>
        <p class="page-head__sub">Ves las ligas y los clubes ubicados en tu territorio. Tu rol es de consulta: no apruebas ni sancionas.</p></div>
      <div class="naowee-card mn-terr">
        <div class="mn-terr__h"><div><span class="mn-eyebrow">Tu territorio</span><div class="mn-terr__n">${esc(territorio())}</div></div><span class="mn-chip">Solo lectura</span></div>
        <div class="mn-stats">
          <div class="mn-stat"><div><span class="mn-eyebrow">Ligas</span><strong>${ligas}</strong></div><span class="mn-stat__i mn-stat__i--o">${IC.flag}</span></div>
          <div class="mn-stat"><div><span class="mn-eyebrow">Clubes</span><strong>${clubes.length}</strong></div><span class="mn-stat__i mn-stat__i--b">${IC.shield}</span></div>
        </div></div>
      <div class="naowee-card mn-list">
        <div class="mn-bar"><label class="mn-search">${IC.search}<input id="mnQ" placeholder="Buscar por nombre" aria-label="Buscar por nombre" value="${esc(q)}"></label><span class="mn-count">${view.length} ${view.length === 1 ? 'club' : 'clubes'}</span></div>
        ${rows.length ? `<table class="mn-t"><thead><tr><th>Club</th><th>Estado</th><th>Ubicación</th><th class="mn-r">Acciones</th></tr></thead><tbody>${rows.map((c) => `<tr>
          <td><div class="mn-who"><span class="mn-crest" aria-hidden="true"><svg viewBox="0 0 24 28" width="22" height="26"><path d="M12 1.5 21.5 5v8.5c0 6-4 10.2-9.5 13-5.5-2.8-9.5-7-9.5-13V5z" fill="#b9bcc9" stroke="#8d90a3" stroke-width="1.2"/><path d="M12 4 19 6.6v6.9c0 4.6-3 8-7 10.3-4-2.3-7-5.7-7-10.3V6.6z" fill="#e8472b"/><path d="M12 4v19.8c-4-2.3-7-5.7-7-10.3V6.6z" fill="#c9cbd6"/><path d="M12 8l3 2.5-3 2.5 3 2.5-3 2.5" fill="none" stroke="#fff" stroke-width="1.3"/></svg></span><div><strong>${esc(c.nombre)}</strong><span class="mn-sub">Club · ${esc(c.modalidad || c.deporte)} · NIT ${esc(c.nit)}</span></div></div></td>
          <td><span class="naowee-badge naowee-badge--positive naowee-badge--quiet naowee-badge--small">${esc(c.estado)}</span><span class="mn-sub">${nDep(c)} deportistas</span></td>
          <td>${esc(ubic(c.ubicacion && { depto: c.ubicacion.depto, ciudad: c.ubicacion.ciudad }))}</td>
          <td class="mn-r"><a class="mn-ico" href="${esc(detailUrl(c.id))}" aria-label="Ver detalles de ${esc(c.nombre)}" title="Ver detalles">${IC.eye}</a></td></tr>`).join('')}</tbody></table>`
        : '<div class="mn-empty"><strong>Sin clubes</strong>No hay clubes que coincidan con la búsqueda.</div>'}
        ${pager(page, total)}
      </div>`;
    const i = sec.querySelector('#mnQ');
    i.addEventListener('input', () => { q = i.value; page = 1; const p = i.selectionStart; draw(); const n = sec.querySelector('#mnQ'); n.focus(); n.setSelectionRange(p, p); });
    sec.querySelectorAll('[data-pg]').forEach((b) => b.addEventListener('click', () => { page += Number(b.dataset.pg); draw(); }));
  }
  draw();
}

/* ─── Deportistas ─── */
export function montarDeportistasMunicipal({ root, info }) {
  const inner = root.closest('.page-inner'); if (inner) inner.style.maxWidth = 'none';
  const PAGE = 10; let q = '', page = 1;
  const rows = deportistasDeTerritorio(TER_MUNICIPAL).map((d) => {
    const edad = d.fechaNac ? edadDe(d.fechaNac) : null;
    const club = d.clubIds && d.clubIds.length ? getOrganismo(d.clubIds[0]) : null;
    return { id: d.id, nombre: d.nombre, edad, doc: edad != null && edad < 18 ? 'Documento oculto (menor de edad)' : `${d.tipoDoc} ${d.numDoc}`,
      ubic: d.ubicacion ? ubic(d.ubicacion) : d.depto ? ubic({ depto: d.depto, ciudad: d.ciudad || d.depto }) : club && club.ubicacion ? ubic({ depto: club.ubicacion.depto, ciudad: club.ubicacion.ciudad }) : '—', club };
  }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const ini = (n) => n.split(/\s+/).slice(0, 2).map((w) => (w[0] || '').toUpperCase()).join('');

  function draw() {
    const view = rows.filter((r) => !q || norm(`${r.nombre} ${r.doc}`).includes(norm(q)));
    const total = Math.max(1, Math.ceil(view.length / PAGE)); if (page > total) page = total;
    const pr = view.slice((page - 1) * PAGE, page * PAGE);
    root.innerHTML = `${info}
      <div class="naowee-card mn-list">
        <div class="mn-bar"><label class="mn-search">${IC.search}<input id="mnQ" placeholder="Buscar por nombre" aria-label="Buscar por nombre" value="${esc(q)}"></label><span class="mn-count">${view.length} deportistas</span></div>
        ${pr.length ? `<table class="mn-t"><thead><tr><th>Deportista</th><th>Edad</th><th>Ubicación</th><th>Estado y club</th></tr></thead><tbody>${pr.map((r) => `<tr>
          <td><div class="mn-who"><span class="mn-av">${esc(ini(r.nombre))}</span><div><strong>${esc(r.nombre)}</strong><span class="mn-sub">${esc(r.doc)}</span></div></div></td>
          <td>${r.edad != null ? `${r.edad} años` : '—'}</td><td>${esc(r.ubic)}</td>
          <td>${r.club ? `<span class="naowee-badge naowee-badge--positive naowee-badge--quiet naowee-badge--small">Vinculado</span><span class="mn-sub">${esc(r.club.nombre)}</span>` : '<span class="naowee-badge naowee-badge--neutral naowee-badge--quiet naowee-badge--small">Autodeclarado</span>'}</td></tr>`).join('')}</tbody></table>`
        : '<div class="mn-empty"><strong>Sin deportistas</strong>No hay deportistas que coincidan con la búsqueda.</div>'}
        ${pager(page, total)}
      </div>`;
    const i = root.querySelector('#mnQ');
    i.addEventListener('input', () => { q = i.value; page = 1; const p = i.selectionStart; draw(); const n = root.querySelector('#mnQ'); n.focus(); n.setSelectionRange(p, p); });
    root.querySelectorAll('[data-pg]').forEach((b) => b.addEventListener('click', () => { page += Number(b.dataset.pg); draw(); }));
  }
  draw();
}
