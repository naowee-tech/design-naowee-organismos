/* Selector de fecha (naowee-datepicker) reutilizable: campo + popover con días, meses y años.
   Mismo componente y estilos (forms.css) que el registro público. */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const HOY = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
const svg = (b, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.9}" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const IC = {
  cal: svg('<rect x="3" y="4.5" width="18" height="17" rx="2"/><line x1="3" y1="9.5" x2="21" y2="9.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/>', 1.7),
  chev: svg('<polyline points="6 9 12 15 18 9"/>'), l: svg('<polyline points="15 18 9 12 15 6"/>', 2), r: svg('<polyline points="9 18 15 12 9 6"/>', 2)
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const isoFecha = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const parse = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const fmt = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };

export function dateFieldHtml({ id, label, value, required, error }) {
  return `<div class="naowee-datepicker-field${error ? ' naowee-textfield--error' : ''}" data-datefield="${esc(id)}" id="${esc(id)}">
    <label class="naowee-datepicker-field__label${required ? ' naowee-datepicker-field__label--required' : ''}">${esc(label)}</label>
    <div class="naowee-datepicker-field__input" role="button" tabindex="0" aria-haspopup="dialog">
      <span class="naowee-datepicker-field__icon">${IC.cal}</span>
      <span class="naowee-datepicker-field__value${value ? '' : ' is-placeholder'}">${value ? esc(fmt(value)) : 'DD/MM/AAAA'}</span>
      <span class="naowee-datepicker-field__chevron">${IC.chev}</span>
    </div>${error || ''}</div>`;
}

