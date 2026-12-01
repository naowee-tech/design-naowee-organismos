/* ═══════════════════════════════════════════════════════════════
   NAOWEE ORGANISMOS — RBAC: matriz de permisos + jurisdicción por rol
   Registro de Organismos — Jerarquía SUID · v0.2.0

   Codifica la matriz de accesos §11.2 y la jurisdicción §11.1 del handoff.
   Los 6 roles de la demo (§11.1) están ANCLADOS a un organismo; su
   jurisdicción es el subárbol de ese ancla (scopeFor + subtreeOf).

   Acciones (leyenda §11.2):
     C crear/pre-registrar · R consultar · U editar datos ·
     A aprobar/rechazar/corrección · S sancionar (suspender/inactivar/cancelar) ·
     X retirar (lo propio). NO existe D (borrado duro) para NADIE: «Eliminar» es Cancelado (P-06) — el ciclo
     de vida es por estados (ORG-07).
   `*` en el handoff = supuesto pendiente de confirmación del Ministerio (§6);
   en la demo se codifica como permiso real y se marca aquí en comentario.
   ═══════════════════════════════════════════════════════════════ */

import { getOrganismo } from './organismos-data.js';

export const ACCIONES = Object.freeze({
  CREAR: 'C', LEER: 'R', EDITAR: 'U', APROBAR: 'A', SANCIONAR: 'S', RETIRAR: 'X'
});

export const RECURSOS = Object.freeze([
  'comites', 'federaciones', 'ligas', 'clubes', 'deportistas', 'solicitudes', 'cargue', 'auditoria'
]);

/* Matriz §11.2 — PERMS[recurso][rol] = string con las acciones concedidas.
   Cadena vacía '' = sin acceso (—). */
const PERMS = {
  comites: {
    MINDEPORTE: 'CRUS',  // único creador (ORG-01)
    COMITE: 'RU',        // el propio
    FEDERACION: 'R', LIGA: 'R', CLUB: 'R', DEPORTISTA: 'R',
    TERRITORIAL: 'R',
    MINISTRO: 'R'
  },
  federaciones: {
    MINDEPORTE: 'RAS',   // A = su mitad de la doble validación
    COMITE: 'CRA',       // C pre-registro/cargue · A = su mitad — solo su sector
    FEDERACION: 'RU',    // la propia
    LIGA: 'R', CLUB: 'R', DEPORTISTA: 'R',
    TERRITORIAL: 'R',
    MINISTRO: 'R'
  },
  ligas: {
    MINDEPORTE: 'RS',    // S* supuesto
    COMITE: 'R',         // su sector
    FEDERACION: 'CRA',   // las suyas
    LIGA: 'RU',          // la propia
    CLUB: 'R', DEPORTISTA: 'R',
    TERRITORIAL: 'R',
    MINISTRO: 'R'
  },
  clubes: {
    MINDEPORTE: 'RS',    // S* supuesto
    COMITE: 'R',
    FEDERACION: 'R',     // subárbol
    LIGA: 'CRA',         // los suyos
    CLUB: 'RU',          // el propio
    DEPORTISTA: 'R',      // solo buscar clubes Activos (se acota en la UI de afiliación)
    TERRITORIAL: 'R',
    MINISTRO: 'R'
  },
  deportistas: {
    MINDEPORTE: 'R',
    COMITE: 'CR', FEDERACION: 'CR', LIGA: 'CR',   // C = registrar (uno a uno o carga masiva) con club propuesto que el club confirma (P-07 respondida 2026-10-09: todos los organismos)
    CLUB: 'CRX',         // sus afiliados · X = desvincular (ORG-10, ver nota)
    DEPORTISTA: 'RU',     // el propio (nunca documento / fecha nac.)
    TERRITORIAL: 'CR',   // registra uno a uno con club propuesto (P-12); sin carga masiva; no aprueba
    MINISTRO: 'R'
  },
  /* NOTA sobre deportistas[CLUB] = 'X' (desvincular):
     DECISIÓN DE PRODUCTO de Doug (2026-09-10) que responde la pregunta de
     Nicolás Mosquera en la mesa del 2026-09-08. VA MÁS ALLÁ del handoff §11.2
     y de la matriz oficial de negocio, que NO tienen columna de
     desvinculación — cerrada el 2026-10-13 (P-04/P-10): sin apelación, aviso al deportista y a la liga.
     Alcance: solo sobre deportistas de SU propio club, con motivo obligatorio
     y traza. No es borrado (sigue sin existir D): el deportista vuelve a
     'autodeclarado' y puede re-afiliarse. */
  solicitudes: {
    MINDEPORTE: 'R',     // auditoría
    COMITE: '', FEDERACION: '', LIGA: '',
    CLUB: 'RA',          // las dirigidas a su club (ORG-05, único aprobador)
    DEPORTISTA: 'CRX',    // crea / ve estado / retira las propias
    TERRITORIAL: '',
    MINISTRO: 'R'
  },
  cargue: {
    MINDEPORTE: 'R',     // historial global*
    COMITE: 'CR',        // federaciones
    FEDERACION: 'CR',    // ligas
    LIGA: 'CR',          // clubes
    CLUB: '',            // cargue de ORGANISMOS: el club no tiene nivel abajo. Su carga masiva de deportistas va por deportistas[CLUB] 'C' («Deportistas» › Cargue masivo)
    DEPORTISTA: '',
    TERRITORIAL: '',
    MINISTRO: 'R'
  },
  auditoria: {
    MINDEPORTE: 'R', COMITE: 'R', FEDERACION: 'R', LIGA: 'R', CLUB: 'R', DEPORTISTA: 'R',
    TERRITORIAL: 'R',
    MINISTRO: 'R'
  }
};

