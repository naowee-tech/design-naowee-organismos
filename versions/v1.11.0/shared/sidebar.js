/* ═══════════════════════════════════════════════════════════════
   NAOWEE ORGANISMOS — Shell: sidebar + header (profile-switcher)
   Port de Eventos/demo/shared/sidebar.js, adaptado al módulo Registro
   de Organismos — Jerarquía SUID:
     - 6 roles de la jerarquía SND (Mindeporte · Comité · Federación ·
       Liga · Club · Deportista).
     - Menú por rol. Ítems sin sub-niveles (scaffolding T1).
     - Colapsar sidebar + persistencia localStorage.
     - Drawer off-canvas en mobile (<1024px).
     - Navegación full-page-reload entre roles (NO SPA — decisión Naowee).
     - Cambio de perfil = homeForRole(next) + '?role=' + next.
   ═══════════════════════════════════════════════════════════════ */

import { contextoDe, scopeFor, territorioDe } from './permissions.js';
import { getOrganismo, allOrganismos, solicitudesDeClub, getDeportista } from './organismos-data.js';

const COLLAPSED_KEY = 'naowee-organismos-sidebar-collapsed';

/* ─── Iconos inline (stroke currentColor, paridad shell canónico) ─── */
const ICONS = {
  sitemap:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v4M5 17v-2a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2M12 11v3"/></svg>',
  inbox:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
  upload:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  filePlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="12" x2="12" y2="18"/><line x1="9" y1="15" x2="15" y2="15"/></svg>',
  link:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  chevron:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  check:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  refresh:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
  id:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c0-1.5 1.5-2.2 3-2.2s3 .7 3 2.2"/><line x1="15" y1="10" x2="18" y2="10"/><line x1="15" y1="13" x2="18" y2="13"/></svg>',
  user:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  bell:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/></svg>',
  doc:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  users:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
};
ICONS.user = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
ICONS.doc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><polyline points="14 3 14 8 19 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>';
ICONS.club = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>';
ICONS.cal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>';
ICONS.award = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/></svg>';
ICONS.gear = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
ICONS.bell = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
ICONS.shield = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><polyline points="9 12 11 14 15 10"/></svg>';
ICONS.level = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>';
export function getIcon(name) { return ICONS[name] || ''; }

/* ─── Roles del módulo (6 niveles de la jerarquía SND) ───
   Los datos personales (doc/correo) son ficticios (demo público).
   Cadena demo (hilo conductor): Fed. Patinaje → Liga Patinaje del Valle →
   Club Patín Cali → Valentina Ortiz. */
export const ROLES = {
  MINDEPORTE: {
    code: 'MINDEPORTE', label: 'Admin Mindeporte',
    userName: 'María F. Rojas', userEmail: 'maria.rojas@mindeporte.demo.co',
    userDoc: 'CC 41.234.567', org: 'Ministerio del Deporte', avatar: 'MR',
    color: '#002B5B', short: 'Rectoría del SND · registra comités, ve toda la jerarquía y aprueba federaciones',
    group: 'Rectoría'
  },
  COMITE: {
    code: 'COMITE', label: 'Comité (COC)',
    userName: 'Camilo Duarte', userEmail: 'cduarte@coc.demo.co',
    userDoc: 'CC 79.456.123', org: 'Comité Olímpico Colombiano', avatar: 'CD',
    color: '#d74009', short: 'Cabeza de sector · pre-registra y avala las federaciones de su sector',
    group: 'Cabezas de sector'
  },
  FEDERACION: {
    code: 'FEDERACION', label: 'Federación',
    userName: 'Alberto Herrera', userEmail: 'presidencia@fedepatinaje.demo.co',
    userDoc: 'CC 16.789.234', org: 'Fed. Colombiana de Patinaje', avatar: 'AH',
    color: '#1f78d1', short: 'Aprueba sus ligas · cargue masivo de ligas de su deporte',
    group: 'Organismos'
  },
  LIGA: {
    code: 'LIGA', label: 'Liga',
    userName: 'Sandra Mejía', userEmail: 'direccion@ligapatinajevalle.demo.co',
    userDoc: 'CC 31.567.890', org: 'Liga de Patinaje del Valle', avatar: 'SM',
    color: '#7c3aed', short: 'Aprueba sus clubes · cargue masivo de clubes de su liga',
    group: 'Organismos'
  },
  CLUB: {
    code: 'CLUB', label: 'Club',
    userName: 'Óscar Cardona', userEmail: 'admin@clubpatincali.demo.co',
    userDoc: 'CC 94.321.678', org: 'Club Patín Cali', avatar: 'OC',
    color: '#1f8923', short: 'Confirma la afiliación de sus deportistas',
    group: 'Organismos'
  },
  /* v1.10.0 · la misma persona (Óscar) con un segundo rol dentro del mismo club: solo revisa documentos y ve su perfil. */
  REVISOR_DOC: {
    code: 'REVISOR_DOC', label: 'Revisor de documentos',
    userName: 'Óscar Cardona', userEmail: 'admin@clubpatincali.demo.co',
    userDoc: 'CC 94.321.678', org: 'Club Patín Cali', avatar: 'OC',
    color: '#1f8923', short: 'Revisa los documentos de parentesco de los menores',
    group: 'Organismos', personaId: 'DEP-029'
  },
  DEPORTISTA: {
    code: 'DEPORTISTA', label: 'Deportista',
    userName: 'Valentina Ortiz', userEmail: 'valentina.ortiz@correo.demo.co',
    userDoc: 'CC 1.144.556.778', org: '—', avatar: 'VO',
    color: '#0e7490', short: 'Gestiona su afiliación a un club deportivo',
    group: 'Personas', deportistaId: 'DEP-001'
  },
  /* Ministro (P-01, propuesta): visualizador anclado a la raíz. Consulta todo el SND —jerarquía,
     deportistas, eventos y fichas— sin aprobar, sancionar ni crear nada. Lo crea Naowee. */
  MINISTRO: {
    code: 'MINISTRO', label: 'Ministro (consulta)',
    userName: 'Despacho del Ministro', userEmail: 'despacho@mindeporte.demo.co',
    userDoc: 'Cuenta institucional', org: 'Ministerio del Deporte', avatar: 'DM',
    color: '#334155', short: 'Consulta todo el SND sin aprobar, sancionar ni crear',
    group: 'Rectoría'
  },
  /* Fase 3 · usuario territorial: lo crea el Ministerio; consulta su territorio y registra
     deportistas autodeclarados con club propuesto (P-11, P-12). No aprueba. */
  TERRITORIAL: {
    code: 'TERRITORIAL', label: 'Encargado departamental',
    userName: 'Ana Lucía Valencia', userEmail: 'avalencia@valledelcauca.demo.gov.co',
    userDoc: 'CC 66.912.345', org: 'Valle del Cauca', avatar: 'AV',
    color: '#b45309', short: 'Consulta los organismos y deportistas de su territorio y registra deportistas autodeclarados',
    group: 'Territorio'
  },
  /* v1.11.0 · encargado municipal: el mismo rol territorial anclado a un municipio (en la demo, Arauca).
     Tiene «Mi perfil»; el departamento de su formulario de registro viene asignado y bloqueado. */
  MUNICIPAL: {
    code: 'MUNICIPAL', label: 'Encargado municipal',
    userName: 'Jose María Suarez Arias', userEmail: 'jsuarez@arauca.demo.gov.co',
    userDoc: 'CC 7.541.284', org: 'Arauca (Arauca)', avatar: 'JS',
    color: '#b45309', short: 'Consulta los clubes y deportistas de su municipio y registra deportistas autodeclarados',
    group: 'Territorio'
  },
  /* v1.6.0 · perfil multi-rol: una persona con varias facetas
     (deportista + tutora legal + personal de apoyo) en un solo perfil. */
  PERSONA: {
    code: 'PERSONA', label: 'Persona multi-rol',
    userName: 'Laura Gómez', userEmail: 'laura.gomez@correo.co',
    userDoc: 'CC 1.032.987.456', org: '—', avatar: 'LG',
    color: '#0e7490', short: 'Deportista, tutora legal y entrenadora: un solo perfil',
    group: 'Personas'
  }
};