let cleanup = null;
export function closeDatePicker() {
  document.getElementById('dpDatePop')?.remove();
  document.querySelectorAll('.naowee-datepicker-field--active').forEach((f) => f.classList.remove('naowee-datepicker-field--active'));
  if (cleanup) { cleanup(); cleanup = null; }
}
export function openDatePicker(fieldEl, { value, onPick }) {
  closeDatePicker();
  const sel = parse(value);
  const view = { y: (sel || HOY).getFullYear(), m: (sel || HOY).getMonth(), mode: 'days' };
  const pop = document.createElement('div');
  pop.className = 'naowee-datepicker naowee-datepicker--popover naowee-datepicker--compact';
  pop.id = 'dpDatePop'; pop.style.zIndex = 3000;
  document.body.appendChild(pop);
  fieldEl.classList.add('naowee-datepicker-field--active');
  const trigger = fieldEl.querySelector('.naowee-datepicker-field__input');
  const anchor = () => {
    const r = trigger.getBoundingClientRect(), w = pop.offsetWidth || 290, h = pop.offsetHeight || 330;
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
    const below = window.innerHeight - r.bottom;
    if (below < h + 12 && r.top > below) { pop.style.top = 'auto'; pop.style.bottom = (window.innerHeight - r.top + 6) + 'px'; }
    else { pop.style.bottom = 'auto'; pop.style.top = (r.bottom + 6) + 'px'; }
  };
  const nav = (a, b, la, lb) => `<div class="naowee-datepicker__controls"><button type="button" class="naowee-datepicker__nav" ${a} aria-label="${la}">${IC.l}</button><button type="button" class="naowee-datepicker__nav" ${b} aria-label="${lb}">${IC.r}</button></div>`;
  const days = () => {
    const start = (new Date(view.y, view.m, 1).getDay() + 6) % 7, dim = new Date(view.y, view.m + 1, 0).getDate();
    let cells = ''.padEnd(0);
    for (let i = 0; i < start; i++) cells += '<span class="naowee-datepicker__day naowee-datepicker__day--other-month"></span>';
    for (let d = 1; d <= dim; d++) {
      const dt = new Date(view.y, view.m, d), iso = isoFecha(dt), isSel = sel && isoFecha(sel) === iso, dis = dt > HOY;
      cells += `<button type="button" class="naowee-datepicker__day${isSel ? ' naowee-datepicker__day--selected' : ''}${isoFecha(HOY) === iso && !isSel ? ' naowee-datepicker__day--today' : ''}${dis ? ' naowee-datepicker__day--disabled' : ''}" data-day="${iso}"${dis ? ' disabled' : ''}>${d}</button>`;
    }
    return `<div class="naowee-datepicker__calendar"><div class="naowee-datepicker__header"><button type="button" class="naowee-datepicker__month-selector" data-view="months"><span class="naowee-datepicker__month">${MESES[view.m]} ${view.y}</span><span class="naowee-datepicker__month-chevron">${IC.chev}</span></button>${nav('data-mo="-1"', 'data-mo="1"', 'Mes anterior', 'Mes siguiente')}</div>
      <div class="naowee-datepicker__grid">${DIAS.map((d) => `<span class="naowee-datepicker__weekday">${d}</span>`).join('')}</div><div class="naowee-datepicker__grid">${cells}</div></div>`;
  };
  const months = () => `<div class="naowee-datepicker__calendar"><div class="naowee-datepicker__header"><button type="button" class="naowee-datepicker__month-selector" data-view="years"><span class="naowee-datepicker__month">${view.y}</span><span class="naowee-datepicker__month-chevron">${IC.chev}</span></button>${nav('data-yr="-1"', 'data-yr="1"', 'Año anterior', 'Año siguiente')}</div>
    <div class="naowee-datepicker__month-grid">${MESES.map((mm, i) => `<button type="button" class="naowee-datepicker__month-item${i === view.m ? ' naowee-datepicker__month-item--selected' : ''}" data-month="${i}">${mm.slice(0, 3)}</button>`).join('')}</div></div>`;
  const years = () => {
    const base = view.y - (view.y % 12); let items = '';
    for (let i = 0; i < 12; i++) { const yy = base + i, dis = yy > HOY.getFullYear(); items += `<button type="button" class="naowee-datepicker__month-item${yy === view.y ? ' naowee-datepicker__month-item--selected' : ''}${dis ? ' naowee-datepicker__month-item--disabled' : ''}" data-year="${yy}"${dis ? ' disabled' : ''}>${yy}</button>`; }
    return `<div class="naowee-datepicker__calendar"><div class="naowee-datepicker__header"><span class="naowee-datepicker__month" style="padding:0 10px">${base} – ${base + 11}</span>${nav('data-yp="-12"', 'data-yp="12"', 'Anterior', 'Siguiente')}</div><div class="naowee-datepicker__month-grid">${items}</div></div>`;
  };
  const draw = () => {
    pop.innerHTML = view.mode === 'years' ? years() : view.mode === 'months' ? months() : days();
    pop.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => { closeDatePicker(); onPick(b.dataset.day); }));
    pop.querySelectorAll('[data-mo]').forEach((b) => b.addEventListener('click', () => { view.m += +b.dataset.mo; if (view.m < 0) { view.m = 11; view.y--; } if (view.m > 11) { view.m = 0; view.y++; } draw(); }));
    pop.querySelectorAll('[data-yr]').forEach((b) => b.addEventListener('click', () => { view.y += +b.dataset.yr; draw(); }));
    pop.querySelectorAll('[data-yp]').forEach((b) => b.addEventListener('click', () => { view.y += +b.dataset.yp; draw(); }));
    pop.querySelectorAll('[data-month]').forEach((b) => b.addEventListener('click', () => { view.m = +b.dataset.month; view.mode = 'days'; draw(); }));
    pop.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => { view.y = +b.dataset.year; view.mode = 'months'; draw(); }));
    pop.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { view.mode = b.dataset.view; draw(); }));
    anchor();
  };
  draw();
  requestAnimationFrame(() => pop.classList.add('naowee-datepicker--open'));
  /* Cierre por pointerdown (no click): al navegar mes/año el popover se reconstruye dentro del handler. */
  const onDoc = (e) => { if (!pop.contains(e.target) && !fieldEl.contains(e.target)) closeDatePicker(); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeDatePicker(); } };
  setTimeout(() => document.addEventListener('pointerdown', onDoc), 0);
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('scroll', anchor, true); window.addEventListener('resize', anchor);
  cleanup = () => { document.removeEventListener('pointerdown', onDoc); document.removeEventListener('keydown', onKey, true); window.removeEventListener('scroll', anchor, true); window.removeEventListener('resize', anchor); };
}