/* ¿El rol tiene la acción sobre el recurso? (enforcement en UI). */
/* El encargado municipal es el mismo rol territorial con su ancla en un municipio. */
export const esTerritorial = (role) => role === 'TERRITORIAL' || role === 'MUNICIPAL';
const permRol = (role) => (role === 'MUNICIPAL' ? 'TERRITORIAL' : role);
export function can(role, accion, recurso) {
  const fila = PERMS[recurso];
  if (!fila) return false;
  const concedidas = fila[permRol(role)] || '';
  return concedidas.includes(accion);
}

/* Todas las acciones que el rol puede ejecutar sobre el recurso (array). */
export function accionesDe(role, recurso) {
  const concedidas = (PERMS[recurso] && PERMS[recurso][permRol(role)]) || '';
  return concedidas.split('');
}

/* ─── Jurisdicción (§11.1): orgId ANCLA de cada rol ───
   scopeFor devuelve el nodo raíz de la jurisdicción del rol:
     MINDEPORTE → null (raíz del SND: ve los 3 comités y todo debajo)
     COMITE     → 'COC'      (Comité Olímpico Colombiano)
     FEDERACION → 'FED-040'  (Fed. Col. de Patinaje)
     LIGA       → 'LIG-001'  (Liga de Patinaje del Valle)
     CLUB       → 'CLU-001'  (Club Patín Cali)
     DEPORTISTA → 'DEP-001'  (Valentina Ortiz — persona; su cadena heredada)
   IDs verificados contra el seed de organismos-data.js. */
const SCOPE = {
  MINDEPORTE: null,
  COMITE: 'COC',
  FEDERACION: 'FED-040',
  LIGA: 'LIG-001',
  CLUB: 'CLU-001',
  REVISOR_DOC: 'CLU-001',   // v1.10.0: mismo club que el administrador
  DEPORTISTA: 'DEP-001'
};

/* ─── Contexto: una persona administra varios organismos (P-15, A-6) ───
   El ancla por defecto de cada rol es la de SCOPE; si la persona tiene más de un
   organismo, el contexto elegido (?org=… o el último elegido en la sesión) la
   reemplaza. Solo vale un organismo del nivel del rol. */
const TIPO_DE_ROL = { COMITE: 'comite', FEDERACION: 'federacion', LIGA: 'liga', CLUB: 'club' };
const CTX_KEY = 'naowee-organismos-ctx-';
export function contextoDe(role) {
  if (!TIPO_DE_ROL[role]) return null;
  const valido = (id) => { const o = id && getOrganismo(id); return o && o.tipo === TIPO_DE_ROL[role] ? id : null; };
  let porUrl = null;
  try { porUrl = valido(new URLSearchParams(window.location.search).get('org')); } catch (_) {}
  if (porUrl) { try { sessionStorage.setItem(CTX_KEY + role, porUrl); } catch (_) {} return porUrl; }
  try { return valido(sessionStorage.getItem(CTX_KEY + role)); } catch (_) { return null; }
}

export function scopeFor(role) {
  const ctx = contextoDe(role);
  if (ctx) return ctx;
  return role in SCOPE ? SCOPE[role] : null;
}

/* ¿El rol ve TODO el SND? (solo Mindeporte — ancla en la raíz). */
/* Territorial (Fase 3): su ancla no es un organismo sino un departamento o un municipio. Lo crea
   el Ministerio. Demo: Valle del Cauca; ?territorio=Cali (o cualquier municipio de la demo) lo vuelve municipal. */
const TER_DEFAULT = { depto: 'Valle del Cauca' };
/* Encargado municipal (rol propio): su municipio viene asignado; en la demo, Arauca (Arauca). */
export const TER_MUNICIPAL = { depto: 'Arauca', municipio: 'Arauca' };
export function territorioDe(role) {
  if (role === 'MUNICIPAL') return { ...TER_MUNICIPAL };
  if (role !== 'TERRITORIAL') return null;
  let mun = null;
  try { mun = new URLSearchParams(window.location.search).get('territorio'); if (mun) sessionStorage.setItem('naowee-organismos-territorio', mun); else mun = sessionStorage.getItem('naowee-organismos-territorio'); } catch (_) {}
  if (mun && mun !== TER_DEFAULT.depto) {
    const club = getOrganismoByCiudad(mun);
    if (club) return { depto: club.ubicacion.depto, municipio: mun };
  }
  return { ...TER_DEFAULT };
}
function getOrganismoByCiudad(ciudad) {
  for (const id of ['CLU-001', 'CLU-002', 'CLU-003', 'CLU-004', 'CLU-005', 'CLU-006', 'CLU-007', 'CLU-008', 'CLU-009', 'CLU-010', 'CLU-011', 'CLU-012']) {
    const o = getOrganismo(id); if (o && o.ubicacion && o.ubicacion.ciudad === ciudad) return o;
  }
  return null;
}

export function isGlobalScope(role) {
  return scopeFor(role) === null && (role === 'MINDEPORTE' || role === 'MINISTRO');
}