/* ─── Menú por rol (label + icono + ruta; sin sub-niveles en T1) ───
   La bandeja (bandeja.html) cambia de etiqueta por rol (Bandeja de
   aprobaciones / Mis federaciones / Mis ligas / Mis clubes / Solicitudes
   de deportistas) pero comparte página. */
/* Jerarquía SND con un subítem por nivel: cada uno abre las columnas con ese nivel ya abierto. */
const NIVELES_JERARQUIA = [['comite', 'Comités'], ['federacion', 'Federaciones'], ['liga', 'Ligas'], ['club', 'Clubes'], ['deportista', 'Deportistas']];
/* Cada rol ve los niveles que tiene debajo (Mindeporte, todos); nunca a sí mismo ni a sus ancestros. */
const NIVEL_JERARQUIA_IDX = (n) => NIVELES_JERARQUIA.findIndex(([x]) => x === n);
const NIVEL_PROPIO = { MINDEPORTE: null, MINISTRO: null, COMITE: 'comite', FEDERACION: 'federacion', LIGA: 'liga', CLUB: 'club', DEPORTISTA: 'deportista', TERRITORIAL: 'federacion', MUNICIPAL: 'liga' };
export function nivelesForRole(code) {
  if (code === 'MUNICIPAL') return [{ id: 'club', label: 'Clubes' }];   // el municipio no tiene ligas: solo ve sus clubes
  /* El encargado municipal no tiene ligas en su territorio: sus niveles empiezan en clubes. */
  const nivel = code === 'TERRITORIAL' && (territorioDe(code) || {}).municipio ? 'liga' : NIVEL_PROPIO[code];
  const propio = NIVEL_JERARQUIA_IDX(nivel);
  return NIVELES_JERARQUIA.slice(propio + 1).map(([n, label]) => ({ id: n, label }));
}
const jerarquiaItems = (code) => {
  const hijos = nivelesForRole(code);
  // Con un solo nivel debajo (club → deportistas) no hay jerarquía que explorar: sin entrada (SUV DC-036/038)
  if (hijos.length === 1 && code !== 'MUNICIPAL') return [];
  return [
    { id: 'jerarquia', label: 'Jerarquía SND', icon: 'sitemap', route: 'jerarquia.html' },
    ...hijos.map(({ id, label }) => ({ id: `jerarquia-${id}`, label, icon: 'level', route: `jerarquia.html?nivel=${id}`, child: true }))
  ];
};

const MENU_BY_ROLE = {
  MINDEPORTE: [
    { section: null,        items: jerarquiaItems('MINDEPORTE') },
    { section: 'GESTIÓN',   items: [
        { id: 'bandeja',   label: 'Bandeja de aprobaciones', icon: 'inbox',    route: 'bandeja.html' },
        { id: 'registro',  label: 'Registro de organismo',   icon: 'filePlus', route: 'registro.html' },
        { id: 'usuarios', label: 'Usuarios', icon: 'users', route: 'usuarios.html' }
    ] }
  ],
  COMITE: [
    { section: null,        items: jerarquiaItems('COMITE') },
    { section: 'MI SECTOR', items: [
        { id: 'bandeja',   label: 'Mis federaciones',        icon: 'inbox',    route: 'bandeja.html' },
        { id: 'cargue',    label: 'Cargue masivo',           icon: 'upload',   route: 'cargue.html' }
    ] },
    { section: 'DEPORTISTAS', items: [
        { id: 'deportistas', label: 'Mis deportistas', icon: 'users', route: 'deportistas.html' }
    ] },
    { section: 'MI ORGANISMO', items: [{ id: 'mi-organismo', label: 'Mi organismo', icon: 'id', route: 'organismo-detalle.html' }, { id: 'eventos', label: 'Eventos', icon: 'cal', route: 'organismo-detalle.html?tab=eventos' }, { id: 'usuarios', label: 'Usuarios', icon: 'users', route: 'usuarios.html' }] }
  ],
  FEDERACION: [
    { section: null,        items: jerarquiaItems('FEDERACION') },
    { section: 'MIS LIGAS', items: [
        { id: 'bandeja',   label: 'Mis ligas',               icon: 'inbox',    route: 'bandeja.html' },
        { id: 'cargue',    label: 'Cargue masivo',           icon: 'upload',   route: 'cargue.html' }
    ] },
    { section: 'DEPORTISTAS', items: [
        { id: 'deportistas', label: 'Mis deportistas', icon: 'users', route: 'deportistas.html' }
    ] },
    { section: 'MI ORGANISMO', items: [{ id: 'mi-organismo', label: 'Mi organismo', icon: 'id', route: 'organismo-detalle.html' }, { id: 'eventos', label: 'Eventos', icon: 'cal', route: 'organismo-detalle.html?tab=eventos' }, { id: 'usuarios', label: 'Usuarios', icon: 'users', route: 'usuarios.html' }] }
  ],
  LIGA: [
    { section: null,          items: jerarquiaItems('LIGA') },
    { section: 'MIS CLUBES',  items: [
        { id: 'bandeja',   label: 'Mis clubes',              icon: 'inbox',    route: 'bandeja.html' },
        { id: 'cargue',    label: 'Cargue masivo',           icon: 'upload',   route: 'cargue.html' }
    ] },
    { section: 'DEPORTISTAS', items: [
        { id: 'deportistas', label: 'Mis deportistas', icon: 'users', route: 'deportistas.html' }
    ] },
    { section: 'MI ORGANISMO', items: [{ id: 'mi-organismo', label: 'Mi organismo', icon: 'id', route: 'organismo-detalle.html' }, { id: 'eventos', label: 'Eventos', icon: 'cal', route: 'organismo-detalle.html?tab=eventos' }, { id: 'usuarios', label: 'Usuarios', icon: 'users', route: 'usuarios.html' }] }
  ],
  CLUB: [
    { section: null,          items: jerarquiaItems('CLUB') },
    /* «Mis deportistas» (ORG-09) primero: es el plantel ya afiliado — el
       estado permanente del club. La bandeja es el trabajo pendiente. */
    { section: 'DEPORTISTAS', items: [
        { id: 'deportistas', label: 'Mis deportistas',            icon: 'users', route: 'deportistas.html' },
        { id: 'bandeja',     label: 'Solicitudes de deportistas', icon: 'inbox', route: 'bandeja.html' },
        { id: 'documentos',  label: 'Revisión documental',        icon: 'checkCircle', route: 'documentos.html' }
    ] },
    { section: 'MI ORGANISMO', items: [{ id: 'mi-organismo', label: 'Mi organismo', icon: 'id', route: 'organismo-detalle.html' }, { id: 'eventos', label: 'Eventos', icon: 'cal', route: 'organismo-detalle.html?tab=eventos' }, { id: 'usuarios', label: 'Usuarios', icon: 'users', route: 'usuarios.html' }] }
  ],
  /* Fase 2: el perfil multi-rol es la ficha única de la persona; el carné sigue en afiliacion.html. */
  REVISOR_DOC: [
    { section: null,          items: [
        { id: 'documentos', label: 'Revisión documental', icon: 'checkCircle', route: 'documentos.html' },
        { id: 'perfil',     label: 'Mi perfil',           icon: 'user',        route: 'perfil.html?persona=DEP-029' }
    ] }
  ],
  DEPORTISTA: [
    { section: null,          items: [
        { id: 'perfil', label: 'Mi perfil',     icon: 'user', route: 'perfil.html' },
        { id: 'carne',  label: 'Carné digital', icon: 'id',   route: 'afiliacion.html?sec=carne' }
    ] }
  ],
  PERSONA: [
    { section: null,          items: [{ id: 'perfil',     label: 'Mi perfil',            icon: 'user',     route: 'perfil.html' }] }
  ],
  MINISTRO: [
    { section: null,          items: jerarquiaItems('MINISTRO') },
    { section: 'CONSULTA',    items: [
        { id: 'deportistas', label: 'Deportistas', icon: 'users', route: 'deportistas.html' }
    ] }
  ],
  MUNICIPAL: [
    { section: null,          items: [{ id: 'perfil', label: 'Mi perfil', icon: 'user', route: 'perfil.html?persona=DEP-032' }, ...jerarquiaItems('MUNICIPAL')] },
    { section: 'MI TERRITORIO', items: [
        { id: 'deportistas', label: 'Deportistas', icon: 'users', route: 'deportistas.html' }
    ] }
  ],
  TERRITORIAL: [
    { section: null,          items: jerarquiaItems('TERRITORIAL') },
    { section: 'MI TERRITORIO', items: [
        { id: 'deportistas', label: 'Deportistas', icon: 'users', route: 'deportistas.html' }
    ] }
  ]
};

/* ─── Personas con varios organismos (P-15) ───
   Los contextos son de la PERSONA, no del rol: cada uno es { role, org } y al cambiar de
   uno a otro cambian el rol, el menú y la jurisdicción. Sandra administra dos ligas y la
   federación de la que cuelga una de ellas (caso de P-24: no decide sobre lo que también
   administra). La persona viaja con ?como= y queda en la sesión; «Cambiar perfil» la limpia. */
export const PERSONAS = {
  sandra: {
    userName: 'Sandra Mejía', userEmail: 'sandra.mejia@correo.demo.co', userDoc: 'CC 31.567.890', avatar: 'SM',
    contextos: [{ role: 'LIGA', org: 'LIG-001' }, { role: 'LIGA', org: 'LIG-006' }, { role: 'FEDERACION', org: 'FED-040' }]
  }
};
const PERSONA_KEY = 'naowee-organismos-persona';
const PERSONA_POR_ROL = { LIGA: 'sandra' };   // la persona que ve por defecto el rol Liga de la demo
export function personaDe(roleCode) {
  let id = null;
  try {
    id = new URLSearchParams(window.location.search).get('como');
    /* ?como=org: «entrar como» un organismo puntual (solo demo), sin la persona por defecto del rol. */
    if (id && (PERSONAS[id] || id === 'org')) sessionStorage.setItem(PERSONA_KEY, id);
    else id = sessionStorage.getItem(PERSONA_KEY);
  } catch (_) {}
  if (id === 'org') return null;
  if (!PERSONAS[id]) id = PERSONA_POR_ROL[roleCode] || null;
  const p = PERSONAS[id];
  return p && p.contextos.some((c) => c.role === roleCode) ? { id, ...p } : null;
}

/* Identidad por defecto de cada rol (antes de aplicar persona o contexto), para el cambio de perfil. */
const ROLE_DEFAULT = Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, { userName: r.userName, org: r.org }]));

/* La persona y el organismo del contexto activo reemplazan a los de la ficha del rol. */
(function aplicarContexto() {
  try {
    const code = new URLSearchParams(window.location.search).get('role');
    if (!ROLES[code]) return;
    const p = personaDe(code);
    if (p) Object.assign(ROLES[code], { userName: p.userName, userEmail: p.userEmail, userDoc: p.userDoc, avatar: p.avatar, persona: p.id, contextos: p.contextos });
    const org = getOrganismo(scopeFor(code));
    if (org && contextoDe(code)) ROLES[code].org = org.nombre;
    /* Una persona recién registrada (o cualquiera de la demo) entra a su propio perfil con ?persona=. */
    const pid = new URLSearchParams(window.location.search).get('persona');
    const per = ['PERSONA', 'DEPORTISTA'].includes(code) && pid && pid !== 'laura' && pid !== 'ajena' ? getDeportista(pid) : null;
    if (per && !per.tutorId) Object.assign(ROLES[code], { userName: per.nombre, userEmail: per.correo || '', userDoc: `${per.tipoDoc} ${per.numDoc}`,
      avatar: per.nombre.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(), label: per.esDeportista === false ? (per.rolTutor ? 'Tutor legal' : 'Personal deportivo') : 'Deportista' });
    const terr = territorioDe(code);
    if (terr) Object.assign(ROLES[code], { org: terr.municipio ? `${terr.municipio} (${terr.depto})` : terr.depto, label: terr.municipio ? 'Encargado municipal' : 'Encargado departamental' });
    /* Solo demo: «entrar como» otro organismo del mismo nivel. Su administrador es el representante legal. */
    if (!p && org && contextoDe(code) && org.repLegal && org.repLegal.nombre) {
      const nombre = `${org.repLegal.nombre} ${org.repLegal.apellido || ''}`.trim();
      Object.assign(ROLES[code], { userName: nombre, userEmail: org.repLegal.correo || '', userDoc: `${org.repLegal.tipoDoc || 'CC'} ${org.repLegal.numDoc || ''}`,
        avatar: nombre.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() });
    }
  } catch (_) {}
})();

export function getRoleFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('role');
  return ROLES[code] ? code : 'MINDEPORTE';
}
/* Organismo que no está Activo (Preinscrito, En revisión, devuelto, suspendido o cancelado): su
   administrador no opera (no aprueba, no carga, no confirma afiliaciones); solo ve «Mi organismo». */
const ROLES_ORGANISMO = ['COMITE', 'FEDERACION', 'LIGA', 'CLUB'];
export function organismoNoActivo(code) {
  if (!ROLES_ORGANISMO.includes(code)) return null;
  const o = getOrganismo(scopeFor(code));
  return o && o.estado !== 'Activo' ? o : null;
}
const MENU_NO_ACTIVO = [{ section: null, items: [{ id: 'mi-organismo', label: 'Mi organismo', icon: 'id', route: 'organismo-detalle.html' }] }];
export function getMenuForRole(code) {
  if (organismoNoActivo(code)) return MENU_NO_ACTIVO;
  if (code === 'TERRITORIAL') return [{ section: null, items: jerarquiaItems(code) }, ...MENU_BY_ROLE.TERRITORIAL.slice(1)];
  return MENU_BY_ROLE[code] || MENU_BY_ROLE.MINDEPORTE;
}

/* Home por rol (handoff §10):
   MINDEPORTE/COMITE/FEDERACION/LIGA → Jerarquía · CLUB → Bandeja
   (Solicitudes) · DEPORTISTA → Mi afiliación. */
export function homeForRole(code) {
  if (organismoNoActivo(code)) return 'organismo-detalle.html';   // sin ?id = mi organismo
  if (code === 'CLUB') return 'bandeja.html';
  if (code === 'REVISOR_DOC') return 'documentos.html';
  if (code === 'MUNICIPAL') return 'perfil.html';
  if (code === 'DEPORTISTA') return 'perfil.html';
  if (code === 'PERSONA') return 'perfil.html';
  return 'jerarquia.html';
}

function hrefForItem(item, roleCode) {
  if (item.route && item.route.includes('.html')) {
    const sep = item.route.includes('?') ? '&' : '?';
    return `${item.route}${sep}role=${roleCode}`;
  }
  return null; // placeholder — no navega aún
}

/* ─── Sidebar ─── */
export function mountSidebar({ rootEl, roleCode, activeId }) {
  const role = ROLES[roleCode] || ROLES.MINDEPORTE;
  const sections = getMenuForRole(role.code);
  const isCollapsed = localStorage.getItem(COLLAPSED_KEY) === '1';
  rootEl.innerHTML = renderSidebar({ sections, activeId, isCollapsed, roleCode: role.code });
  bindSidebarEvents(rootEl);
  setupTooltips(rootEl);
  return { role, sections };
}

function renderSection(section, activeId, roleCode) {
  return `
    ${section.section ? `<div class="nav-section">${section.section}</div>` : ''}
    ${section.items.map((it) => renderRow(it, activeId, roleCode)).join('')}
  `;
}

function renderRow(item, activeId, roleCode) {
  const isActive = item.id === activeId || (item.id === 'jerarquia' && roleCode !== 'MUNICIPAL' && String(activeId).startsWith('jerarquia-'));   // municipal: solo se selecciona «Clubes», no el grupo
  const href = hrefForItem(item, roleCode);
  const tag = href ? 'a' : 'div';
  const hrefAttr = href ? ` href="${href}"` : '';
  /* «Revisión documental»: contador de documentos de menores por revisar. */
  if (item.id === 'documentos' && roleCode === 'CLUB') {
    const n = solicitudesDeClub(scopeFor(roleCode)).filter((x) => x.esMenor && x.estado === 'Enviada').length;
    item = { ...item, badge: n || '' };
  }
  return `
    <${tag} class="nav-row ${item.child ? 'nav-row--child' : ''} ${isActive ? 'active' : ''} ${isActive && item.child && roleCode === 'MUNICIPAL' ? 'nav-row--bar' : ''}" data-id="${item.id}"${hrefAttr}>
      ${isActive && (!item.child || roleCode === 'MUNICIPAL') ? '<span class="active-bar" aria-hidden="true"></span>' : ''}
      <span class="icon">${getIcon(item.icon)}</span>
      <span class="lbl">${item.label}</span>
      ${item.badge ? `<span class="nav-badge${item.id === 'documentos' ? ' nav-badge--count' : ''}">${item.badge}</span>` : ''}
    </${tag}>
  `;
}

function renderSidebar({ sections, activeId, isCollapsed, roleCode }) {
  return `
    <aside class="sidebar ${isCollapsed ? 'collapsed' : ''}" id="naoweeSidebar">
      <div class="sidebar-logo">
        <button class="burger-btn" id="sidebarToggle" type="button" aria-label="Colapsar menú">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M4 6h16M4 12h16M4 18h16" stroke="#282834" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </button>
        <img src="shared/logos/ministerio.svg" alt="Ministerio del Deporte" class="sb-logo-img"/>
        <div class="logo-sep"></div>
        <img src="shared/logos/suid.png" alt="SUID" class="sb-logo-img"/>
      </div>
      <nav class="sidebar-nav" id="sidebarNav" role="navigation" aria-label="Menú principal">
        ${sections.map((s) => renderSection(s, activeId, roleCode)).join('')}
      </nav>
    </aside>
  `;
}

function bindSidebarEvents(rootEl) {
  const sidebar = rootEl.querySelector('.sidebar');
  const toggle = rootEl.querySelector('#sidebarToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      localStorage.setItem(COLLAPSED_KEY, sidebar.classList.contains('collapsed') ? '1' : '0');
    });
  }
  /* Placeholders (div sin href): feedback "próximamente" sin navegar */
  rootEl.querySelectorAll('.nav-row:not([href])').forEach((row) => {
    row.addEventListener('click', () => {
      if (row.classList.contains('active')) return;
      flashPlaceholder(row.querySelector('.lbl')?.textContent || 'Esta sección');
      closeDrawer();
    });
  });
  /* Links reales: cerrar drawer antes de navegar */
  rootEl.querySelectorAll('.nav-row[href]').forEach((row) => {
    row.addEventListener('click', closeDrawer);
  });
}

let _toastTimer = null;
function flashPlaceholder(label) {
  let toast = document.getElementById('evToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'evToast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = `${label}: pantalla disponible en una próxima fase de la demo.`;
  toast.classList.add('is-visible');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

/* ─── Tooltips para sidebar colapsado ─── */
let _tooltipEl = null;
function setupTooltips(rootEl) {
  const sidebar = rootEl.querySelector('.sidebar');
  if (!sidebar) return;
  if (!_tooltipEl) {
    _tooltipEl = document.createElement('div');
    _tooltipEl.className = 'nav-tooltip';
    document.body.appendChild(_tooltipEl);
  }
  function show(row) {
    if (!sidebar.classList.contains('collapsed') || window.innerWidth < 1024) return;
    const lbl = row.querySelector('.lbl');
    if (!lbl) return;
    _tooltipEl.textContent = lbl.textContent.trim();
    const r = row.getBoundingClientRect();
    _tooltipEl.style.left = `${r.right + 12}px`;
    _tooltipEl.style.top = `${r.top + r.height / 2}px`;
    _tooltipEl.classList.add('is-visible');
  }
  function hide() { if (_tooltipEl) _tooltipEl.classList.remove('is-visible'); }
  rootEl.querySelectorAll('.nav-row').forEach((row) => {
    row.addEventListener('mouseenter', () => show(row));
    row.addEventListener('mouseleave', hide);
  });
  new MutationObserver(hide).observe(sidebar, { attributes: true, attributeFilter: ['class'] });
}

/* ─── Drawer (mobile) ─── */
function openDrawer() { document.body.classList.add('has-mobile-drawer-open'); }
function closeDrawer() { document.body.classList.remove('has-mobile-drawer-open'); }

/* ─── Header (branding/burger + chip de identidad) ────────────────
   La barra superior lleva branding/burger a la izquierda (en mobile) y el
   chip de identidad a la derecha. El título de cada página vive en el H1
   del contenido. El chip es SOLO identidad (nombre + CC + rol). NO cambia
   de rol — eso vive en el pill demo inferior (mountDemoSwitcher). */
export function mountHeader({ headerEl, role }) {
  const initials = role.avatar || (role.userName || role.label).split(/\s+/).filter(Boolean)
    .slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  headerEl.innerHTML = `
    <button class="header-burger" id="headerBurger" type="button" aria-label="Abrir menú">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    </button>
    ${rolDemoHtml(role.code)}
    ${notifHtml(role.code)}
    <div class="profile-switcher" id="profileSwitcher">
      <div class="user-chip" id="userChipTrigger" role="button" tabindex="0" aria-haspopup="menu" aria-label="Mi cuenta">
        <div class="ava">
          <div class="ava-ring" style="background:${role.color}22;color:${role.color}">${initials}</div>
          <div class="ava-dot"></div>
        </div>
        <div class="user-info">
          <span class="user-name">${role.userName}</span>
          <span class="user-role">${role.label}</span>
        </div>
        <button class="user-chip__chevron" type="button" tabindex="-1" aria-hidden="true">${getIcon('chevron')}</button>
      </div>
      <div class="profile-dd profile-dd--identity-only" role="menu">
        <div class="profile-dd__header">
          <span class="ava-ring" style="width:42px;height:42px;font-size:14px;background:${role.color}22;color:${role.color}">${initials}</span>
          <div class="profile-dd__user">
            <strong>${role.userName}</strong>
            <span class="profile-dd__doc">${getIcon('id')}${role.userDoc || '—'}</span>
            <span class="profile-dd__current-role" style="color:${role.color}">
              <span class="profile-dd__check-ico">${getIcon('check')}</span>${role.label}${role.org && role.org !== '—' ? ` · ${role.org}` : ''}
            </span>
          </div>
        </div>
        ${perfilesDemoHtml(role.code)}
      </div>
    </div>
  `;
  bindHeaderEvents(headerEl);
  bindRolDemo(headerEl);
  bindNotif(headerEl, role.code);
  mountContexto(role);
}

/* ─── Franja de contexto (P-15) ─────────────────────────────────────
   Si la persona administra más de un organismo, encima del título de cada página
   va «Trabajas en <organismo>» con «Cambiar de organismo». Ganó en la ronda de
   diseñadores y jueces (variante C, sin la pantalla de elección al entrar): queda
   donde el ojo ya está antes de aprobar. Con un solo organismo no aparece nada. */
const TIPO_TXT = { comite: 'Comité', federacion: 'Federación', liga: 'Liga', club: 'Club' };
const COLOR_TIPO = { comite: '#d74009', federacion: '#1f78d1', liga: '#7c3aed', club: '#1f8923' };
const NO_INICIAL = new Set(['liga', 'club', 'federación', 'federacion', 'comité', 'comite', 'colombiana', 'colombiano', 'de', 'del', 'la', 'el', 'los', 'las', 'y', 'deportivo']);
function inicialesOrg(nombre) {
  const w = String(nombre).split(/\s+/).filter((x) => x && !NO_INICIAL.has(x.toLowerCase()));
  const ini = w.length === 1 ? w[0].slice(0, 2) : w.slice(0, 2).map((x) => x[0]).join('');
  return (ini || String(nombre).slice(0, 2)).toUpperCase();
}
/* Lo que espera a este organismo: el nivel de abajo En revisión, o las solicitudes si es club. */
export function pendientesDe(orgId) {
  const o = getOrganismo(orgId);
  if (!o) return { n: 0, txt: '' };
  if (o.tipo === 'club') {
    const n = solicitudesDeClub(orgId).filter((x) => x.estado === 'Enviada').length;
    return { n, txt: n ? `${n} ${n === 1 ? 'solicitud' : 'solicitudes'} por confirmar` : '' };
  }
  const hijo = { comite: ['federación', 'federaciones'], federacion: ['liga', 'ligas'], liga: ['club', 'clubes'] }[o.tipo];
  const n = allOrganismos().filter((x) => x.parentId === orgId && x.estado === 'En revisión').length;
  return { n, txt: n && hijo ? `${n} ${n === 1 ? hijo[0] : hijo[1]} por revisar` : '' };
}
/* Nombre del organismo activo si la persona tiene varios (para «en nombre de …»), o null. */
export function organismoActivoSiVarios(roleCode) {
  const role = ROLES[roleCode];
  if (!role || (role.contextos || []).length < 2) return null;
  return getOrganismo(scopeFor(roleCode));
}
/* ¿La persona también administra este organismo desde otro contexto? (P-24, opción (b) decidida:
   puede tener los dos roles, pero no decide sobre un organismo que ella misma administra). */
export function administraTambien(roleCode, orgId) {
  const role = ROLES[roleCode];
  return !!(role && (role.contextos || []).some((c) => c.org === orgId && !(c.role === roleCode && c.org === scopeFor(roleCode))));
}
function orgIco(o, size) {
  const c = COLOR_TIPO[o.tipo] || '#d74009';
  return `<span class="ctx-ico" aria-hidden="true" style="--tipo-color:${c};width:${size}px;height:${size}px">${inicialesOrg(o.nombre)}</span>`;
}
/* ─── Varios roles en el mismo organismo (v1.10.0) ───
   Óscar administra el club y también revisa documentos. Misma franja que «Trabajas en», pero para cambiar de ROL
   dentro del mismo club: el menú y lo que puede hacer cambian con el rol. */
const ROLES_DEL_CLUB = [
  { code: 'CLUB', nombre: 'Administrador del club', desc: 'Confirma afiliaciones, gestiona deportistas y usuarios, y revisa documentos.' },
  { code: 'REVISOR_DOC', nombre: 'Revisor de documentos', desc: 'Revisa los documentos de parentesco de los menores y ve su perfil.' }
];
const esRolDelClub = (code) => ROLES_DEL_CLUB.some((x) => x.code === code);
function hrefRol(code, pagina) {
  const comunes = code === 'CLUB' ? ['documentos.html', 'deportistas.html', 'bandeja.html'] : ['documentos.html'];
  return `${comunes.includes(pagina) ? pagina : homeForRole(code)}?role=${code}`;
}
/* Selector de rol en el encabezado (patrón del perfil multi-rol): pastilla «Solo demo» + dropdown del SDK. */
function rolDemoHtml(code) {
  if (!esRolDelClub(code)) return '';
  const pagina = location.pathname.split('/').pop() || 'index.html';
  const actual = ROLES_DEL_CLUB.find((x) => x.code === code);
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  return `<div class="mp-hdr-tools" id="roleDemoHdr"><div class="mp-demo"><span class="naowee-badge">Solo demo</span>
    <div class="naowee-dropdown mp-demo__dd" id="roleDemoDd">
      <button type="button" class="naowee-dropdown__trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Cambiar de rol">
        <span class="naowee-dropdown__value">${actual.nombre}</span><span class="naowee-dropdown__chevron">${getIcon('chevron')}</span>
      </button>
      <div class="naowee-dropdown__menu" role="listbox" aria-label="Tus roles en este club">
        ${ROLES_DEL_CLUB.map((x) => `<a class="naowee-dropdown__opt${x.code === code ? ' is-selected' : ''}" role="option" aria-selected="${x.code === code}" href="${hrefRol(x.code, pagina)}">${x.nombre}${x.code === code ? `<span class="naowee-dropdown__opt-check" aria-hidden="true">${CHECK}</span>` : ''}</a>`).join('')}
      </div>
    </div></div></div>`;
}
/* ─── Notificaciones (club y revisor de documentos): un aviso por cada documento de menor por revisar ─── */
const NOTIF_KEY = 'naowee-organismos-notif-leidas';
const MES_N = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function notificaciones(code) {
  const club = scopeFor(code);
  return solicitudesDeClub(club).filter((x) => x.esMenor && x.estado === 'Enviada' && x.documento).map((x) => {
    const dep = getDeportista(x.deportistaId) || {}; const tutor = x.tutorId ? getDeportista(x.tutorId) : null;
    const at = new Date(x.documento.cargadoAt || (x.documento.cargado + 'T12:00:00'));
    return { id: x.id, at, tutor: (tutor ? tutor.nombre : x.tutorNombre) || 'El tutor', menor: dep.nombre || 'un menor', corregido: !!x.documento.corregido };
  }).sort((a, b) => b.at - a.at);
}
const leidasNotif = () => { try { return JSON.parse(sessionStorage.getItem(NOTIF_KEY) || '[]'); } catch (_) { return []; } };
function notifHtml(code) {
  if (!esRolDelClub(code)) return '';
  const list = notificaciones(code); const leidas = leidasNotif();
  const n = list.filter((x) => !leidas.includes(x.id)).length;
  const fmt = (d) => `${d.getDate()} ${MES_N[d.getMonth()]} ${d.getFullYear()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `<div class="hdr-bell" id="hdrBell">
    <button type="button" class="hdr-bell__btn" id="hdrBellBtn" aria-haspopup="true" aria-expanded="false" aria-label="Notificaciones${n ? `, ${n} sin leer` : ''}">${getIcon('bell')}${n ? `<span class="hdr-bell__n">${n}</span>` : ''}</button>
    <div class="hdr-bell__panel" id="hdrBellPanel" role="dialog" aria-label="Notificaciones">
      <div class="hdr-bell__h"><strong>Notificaciones</strong><button type="button" class="hdr-bell__all" id="hdrBellAll"${n ? '' : ' disabled'}>Marcar como leídas</button></div>
      ${list.length ? `<ul class="hdr-bell__l">${list.map((x) => `<li><a class="hdr-bell__i${leidas.includes(x.id) ? ' is-read' : ''}" href="documentos.html?role=${code}&sol=${x.id}"><span class="hdr-bell__dot" aria-hidden="true"></span>
        <span class="hdr-bell__t"><strong>Hay documentos pendientes de revisión</strong>
        <span>${x.tutor} ${x.corregido ? 'corrigió' : 'cargó'} el documento de parentesco de ${x.menor}.</span><small>${fmt(x.at)}</small></span></a></li>`).join('')}</ul>`
      : '<p class="hdr-bell__empty">No hay documentos pendientes de revisión.</p>'}
    </div></div>`;
}
function bindNotif(headerEl, code) {
  const box = headerEl.querySelector('#hdrBell'); if (!box) return;
  const btn = box.querySelector('#hdrBellBtn');
  const set = (open) => { box.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(!box.classList.contains('open')); });
  document.addEventListener('click', (e) => { if (!box.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) { set(false); btn.focus(); } });
  const all = box.querySelector('#hdrBellAll');
  all.addEventListener('click', () => {
    try { sessionStorage.setItem(NOTIF_KEY, JSON.stringify(notificaciones(code).map((x) => x.id))); } catch (_) {}
    box.querySelectorAll('.hdr-bell__i').forEach((a) => a.classList.add('is-read'));
    const n = box.querySelector('.hdr-bell__n'); if (n) n.remove();
    all.disabled = true; btn.setAttribute('aria-label', 'Notificaciones');
  });
}
function bindRolDemo(headerEl) {
  const dd = headerEl.querySelector('#roleDemoDd');
  if (!dd) return;
  const trg = dd.querySelector('.naowee-dropdown__trigger');
  const set = (open) => { dd.classList.toggle('naowee-dropdown--open', open); trg.setAttribute('aria-expanded', String(open)); };
  trg.addEventListener('click', (e) => { e.stopPropagation(); set(!dd.classList.contains('naowee-dropdown--open')); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dd.classList.contains('naowee-dropdown--open')) { set(false); trg.focus(); } });
}

function mountContexto(role) {
  const lista = (role.contextos || []).map((c) => ({ ...c, o: getOrganismo(c.org) })).filter((c) => c.o);
  const head = document.querySelector('.page-inner > .page-head, .page-inner .page-head');
  if (lista.length < 2 || !head || document.getElementById('ctxBar')) return;
  const actual = getOrganismo(scopeFor(role.code)) || lista[0].o;
  /* Cambiar de organismo deja a la persona en la misma página si el otro rol la tiene; si no, va a su inicio. */
  const pagina = location.pathname.split('/').pop() || 'index.html';
  const COMUNES = ['jerarquia.html', 'bandeja.html', 'cargue.html', 'deportistas.html'];
  const destino = (rol) => (COMUNES.includes(pagina) ? pagina : homeForRole(rol));
  const href = (c) => `${destino(c.role)}?role=${c.role}&org=${c.org}${role.persona ? `&como=${role.persona}` : ''}`;
  const deportesTxt = (o) => (o.deportes.length > 2 ? `${o.deportes[0]} y ${o.deportes.length - 1} deportes más` : o.deporte);
  const meta = (o) => `${TIPO_TXT[o.tipo]} · ${deportesTxt(o)} · ${o.tipo === 'federacion' ? 'Nacional' : (o.ubicacion ? o.ubicacion.depto : '')}`;
  const otros = lista.filter((c) => c.o.id !== actual.id).map((c) => ({ o: c.o, p: pendientesDe(c.o.id) })).filter((x) => x.p.n);
  const aviso = otros.length === 1 ? `${otros[0].p.txt} en ${otros[0].o.nombre}`
    : otros.length ? `${otros.reduce((a, x) => a + x.p.n, 0)} pendientes en tus otros organismos` : '';
  const bar = document.createElement('section');
  bar.className = 'ctx-bar';
  bar.id = 'ctxBar';
  bar.setAttribute('aria-label', 'Organismo en el que trabajas');
  bar.innerHTML = `
    ${orgIco(actual, 38)}
    <div class="ctx-bar__txt">
      <span class="ctx-bar__lbl">Trabajas en</span>
      <span class="ctx-bar__name">${actual.nombre}<span class="ctx-bar__meta">${meta(actual)}</span></span>
    </div>
    ${aviso ? `<span class="ctx-bar__aviso">${aviso}</span>` : ''}
    <div class="naowee-dropdown ctx-dd" id="ctxDd">
      <button type="button" class="naowee-dropdown__trigger" id="ctxTrigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="ctxMenu">
        <span class="ctx-dd__long">Cambiar de organismo</span><span class="ctx-dd__short">Cambiar</span>
        <span class="naowee-dropdown__chevron" aria-hidden="true">${getIcon('chevron')}</span>
      </button>
      <div class="naowee-dropdown__menu" id="ctxMenu" role="listbox" aria-label="Tus organismos">
        ${lista.map((c) => {
          const o = c.o; const p = pendientesDe(o.id); const sel = o.id === actual.id;
          return `<a class="naowee-dropdown__opt ctx-opt${sel ? ' is-selected' : ''}" role="option" aria-selected="${sel}" href="${href(c)}">
            ${orgIco(o, 34)}
            <span class="ctx-opt__txt">
              <span class="ctx-opt__name">${o.nombre}</span>
              <span class="ctx-opt__meta">${meta(o)}</span>
              <span class="ctx-opt__pend${p.n ? '' : ' is-clear'}">${p.n ? p.txt : 'Sin pendientes'}</span>
            </span>
            ${sel ? `<span class="naowee-dropdown__opt-check" aria-hidden="true">${getIcon('check')}</span>` : ''}
          </a>`;
        }).join('')}
      </div>
    </div>`;
  head.parentNode.insertBefore(bar, head);
  const dd = bar.querySelector('#ctxDd');
  const trg = bar.querySelector('#ctxTrigger');
  const set = (open) => { dd.classList.toggle('naowee-dropdown--open', open); trg.setAttribute('aria-expanded', String(open)); };
  trg.addEventListener('click', (e) => { e.stopPropagation(); set(!dd.classList.contains('naowee-dropdown--open')); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dd.classList.contains('naowee-dropdown--open')) { set(false); trg.focus(); } });
}

/* Solo demo: cambiar de perfil también desde el chip (el usuario no lo encontraba dentro del
   panel «Recorrido por HU»). Mismas personas que el switcher; limpia persona y contexto. */
const HOME_DEMO = { CLUB: 'bandeja.html', DEPORTISTA: 'perfil.html', PERSONA: 'perfil.html' };
function perfilesDemoHtml(actual) {
  const codes = ['MINDEPORTE', 'MINISTRO', 'TERRITORIAL', 'MUNICIPAL', 'COMITE', 'FEDERACION', 'LIGA', 'CLUB', 'DEPORTISTA', ...(esLocal() ? ['PERSONA'] : [])];
  return `<div class="profile-dd__sep"></div>
    <div class="profile-dd__demo"><span class="naowee-badge naowee-badge--caution naowee-badge--quiet naowee-badge--small">Solo demo</span> Cambiar de perfil</div>
    ${codes.map((c) => { const r = ROLES[c]; const def = ROLE_DEFAULT[c] || r;
      return `<a class="profile-dd__item profile-dd__item--role profile-dd__perfil${c === actual && r.userName === def.userName ? ' is-current' : ''}" href="${HOME_DEMO[c] || 'jerarquia.html'}?role=${c}" data-perfil-chip="${c}">
        <span class="role-meta"><span>${def.userName}</span><small>${r.label}${def.org && def.org !== '—' ? ' · ' + def.org : ''}</small></span>
      </a>`; }).join('')}
    <a class="profile-dd__item profile-dd__perfil profile-dd__casos" href="index.html#casos">Ver los casos para mostrar</a>`;
}

function bindHeaderEvents(headerEl) {
  const switcher = headerEl.querySelector('#profileSwitcher');
  const trigger = headerEl.querySelector('#userChipTrigger');
  const burger = headerEl.querySelector('#headerBurger');
  if (burger) burger.addEventListener('click', openDrawer);
  headerEl.querySelectorAll('[data-perfil-chip]').forEach((a) => a.addEventListener('click', () => {
    try { [PERSONA_KEY, 'naowee-organismos-territorio', ...Object.keys(ROLES).map((r) => 'naowee-organismos-ctx-' + r)].forEach((k) => sessionStorage.removeItem(k)); } catch (_) {}
  }));
  if (!switcher || !trigger) return;
  const toggle = (e) => { e.stopPropagation(); switcher.classList.toggle('open'); };
  trigger.addEventListener('click', toggle);
  trigger.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } });
  document.addEventListener('click', (e) => { if (!switcher.contains(e.target)) switcher.classList.remove('open'); });
}

/* ─── Backdrop del drawer: click cierra. ESC cierra todo. ─── */
export function mountBackdrop() {
  let bd = document.querySelector('.shell-backdrop');
  if (!bd) {
    bd = document.createElement('div');
    bd.className = 'shell-backdrop';
    document.body.appendChild(bd);
  }
  bd.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      document.getElementById('profileSwitcher')?.classList.remove('open');
      document.getElementById('demoSwitcher')?.classList.remove('is-open');
    }
  });
}

/* ═══════════════════════════════════════════════════════════════════
   DEMO ROLE SWITCHER — pill flotante INFERIOR centrada (solo sandbox)
   Patrón canónico IVC #1. Contiene: 6 roles AGRUPADOS por nivel de la
   jerarquía + toggle MODO DEMO + Reiniciar tour / Reiniciar demo.
   Cambiar de rol recarga con homeForRole(next)+'?role='+next.
   ═══════════════════════════════════════════════════════════════════ */
const MODE_KEY = 'naowee-organismos-demo-mode';   // 'blank' | 'demo'
const TOUR_KEY = 'naowee-organismos-tour-seen';

export function getDemoMode() {
  const m = localStorage.getItem(MODE_KEY);
  return m === 'blank' || m === 'demo' ? m : 'demo';
}

/* Roles agrupados por nivel de la jerarquía SND (handoff). */
/* Persona multi-rol: visible solo en local (file:// o localhost), oculta en la publicación. */
export const esLocal = () => location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const ROLE_GROUPS = [
  { label: 'Rectoría',          codes: ['MINDEPORTE', 'MINISTRO'] },
  { label: 'Territorio',        codes: ['TERRITORIAL', 'MUNICIPAL'] },
  { label: 'Cabezas de sector', codes: ['COMITE'] },
  { label: 'Organismos',        codes: ['FEDERACION', 'LIGA', 'CLUB'] },
  { label: 'Personas',          codes: ['DEPORTISTA', 'PERSONA'] }
];

function demoToast(msg) {
  let toast = document.getElementById('evToast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'evToast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

export function mountDemoSwitcher({ roleCode }) {
  const current = ROLES[roleCode] || ROLES.MINDEPORTE;

  const renderItem = (p) => {
    const isActive = p.code === current.code;
    const ini = p.avatar || (p.userName || p.label).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    return `
      <a class="demo-role-switcher__item ${isActive ? 'is-active' : ''}"
         href="#" data-perfil="${p.code}">
        <span class="demo-role-switcher__item-avatar" style="background:${p.color}22;color:${p.color}">${ini}</span>
        <span class="demo-role-switcher__item-meta">
          <span class="demo-role-switcher__item-name">${p.userName || p.label}</span>
          <span class="demo-role-switcher__item-role">${p.label}${p.org && p.org !== '—' ? ` · ${p.org}` : ''}</span>
        </span>
        ${isActive ? `<span class="demo-role-switcher__check">${getIcon('check')}</span>` : ''}
      </a>`;
  };

  const listHtml = ROLE_GROUPS.map((g) => {
    const items = g.codes.filter((c) => c !== 'PERSONA' || esLocal()).map((c) => ROLES[c]).filter(Boolean).map(renderItem).join('');
    if (!items) return '';
    return `<div class="demo-role-switcher__group-label">${g.label}</div>${items}`;
  }).join('');

  const root = document.createElement('div');
  root.className = 'demo-role-switcher demo-role-switcher--inline';
  root.id = 'demoSwitcher';
  root.innerHTML = `
    <button class="demo-role-switcher__toggle" id="demoSwitcherToggle" type="button" aria-haspopup="true" aria-expanded="false">
      <span class="demo-role-switcher__avatar" style="background:${current.color}22;color:${current.color}">${current.avatar || 'OR'}</span>
      <span>Cambiar perfil</span>
      <span class="demo-role-switcher__chev">${getIcon('chevron')}</span>
    </button>
    <div class="demo-role-switcher__panel" id="demoSwitcherPanel" role="menu">
      <div class="demo-role-switcher__panel-label">CAMBIAR DE PERFIL (SIMULADO)</div>
      <div class="demo-role-switcher__list">${listHtml}</div>
      <div class="demo-role-switcher__mode-section">
        <div class="demo-role-switcher__mode-label">MODO DEMO</div>
        <div class="demo-role-switcher__mode-switch" role="group" aria-label="Modo demo">
          <button type="button" class="demo-role-switcher__mode-btn" data-mode="blank" title="Estado vacío — para recorrer el flujo paso a paso">Guiado · vacío</button>
          <button type="button" class="demo-role-switcher__mode-btn" data-mode="demo" title="Datos de ejemplo cargados para explorar">Libre · con datos</button>
        </div>
      </div>
      <div class="demo-role-switcher__panel-footer">
        <button type="button" class="demo-role-switcher__action" id="demoRestartTourBtn">${getIcon('refresh')}<span>Reiniciar tour</span></button>
        <button type="button" class="demo-role-switcher__action demo-role-switcher__action--quiet" id="demoResetBtn" title="Limpia el state de la demo">Reiniciar demo</button>
      </div>
    </div>
  `;
  /* DC-063: vive dentro del panel «Recorrido por HU» (expandible); sin panel, queda oculto. */
  const tourPanel = document.getElementById('ttPanel');
  if (tourPanel) tourPanel.insertBefore(root, tourPanel.querySelector('.tt-panel-sub'));
  else document.body.appendChild(root);
  bindDemoSwitcher(root);
}

function bindDemoSwitcher(root) {
  const toggle = root.querySelector('#demoSwitcherToggle');
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = root.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', (e) => { if (!root.contains(e.target)) root.classList.remove('is-open'); });

  /* Cambio de perfil → recarga con homeForRole(next)+'?role='+next. */
  root.querySelectorAll('[data-perfil]').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const next = item.getAttribute('data-perfil');
      if (!ROLES[next]) return;
      const params = new URLSearchParams(window.location.search);
      if (params.get('role') === next && !params.get('como')) { root.classList.remove('is-open'); return; }
      /* Cambiar de perfil es entrar como otra persona: se olvida la persona y el contexto de la sesión. */
      try { [PERSONA_KEY, 'naowee-organismos-territorio', ...Object.keys(ROLES).map((r) => 'naowee-organismos-ctx-' + r)].forEach((k) => sessionStorage.removeItem(k)); } catch (_) {}
      window.location.href = `${homeForRole(next)}?role=${next}`;
    });
  });

  /* MODO DEMO (Guiado·vacío / Libre·con datos) — persiste en localStorage.
     En T1 es scaffolding para el tour (T8); dispara un evento consumible. */
  const syncMode = () => {
    const cur = getDemoMode();
    root.querySelectorAll('.demo-role-switcher__mode-btn').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.mode === cur ? 'true' : 'false');
    });
  };
  syncMode();
  root.querySelectorAll('.demo-role-switcher__mode-btn').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const mode = b.dataset.mode;
      if (mode === getDemoMode()) return;
      localStorage.setItem(MODE_KEY, mode);
      syncMode();
      root.classList.remove('is-open');
      window.dispatchEvent(new CustomEvent('organismos:demo-mode', { detail: { mode } }));
      setTimeout(() => demoToast(
        mode === 'demo'
          ? 'Modo libre: datos de ejemplo cargados.'
          : 'Modo guiado: estado vacío para recorrer el flujo.'
      ), 160);
    });
  });

  /* Reiniciar tour */
  root.querySelector('#demoRestartTourBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    localStorage.removeItem(TOUR_KEY);
    root.classList.remove('is-open');
    demoToast('Tour reiniciado — se mostrará en tu próxima visita.');
  });

  /* Reiniciar demo (full reset → barre TODO el state 'naowee-organismos-*'
     en ambos storages y vuelve al selector de perfil). */
  root.querySelector('#demoResetBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (window.confirm('¿Reiniciar la demo? Se borran los organismos, solicitudes y datos que creaste y se restablecen el modo y el tour.')) {
      [sessionStorage, localStorage].forEach((store) => {
        for (let i = store.length - 1; i >= 0; i--) {
          const k = store.key(i);
          if (k && k.startsWith('naowee-organismos-')) store.removeItem(k);
        }
      });
      window.location.href = 'index.html';
    }
  });
}
