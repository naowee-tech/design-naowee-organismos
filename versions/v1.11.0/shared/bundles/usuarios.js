(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all2) => {
    for (var name in all2)
      __defProp(target, name, { get: all2[name], enumerable: true });
  };

  // shared/estados.js
  var init_estados = __esm({
    "shared/estados.js"() {
    }
  });

  // shared/organismos-data.js
  function deportesComiteSeed(id) {
    if (!_deportesComite[id]) {
      const feds = SEED_ORGANISMOS.filter((o) => o.tipo === "federacion" && o.parentId === id).flatMap((o) => deportesDe(o));
      _deportesComite[id] = [.../* @__PURE__ */ new Set([...feds, ...DEPORTES_COMITE_EXTRA[id]])].sort((a, b) => a.localeCompare(b, "es"));
    }
    return _deportesComite[id].slice();
  }
  function deportesDe(org2) {
    if (!org2) return [];
    if (Array.isArray(org2.deportes) && org2.deportes.length) return org2.deportes.slice();
    if (DEPORTES_SEED[org2.id]) return DEPORTES_SEED[org2.id].slice();
    if (org2.tipo === "comite") return DEPORTES_COMITE_EXTRA[org2.id] ? deportesComiteSeed(org2.id) : [];
    return org2.deporte && org2.deporte !== "\u2014" ? String(org2.deporte).split(",").map((x) => x.trim()).filter(Boolean) : [];
  }
  function conDeportes(org2) {
    const deportes = deportesDe(org2);
    if (org2.tipo === "comite") return { ...org2, deportes, deporte: "\u2014" };
    return { ...org2, deportes, deporte: deportes.length ? deportes.join(", ") : org2.deporte || "\u2014" };
  }
  function seedAfiliaciones() {
    const out = [];
    DEPORTISTAS.forEach((d) => {
      if (!d.clubId) return;
      out.push({ id: `AF-S${d.id.slice(4)}`, tipo: "deportista", sujetoId: d.id, organismoId: d.clubId, deporte: d.deporte, estado: "Vinculada", desde: d.id === "DEP-022" ? "2022-03-12" : AF_DESDE, origen: d.tutorId ? "tutor" : "solicitud" });
    });
    CLUBES.forEach((c) => {
      const estado = ["Activo", "Suspendido"].includes(c.estado) ? "Vinculada" : c.estado === "Rechazado" ? "Rechazada" : "Solicitada";
      out.push({ id: `AF-C${c.id.slice(4)}`, tipo: "club", sujetoId: c.id, organismoId: c.parentId, deporte: c.deporte, estado, desde: estado === "Vinculada" ? c.fechaRegistro : null, origen: "activacion" });
    });
    return [...out, ...AFILIACIONES_EXTRA];
  }
  function readStore(key, fallback = null) {
    try {
      const raw = sessionStorage.getItem(STORE_PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function writeStore(key, value) {
    try {
      sessionStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
    } catch (_) {
    }
  }
  function clearStore(key) {
    try {
      sessionStorage.removeItem(STORE_PREFIX + key);
    } catch (_) {
    }
  }
  function seedDemoData() {
    const seeded = (function() {
      try {
        return localStorage.getItem(SEED_FLAG);
      } catch (_) {
        return null;
      }
    })();
    seedTrazabilidadDemo();
    if (seeded === SEED_VERSION) {
      return { seeded: false, version: SEED_VERSION };
    }
    if (readStore("organismos-nuevos") == null) writeStore("organismos-nuevos", []);
    if (readStore("organismos-overrides") == null) writeStore("organismos-overrides", {});
    if (readStore("deportistas-nuevos") == null) writeStore("deportistas-nuevos", []);
    if (readStore("deportistas-overrides") == null) writeStore("deportistas-overrides", {});
    if (readStore("solicitudes") == null) writeStore("solicitudes", []);
    if (readStore("cargues") == null) writeStore("cargues", []);
    if (readStore("audit") == null) writeStore("audit", []);
    writeStore("afiliaciones", seedAfiliaciones());
    clearStore("usuarios");
    writeStore("solicitudes", []);
    clearStore("preinscritos");
    try {
      localStorage.setItem(SEED_FLAG, SEED_VERSION);
    } catch (_) {
    }
    return { seeded: true, version: SEED_VERSION };
  }
  function applyOverride(org2, overrides) {
    const ov = overrides[org2.id];
    return ov ? { ...org2, ...ov } : { ...org2 };
  }
  function allOrganismos() {
    const nuevos = readStore("organismos-nuevos", []) || [];
    const overrides = readStore("organismos-overrides", {}) || {};
    const base = SEED_ORGANISMOS.map((o) => conDeportes(applyOverride(o, overrides)));
    const extra = nuevos.map(conDeportes);
    return [...base, ...extra];
  }
  function getOrganismo(id) {
    return allOrganismos().find((o) => o.id === id) || null;
  }
  function allDeportistas() {
    const nuevos = readStore("deportistas-nuevos", []) || [];
    const ov = readStore("deportistas-overrides", {}) || {};
    const base = SEED_DEPORTISTAS.map((d) => ov[d.id] ? { ...d, ...ov[d.id] } : { ...d });
    const clubesDe = {};
    allAfiliaciones().forEach((a) => {
      if (a.tipo === "deportista" && a.estado === "Vinculada") (clubesDe[a.sujetoId] = clubesDe[a.sujetoId] || []).push(a.organismoId);
    });
    return [...base, ...nuevos.map((d) => ({ ...d }))].map((d) => {
      const clubIds = clubesDe[d.id] || [];
      return { ...d, clubIds, clubId: clubIds[0] || null, estado: clubIds.length ? "vinculado" : "autodeclarado" };
    });
  }
  function allAfiliaciones() {
    let list = readStore("afiliaciones", null);
    if (!list) {
      list = seedAfiliaciones();
      writeStore("afiliaciones", list);
    }
    return list.map((a) => ({ ...a }));
  }
  function getDeportista(id) {
    return allDeportistas().find((d) => d.id === id) || null;
  }
  function auditLog(entry) {
    const list = readStore("audit", []) || [];
    const record = { id: "AU-" + String(list.length + 1).padStart(4, "0"), ...entry };
    list.unshift(record);
    writeStore("audit", list);
    return { ...record };
  }
  function allAudit(orgId2) {
    const list = (readStore("audit", []) || []).map((a) => ({ ...a }));
    return orgId2 ? list.filter((a) => a.orgId === orgId2) : list;
  }
  function seedTrazabilidadDemo() {
    const mode = (function() {
      try {
        return localStorage.getItem("naowee-organismos-demo-mode");
      } catch (_) {
        return null;
      }
    })();
    if (mode === "blank") return;
    seedCicloDemo();
    if (allAudit("FED-040").length) return;
    const trail = [
      // Fed. Patinaje: la cargó el Comité (Preinscrita), completó y envió; doble validación Comité + Ministerio
      { orgId: "FED-040", fecha: "2026-02-10", responsable: "Camilo Duarte", rol: "Comit\xE9 (COC)", accion: "Cargue masivo", de: "", a: "Preinscrito", motivo: "" },
      { orgId: "FED-040", fecha: "2026-02-12", responsable: "Alberto Herrera", rol: "Federaci\xF3n", accion: "Formulario enviado", de: "Preinscrito", a: "En revisi\xF3n", motivo: "" },
      { orgId: "FED-040", fecha: "2026-02-16", responsable: "Camilo Duarte", rol: "Comit\xE9 (COC)", accion: "Aval del Comit\xE9 registrado", de: "En revisi\xF3n", a: "En revisi\xF3n", motivo: "Doble validaci\xF3n: mitad del Comit\xE9 aprobada" },
      { orgId: "FED-040", fecha: "2026-02-20", responsable: "Mar\xEDa F. Rojas", rol: "Ministerio", accion: "Habilitada por el Ministerio", de: "En revisi\xF3n", a: "Activo", motivo: "Doble validaci\xF3n completa (Ministerio + Comit\xE9)" },
      // Liga del Valle: la cargó la Federación, completó y envió; la aprueba la Federación
      { orgId: "LIG-001", fecha: "2026-03-02", responsable: "Alberto Herrera", rol: "Federaci\xF3n", accion: "Cargue masivo", de: "", a: "Preinscrito", motivo: "" },
      { orgId: "LIG-001", fecha: "2026-03-05", responsable: "Sandra Mej\xEDa", rol: "Liga", accion: "Formulario enviado", de: "Preinscrito", a: "En revisi\xF3n", motivo: "" },
      { orgId: "LIG-001", fecha: "2026-03-08", responsable: "Alberto Herrera", rol: "Federaci\xF3n", accion: "Habilitada por la Federaci\xF3n", de: "En revisi\xF3n", a: "Activo", motivo: "Reconocimiento deportivo (IVC) verificado" },
      // Club Patín Cali: autorregistro público; la Liga devuelve a corrección, el club corrige y reenvía
      { orgId: "CLU-001", fecha: "2026-03-15", responsable: "\xD3scar Cardona", rol: "Club", accion: "Registro p\xFAblico", de: "", a: "En revisi\xF3n", motivo: "" },
      { orgId: "CLU-001", fecha: "2026-03-18", responsable: "Sandra Mej\xEDa", rol: "Liga", accion: "Correcci\xF3n solicitada", de: "En revisi\xF3n", a: "En correcci\xF3n", motivo: "Falta el reconocimiento del ente municipal" },
      { orgId: "CLU-001", fecha: "2026-03-21", responsable: "\xD3scar Cardona", rol: "Club", accion: "Corregido y reenviado", de: "En correcci\xF3n", a: "En revisi\xF3n", motivo: "" },
      { orgId: "CLU-001", fecha: "2026-03-25", responsable: "Sandra Mej\xEDa", rol: "Liga", accion: "Habilitado por la Liga", de: "En revisi\xF3n", a: "Activo", motivo: "Documentaci\xF3n completa" }
    ];
    trail.forEach((e) => auditLog(e));
  }
  function seedCicloDemo() {
    if (allAudit("CLU-012").length) return;
    const M = "Mar\xEDa F. Rojas";
    [
      { orgId: "CLU-002", fecha: "2026-06-10", responsable: "Sandra Mej\xEDa", rol: "Liga", accion: "Cargue masivo", de: "", a: "Preinscrito", motivo: "" },
      { orgId: "LIG-005", fecha: "2026-06-01", responsable: "M\xF3nica Mart\xEDnez Ospina", rol: "Federaci\xF3n", accion: "Cargue masivo", de: "", a: "Preinscrito", motivo: "" },
      { orgId: "FED-057", fecha: "2026-04-04", responsable: "Camilo Duarte", rol: "Comit\xE9 (COC)", accion: "Cargue masivo", de: "", a: "Preinscrito", motivo: "" },
      { orgId: "CLU-012", fecha: "2026-09-20", responsable: "Mauricio Gil Restrepo", rol: "Club", accion: "Registro p\xFAblico", de: "", a: "En revisi\xF3n", motivo: "" },
      { orgId: "CLU-012", fecha: "2026-09-24", responsable: "Sandra Mej\xEDa", rol: "Liga", accion: "Correcci\xF3n solicitada", de: "En revisi\xF3n", a: "En correcci\xF3n", motivo: "Documentaci\xF3n incompleta \u2014 falta el reconocimiento deportivo del ente municipal" },
      { orgId: "CLU-008", fecha: "2026-05-28", responsable: "Diego Ospina Mar\xEDn", rol: "Liga", accion: "Rechazado", de: "En revisi\xF3n", a: "Rechazado", motivo: "Reconocimiento deportivo no v\xE1lido o vencido \u2014 venci\xF3 en enero de 2026" },
      { orgId: "LIG-007", fecha: "2026-04-15", responsable: "\xC1ngela Naranjo Rodr\xEDguez", rol: "Federaci\xF3n", accion: "Rechazado", de: "En revisi\xF3n", a: "Rechazado", motivo: "Datos del representante legal incorrectos" },
      { orgId: "LIG-008", fecha: "2026-08-12", responsable: M, rol: "Ministerio", accion: "Suspendido por el Ministerio", de: "Activo", a: "Suspendido", motivo: "Investigaci\xF3n disciplinaria abierta por la Inspecci\xF3n, Vigilancia y Control" },
      { orgId: "CLU-010", fecha: "2026-07-30", responsable: M, rol: "Ministerio", accion: "Suspendido por el Ministerio", de: "Activo", a: "Suspendido", motivo: "Reconocimiento deportivo vencido sin renovar" },
      { orgId: "FED-037", fecha: "2026-06-18", responsable: M, rol: "Ministerio", accion: "Suspendido por el Ministerio", de: "Activo", a: "Suspendido", motivo: "No present\xF3 informe de gesti\xF3n anual" }
    ].forEach((e) => auditLog(e));
  }
  function allSolicitudes() {
    return (readStore("solicitudes", []) || []).map((s) => ({ ...s }));
  }
  function solicitudesDeClub(clubId) {
    return allSolicitudes().filter((s) => s.clubId === clubId);
  }
  function territorioDesdeId(id) {
    if (!id || !String(id).startsWith(TER_PREFIX)) return null;
    const [depto, municipio] = String(id).slice(TER_PREFIX.length).split("/");
    return municipio ? { depto, municipio } : { depto };
  }
  function nombreActor(id) {
    const t = territorioDesdeId(id);
    if (t) return `${t.municipio ? "Encargado municipal" : "Encargado departamental"} \xB7 ${nombreTerritorio(t)}`;
    return (getOrganismo(id) || {}).nombre || id || "";
  }
  function rolesDelOrganismo(orgId2) {
    if (orgId2 === "MIN") return ROLES_MINISTERIO;
    const marcas = MARCAS[orgId2] || [];
    const tipo = (getOrganismo(orgId2) || {}).tipo;
    return CATALOGO_ROLES.filter((r) => (!r.soloTipo || r.soloTipo === tipo) && (r.principal || r.transversal || marcas.includes(r.marca)));
  }
  function usuariosDe(orgId2) {
    let list = readStore("usuarios", null);
    if (!list) {
      list = USUARIOS_SEED.map((u) => ({ ...u }));
      writeStore("usuarios", list);
    }
    const out = list.filter((u) => u.orgId === orgId2);
    if (orgId2 !== "MIN" && !out.some((u) => u.rol === "ADMIN")) {
      const o = getOrganismo(orgId2);
      if (o && o.repLegal) out.unshift({ id: `US-${orgId2}`, orgId: orgId2, rol: "ADMIN", nombre: `${o.repLegal.nombre} ${o.repLegal.apellido || ""}`.trim(), doc: `${o.repLegal.tipoDoc} ${o.repLegal.numDoc}`, correo: o.repLegal.correo, estado: o.estado === "Activo" ? "Activo" : "Invitado", creadoPor: nombreActor(o.parentId) || "Ministerio del Deporte", fecha: o.fechaRegistro, derivado: true });
    }
    return out.map((u) => ({ ...u }));
  }
  function invitarUsuario(orgId2, datos, meta = {}) {
    usuariosDe(orgId2);
    const list = readStore("usuarios", []) || [];
    const rec = { ...datos, id: "US-N" + String(list.length + 1).padStart(3, "0"), orgId: orgId2, estado: "Invitado", creadoPor: meta.creadoPor || "", fecha: _todayISO() };
    list.push(rec);
    writeStore("usuarios", list);
    auditLog({ orgId: orgId2 === "MIN" ? "" : orgId2, fecha: _todayISO(), responsable: meta.creadoPor || "", rol: meta.rol || "", accion: `Usuario invitado: ${rec.nombre}`, a: "Invitado", notif: true });
    return { ...rec };
  }
  function cambiarEstadoUsuario(id, estado, meta = {}) {
    const list = readStore("usuarios", []) || [];
    const i = list.findIndex((u) => u.id === id);
    if (i < 0) return null;
    list[i] = { ...list[i], estado };
    writeStore("usuarios", list);
    auditLog({ orgId: list[i].orgId === "MIN" ? "" : list[i].orgId, fecha: _todayISO(), responsable: meta.responsable || "", accion: `Usuario ${estado === "Desactivado" ? "desactivado" : "reactivado"}: ${list[i].nombre}`, a: estado });
    return { ...list[i] };
  }
  var COMITES, FEDERACIONES_COC, FEDERACIONES_FICTICIAS, LIGAS, CLUBES, DEPORTISTAS, SEED_ORGANISMOS, SEED_DEPORTISTAS, DEPORTES_SEED, DEPORTES_COMITE_EXTRA, _deportesComite, AF_DESDE, AFILIACIONES_EXTRA, STORE_PREFIX, SEED_FLAG, SEED_VERSION, _todayISO, TER_PREFIX, nombreTerritorio, MARCAS, CATALOGO_ROLES, ROLES_MINISTERIO, USUARIOS_SEED;
  var init_organismos_data = __esm({
    "shared/organismos-data.js"() {
      init_estados();
      COMITES = [
        { id: "COC", tipo: "comite", nombre: "Comit\xE9 Ol\xEDmpico Colombiano", nit: "860028097-1", sector: "Ol\xEDmpico", deporte: "\u2014", parentId: null, estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000100", nombre: "Camilo", apellido: "Duarte", correo: "presidencia@coc.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 (NQS) # 64-81" }, contacto: { telefono: "6015550001", correo: "contacto@coc.demo.co" }, fechaRegistro: "2025-11-02" },
        { id: "CPC", tipo: "comite", nombre: "Comit\xE9 Paral\xEDmpico Colombiano", nit: "830500110-4", sector: "Paral\xEDmpico", deporte: "\u2014", parentId: null, estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000101", nombre: "Marcela", apellido: "R\xEDos", correo: "presidencia@cpc.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Calle 63 # 47-06" }, contacto: { telefono: "6014801515", correo: "contacto@paralimpicocol.demo.co" }, fechaRegistro: "2025-11-05" },
        { id: "FSC", tipo: "comite", nombre: "Federaci\xF3n Sordol\xEDmpica de Colombia", nit: "900700221-2", sector: "Sordol\xEDmpico", deporte: "\u2014", parentId: null, estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000102", nombre: "Hern\xE1n", apellido: "P\xE9rez", correo: "presidencia@sordolimpico.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Cra. 48 # 20-114" }, contacto: { telefono: "6045551020", correo: "contacto@sordolimpico.demo.co" }, fechaRegistro: "2025-11-08" }
      ];
      FEDERACIONES_COC = [
        { id: "FED-001", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Actividades Subacu\xE1ticas", nit: "890315463-9", sector: "Ol\xEDmpico", deporte: "Actividades Subacu\xE1ticas", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000001", nombre: "Andr\xE9s", apellido: "Vargas Guzm\xE1n", correo: "presidencia@fedeactividadessubac.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 (NQS) # 64-81" }, contacto: { telefono: "6015550002", correo: "contacto@fedeactividadessubac.demo.co" }, fechaRegistro: "2026-02-02" },
        { id: "FED-002", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Ajedrez", nit: "860016595-0", sector: "Ol\xEDmpico", deporte: "Ajedrez", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000002", nombre: "Carolina", apellido: "Pineda Zuluaga", correo: "presidencia@fedeajedrez.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550003", correo: "contacto@fedeajedrez.demo.co" }, fechaRegistro: "2026-03-03" },
        { id: "FED-003", tipo: "federacion", nombre: "Federaci\xF3n Arqueros de Colombia", nit: "811030815-6", sector: "Ol\xEDmpico", deporte: "Arqueros de Colombia", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000003", nombre: "Fernando", apellido: "Escobar C\xE1rdenas", correo: "presidencia@fedearquerosdecolomb.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Carrera 66B No. 31A -15" }, contacto: { telefono: "6015550004", correo: "contacto@fedearquerosdecolomb.demo.co" }, fechaRegistro: "2026-04-04" },
        { id: "FED-004", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Atletismo", nit: "860075776-9", sector: "Ol\xEDmpico", deporte: "Atletismo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000004", nombre: "Diana", apellido: "Cano Reyes", correo: "presidencia@fedeatletismo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550005", correo: "contacto@fedeatletismo.demo.co" }, fechaRegistro: "2026-05-05" },
        { id: "FED-005", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Automovilismo Deportivo", nit: "860047439-2", sector: "Ol\xEDmpico", deporte: "Automovilismo Deportivo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000005", nombre: "Ricardo", apellido: "Ram\xEDrez Castro", correo: "presidencia@fedeautomovilismodep.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Calle 102 a No. 49a-24" }, contacto: { telefono: "6015550006", correo: "contacto@fedeautomovilismodep.demo.co" }, fechaRegistro: "2026-06-06" },
        { id: "FED-006", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de B\xE1dminton", nit: "900094889-8", sector: "Ol\xEDmpico", deporte: "B\xE1dminton", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000006", nombre: "Marcela", apellido: "C\xE1rdenas Escobar", correo: "presidencia@fedebadminton.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Transv. 21 BIS No. 60-35/39 Barrio San Luis" }, contacto: { telefono: "6015550007", correo: "contacto@fedebadminton.demo.co" }, fechaRegistro: "2026-01-07" },
        { id: "FED-007", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Baile Deportivo", nit: "900856525-3", sector: "Ol\xEDmpico", deporte: "Baile Deportivo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000007", nombre: "Juli\xE1n", apellido: "Salazar L\xF3pez", correo: "presidencia@fedebailedeportivo.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 59A #2c-67" }, contacto: { telefono: "6015550008", correo: "contacto@fedebailedeportivo.demo.co" }, fechaRegistro: "2026-02-08" },
        { id: "FED-008", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Baloncesto", nit: "860038199-1", sector: "Ol\xEDmpico", deporte: "Baloncesto", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000008", nombre: "Paola", apellido: "Franco Arango", correo: "presidencia@fedebaloncesto.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Avenida Carrera 30 # 64-81" }, contacto: { telefono: "6015550009", correo: "contacto@fedebaloncesto.demo.co" }, fechaRegistro: "2026-03-09" },
        { id: "FED-009", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Balonmano", nit: "900359754-1", sector: "Ol\xEDmpico", deporte: "Balonmano", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000009", nombre: "Sebasti\xE1n", apellido: "Hern\xE1ndez G\xF3mez", correo: "presidencia@fedebalonmano.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Carrera 36 No. 5B3-62 Piso 2 Oficina 201" }, contacto: { telefono: "6015550010", correo: "contacto@fedebalonmano.demo.co" }, fechaRegistro: "2026-04-10" },
        { id: "FED-010", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de B\xE9isbol", nit: "890480480-1", sector: "Ol\xEDmpico", deporte: "B\xE9isbol", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000010", nombre: "Natalia", apellido: "Mej\xEDa Su\xE1rez", correo: "presidencia@fedebeisbol.demo.co" }, ubicacion: { depto: "Bolivar", ciudad: "Cartagena", zona: "Urbana", direccion: "Centro la Matuna Edificio CONCASA Of. 404" }, contacto: { telefono: "6015550011", correo: "contacto@fedebeisbol.demo.co" }, fechaRegistro: "2026-05-11" },
        { id: "FED-011", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Billar", nit: "860061869-4", sector: "Ol\xEDmpico", deporte: "Billar", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000011", nombre: "Camilo", apellido: "Arango Franco", correo: "presidencia@fedebillar.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Oficina 402" }, contacto: { telefono: "6015550012", correo: "contacto@fedebillar.demo.co" }, fechaRegistro: "2026-06-12" },
        { id: "FED-012", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Bowling", nit: "860533073-5", sector: "Ol\xEDmpico", deporte: "Bowling", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000012", nombre: "Adriana", apellido: "Bravo Rojas", correo: "presidencia@fedebowling.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Avda. Calle 63 No. 68-99 2do. Piso Bolera El Salitre" }, contacto: { telefono: "6015550013", correo: "contacto@fedebowling.demo.co" }, fechaRegistro: "2026-01-13" },
        { id: "FED-013", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Boxeo", nit: "800231411-7", sector: "Ol\xEDmpico", deporte: "Boxeo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000013", nombre: "Mauricio", apellido: "Rodr\xEDguez Naranjo", correo: "presidencia@fedeboxeo.demo.co" }, ubicacion: { depto: "Atlantico", ciudad: "Barranquilla", zona: "Urbana", direccion: "Cra. 38 No. 52-52 Edificio JT Oficina 1" }, contacto: { telefono: "6015550014", correo: "contacto@fedeboxeo.demo.co" }, fechaRegistro: "2026-02-14" },
        { id: "FED-014", tipo: "federacion", nombre: "Federaci\xF3n Clubes de Bridge de Colombia", nit: "900572599-8", sector: "Ol\xEDmpico", deporte: "Bridge", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000014", nombre: "Luc\xEDa", apellido: "Castro Ram\xEDrez", correo: "presidencia@fedebridge.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Carrera 7 A No. 69 - 07 Barrio Quinta Camacho" }, contacto: { telefono: "6015550015", correo: "contacto@fedebridge.demo.co" }, fechaRegistro: "2026-03-15" },
        { id: "FED-015", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Canotaje", nit: "830083646-4", sector: "Ol\xEDmpico", deporte: "Canotaje", parentId: "COC", estado: "En revisi\xF3n", repLegal: { tipoDoc: "CC", numDoc: "10000015", nombre: "Gustavo", apellido: "Quintero Betancur", correo: "presidencia@fedecanotaje.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Transversal 21 bis No. 60-35/39 Teusaquillo" }, contacto: { telefono: "6015550016", correo: "contacto@fedecanotaje.demo.co" }, fechaRegistro: "2026-04-16" },
        { id: "FED-016", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Ciclismo", nit: "860020863-5", sector: "Ol\xEDmpico", deporte: "Ciclismo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000016", nombre: "\xC1ngela", apellido: "Naranjo Rodr\xEDguez", correo: "presidencia@fedeciclismo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Carrera 47 No. 106 A - 37 Barrio Estoril" }, contacto: { telefono: "6015550017", correo: "contacto@fedeciclismo.demo.co" }, fechaRegistro: "2026-05-17" },
        { id: "FED-017", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Coleo", nit: "822003697-9", sector: "Ol\xEDmpico", deporte: "Coleo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000017", nombre: "Felipe", apellido: "Zuluaga Pineda", correo: "presidencia@fedecoleo.demo.co" }, ubicacion: { depto: "Meta", ciudad: "Villavicencio", zona: "Urbana", direccion: "Camino Ganadero Parque las Malocas Centro Ecuestre Of. 04" }, contacto: { telefono: "6015550018", correo: "contacto@fedecoleo.demo.co" }, fechaRegistro: "2026-06-18" },
        { id: "FED-018", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Deportes A\xE9reos", nit: "830066529-9", sector: "Ol\xEDmpico", deporte: "Deportes A\xE9reos", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000018", nombre: "Sandra", apellido: "Torres Duarte", correo: "presidencia@fededeportesaereos.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "carrera 26 # 72-73" }, contacto: { telefono: "6015550019", correo: "contacto@fededeportesaereos.demo.co" }, fechaRegistro: "2026-01-19" },
        { id: "FED-019", tipo: "federacion", nombre: "Federaci\xF3n Colombiana Deportiva Militar", nit: "800230729-9", sector: "Ol\xEDmpico", deporte: "Deportiva Militar", parentId: "COC", estado: "En revisi\xF3n", repLegal: { tipoDoc: "CC", numDoc: "10000019", nombre: "\xD3scar", apellido: "Su\xE1rez Mej\xEDa", correo: "presidencia@fededeportivamilitar.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra. 59a # 44b-29 Barrio la Esmeralda" }, contacto: { telefono: "6015550020", correo: "contacto@fededeportivamilitar.demo.co" }, fechaRegistro: "2026-02-20" },
        { id: "FED-020", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Disco Volador", nit: "901154209-1", sector: "Ol\xEDmpico", deporte: "Disco Volador", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000020", nombre: "Valeria", apellido: "Molina Cort\xE9s", correo: "presidencia@fedediscovolador.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550021", correo: "contacto@fedediscovolador.demo.co" }, fechaRegistro: "2026-03-21" },
        { id: "FED-021", tipo: "federacion", nombre: "Federaci\xF3n Ecuestre de Colombia", nit: "860025991-2", sector: "Ol\xEDmpico", deporte: "Ecuestre", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000021", nombre: "Hern\xE1n", apellido: "Duarte Torres", correo: "presidencia@fedeecuestre.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Calle 98 No. 21 - 36 Oficina 602 Edificio Centro 98" }, contacto: { telefono: "6015550022", correo: "contacto@fedeecuestre.demo.co" }, fechaRegistro: "2026-04-22" },
        { id: "FED-022", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Escalada Deportiva", nit: "900645499-4", sector: "Ol\xEDmpico", deporte: "Escalada Deportiva", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000022", nombre: "Claudia", apellido: "L\xF3pez Salazar", correo: "presidencia@fedeescaladadeportiv.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra 21 # 50-34" }, contacto: { telefono: "6015550023", correo: "contacto@fedeescaladadeportiv.demo.co" }, fechaRegistro: "2026-05-23" },
        { id: "FED-023", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Esgrima", nit: "830016532-8", sector: "Ol\xEDmpico", deporte: "Esgrima", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000023", nombre: "Rodrigo", apellido: "Ospina Mart\xEDnez", correo: "presidencia@fedeesgrima.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Avenida Ciudad de Quito #64-81 oficina 602" }, contacto: { telefono: "6015550024", correo: "contacto@fedeesgrima.demo.co" }, fechaRegistro: "2026-06-24" },
        { id: "FED-024", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Esqu\xED N\xE1utico y Wakeboard", nit: "860503520-8", sector: "Ol\xEDmpico", deporte: "Esqu\xED N\xE1utico y Wakeboard", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000024", nombre: "Patricia", apellido: "Betancur Quintero", correo: "presidencia@fedeesquinauticoywak.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550025", correo: "contacto@fedeesquinauticoywak.demo.co" }, fechaRegistro: "2026-01-25" },
        { id: "FED-025", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Fisicoculturismo", nit: "900134600-1", sector: "Ol\xEDmpico", deporte: "Fisicoculturismo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000025", nombre: "Iv\xE1n", apellido: "Reyes Cano", correo: "presidencia@fedefisicoculturismo.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Palmira", zona: "Urbana", direccion: "Calle 12 C No. 24 A - 119 Barrio Las Americas" }, contacto: { telefono: "6015550026", correo: "contacto@fedefisicoculturismo.demo.co" }, fechaRegistro: "2026-02-26" },
        { id: "FED-026", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de F\xFAtbol", nit: "860033879-9", sector: "Ol\xEDmpico", deporte: "F\xFAtbol", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000026", nombre: "M\xF3nica", apellido: "Mart\xEDnez Ospina", correo: "presidencia@fedefutbol.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra. 45 A No. 94-06 Pisos 6 7 y 8" }, contacto: { telefono: "6015550027", correo: "contacto@fedefutbol.demo.co" }, fechaRegistro: "2026-03-27" },
        { id: "FED-027", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de F\xFAtbol de Sal\xF3n", nit: "860052688-1", sector: "Ol\xEDmpico", deporte: "F\xFAtbol de Sal\xF3n", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000027", nombre: "Alberto", apellido: "Rojas Bravo", correo: "presidencia@fedefutboldesalon.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra 26a #61c-07 Campin" }, contacto: { telefono: "6015550028", correo: "contacto@fedefutboldesalon.demo.co" }, fechaRegistro: "2026-04-01" },
        { id: "FED-028", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Gimnasia", nit: "860535259-7", sector: "Ol\xEDmpico", deporte: "Gimnasia", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000028", nombre: "Liliana", apellido: "Guzm\xE1n Vargas", correo: "presidencia@fedegimnasia.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550029", correo: "contacto@fedegimnasia.demo.co" }, fechaRegistro: "2026-05-02" },
        { id: "FED-029", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Golf", nit: "860006815-3", sector: "Ol\xEDmpico", deporte: "Golf", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000029", nombre: "Nicol\xE1s", apellido: "Cort\xE9s Molina", correo: "presidencia@fedegolf.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Carrera 7a No. 72 - 64 Interior 30 Chapinero" }, contacto: { telefono: "6015550030", correo: "contacto@fedegolf.demo.co" }, fechaRegistro: "2026-06-03" },
        { id: "FED-030", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Jiu-Jitsu", nit: "900123386-0", sector: "Ol\xEDmpico", deporte: "Jiu-Jitsu", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000030", nombre: "Beatriz", apellido: "G\xF3mez Hern\xE1ndez", correo: "presidencia@fedejiujitsu.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Piso 7" }, contacto: { telefono: "6015550031", correo: "contacto@fedejiujitsu.demo.co" }, fechaRegistro: "2026-01-04" },
        { id: "FED-031", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Judo", nit: "860532945-8", sector: "Ol\xEDmpico", deporte: "Judo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000031", nombre: "Andr\xE9s", apellido: "Vargas Guzm\xE1n", correo: "presidencia@fedejudo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Piso 4 Of. 407" }, contacto: { telefono: "6015550032", correo: "contacto@fedejudo.demo.co" }, fechaRegistro: "2026-02-05" },
        { id: "FED-032", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de K\xE1rate Do", nit: "800101126-5", sector: "Ol\xEDmpico", deporte: "K\xE1rate Do", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000032", nombre: "Carolina", apellido: "Pineda Zuluaga", correo: "presidencia@fedekaratedo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Piso 4" }, contacto: { telefono: "6015550033", correo: "contacto@fedekaratedo.demo.co" }, fechaRegistro: "2026-03-06" },
        { id: "FED-033", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Karts", nit: "860065896-1", sector: "Ol\xEDmpico", deporte: "Karts", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000033", nombre: "Fernando", apellido: "Escobar C\xE1rdenas", correo: "presidencia@fedekarts.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550034", correo: "contacto@fedekarts.demo.co" }, fechaRegistro: "2026-04-07" },
        { id: "FED-034", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Levantamiento de Pesas", nit: "890480912-1", sector: "Ol\xEDmpico", deporte: "Levantamiento de Pesas", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000034", nombre: "Diana", apellido: "Cano Reyes", correo: "presidencia@fedelevantamientodep.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Cra. 39 No. 9 - 31 Santiago de Cali" }, contacto: { telefono: "6015550035", correo: "contacto@fedelevantamientodep.demo.co" }, fechaRegistro: "2026-05-08" },
        { id: "FED-035", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Lucha", nit: "890310137-1", sector: "Ol\xEDmpico", deporte: "Lucha", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000035", nombre: "Ricardo", apellido: "Ram\xEDrez Castro", correo: "presidencia@fedelucha.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Calle 45 FF No. 75 - 37" }, contacto: { telefono: "6015550036", correo: "contacto@fedelucha.demo.co" }, fechaRegistro: "2026-06-09" },
        { id: "FED-036", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Motociclismo", nit: "800176937-3", sector: "Ol\xEDmpico", deporte: "Motociclismo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000036", nombre: "Marcela", apellido: "C\xE1rdenas Escobar", correo: "presidencia@fedemotociclismo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Oficina 706" }, contacto: { telefono: "6015550037", correo: "contacto@fedemotociclismo.demo.co" }, fechaRegistro: "2026-01-10" },
        { id: "FED-037", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Moton\xE1utica", nit: "811022609-1", sector: "Ol\xEDmpico", deporte: "Moton\xE1utica", parentId: "COC", estado: "Suspendido", repLegal: { tipoDoc: "CC", numDoc: "10000037", nombre: "Juli\xE1n", apellido: "Salazar L\xF3pez", correo: "presidencia@fedemotonautica.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Calle 45 # 66B-15 Salitre Greco" }, contacto: { telefono: "6015550038", correo: "contacto@fedemotonautica.demo.co" }, fechaRegistro: "2026-02-11" },
        { id: "FED-038", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Nataci\xF3n", nit: "890308001-0", sector: "Ol\xEDmpico", deporte: "Nataci\xF3n", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000038", nombre: "Paola", apellido: "Franco Arango", correo: "presidencia@fedenatacion.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 9B No. 27 - 49 Barrio Champana" }, contacto: { telefono: "6015550039", correo: "contacto@fedenatacion.demo.co" }, fechaRegistro: "2026-03-12" },
        { id: "FED-039", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Orientaci\xF3n", nit: "804013044-7", sector: "Ol\xEDmpico", deporte: "Orientaci\xF3n", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000039", nombre: "Sebasti\xE1n", apellido: "Hern\xE1ndez G\xF3mez", correo: "presidencia@fedeorientacion.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550040", correo: "contacto@fedeorientacion.demo.co" }, fechaRegistro: "2026-04-13" },
        { id: "FED-040", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Patinaje", nit: "860077223-7", sector: "Ol\xEDmpico", deporte: "Patinaje", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000040", nombre: "Alberto", apellido: "Herrera", correo: "presidencia@fedepatinaje.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra. 74 No. 25 F - 10 Barrio Modelia" }, contacto: { telefono: "6015550041", correo: "contacto@fedepatinaje.demo.co" }, fechaRegistro: "2026-05-14" },
        { id: "FED-041", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Porrismo", nit: "901057369-6", sector: "Ol\xEDmpico", deporte: "Porrismo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000041", nombre: "Camilo", apellido: "Arango Franco", correo: "presidencia@fedeporrismo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra 11 #146-75 Ed. 147" }, contacto: { telefono: "6015550042", correo: "contacto@fedeporrismo.demo.co" }, fechaRegistro: "2026-06-15" },
        { id: "FED-042", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Rugby", nit: "900429096-4", sector: "Ol\xEDmpico", deporte: "Rugby", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000042", nombre: "Adriana", apellido: "Bravo Rojas", correo: "presidencia@federugby.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Calle 59 #70-124" }, contacto: { telefono: "6015550043", correo: "contacto@federugby.demo.co" }, fechaRegistro: "2026-01-16" },
        { id: "FED-043", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Sambo", nit: "900262915-2", sector: "Ol\xEDmpico", deporte: "Sambo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000043", nombre: "Mauricio", apellido: "Rodr\xEDguez Naranjo", correo: "presidencia@fedesambo.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Carrera 38A No. 7-05 El Templete" }, contacto: { telefono: "6015550044", correo: "contacto@fedesambo.demo.co" }, fechaRegistro: "2026-02-17" },
        { id: "FED-044", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Savate", nit: "901239083-7", sector: "Ol\xEDmpico", deporte: "Savate", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000044", nombre: "Luc\xEDa", apellido: "Castro Ram\xEDrez", correo: "presidencia@fedesavate.demo.co" }, ubicacion: { depto: "Tolima", ciudad: "Ibagu\xE9", zona: "Urbana", direccion: "Urbanizacion La Maria Parte Baja Casa 20" }, contacto: { telefono: "6015550045", correo: "contacto@fedesavate.demo.co" }, fechaRegistro: "2026-03-18" },
        { id: "FED-045", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Softbol", nit: "890401221-1", sector: "Ol\xEDmpico", deporte: "Softbol", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000045", nombre: "Gustavo", apellido: "Quintero Betancur", correo: "presidencia@fedesoftbol.demo.co" }, ubicacion: { depto: "Bolivar", ciudad: "Cartagena", zona: "Urbana", direccion: "Estadio de Softbol de Chiquinquira" }, contacto: { telefono: "6015550046", correo: "contacto@fedesoftbol.demo.co" }, fechaRegistro: "2026-04-19" },
        { id: "FED-046", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Squash", nit: "800045466-4", sector: "Ol\xEDmpico", deporte: "Squash", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000046", nombre: "\xC1ngela", apellido: "Naranjo Rodr\xEDguez", correo: "presidencia@fedesquash.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550047", correo: "contacto@fedesquash.demo.co" }, fechaRegistro: "2026-05-20" },
        { id: "FED-047", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Surf", nit: "901091612-5", sector: "Ol\xEDmpico", deporte: "Surf", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000047", nombre: "Felipe", apellido: "Zuluaga Pineda", correo: "presidencia@fedesurf.demo.co" }, ubicacion: { depto: "Bolivar", ciudad: "Cartagena", zona: "Urbana", direccion: "Isla Tierra Bomba Av. Principal Cabana Vista Hermosa" }, contacto: { telefono: "6015550048", correo: "contacto@fedesurf.demo.co" }, fechaRegistro: "2026-06-21" },
        { id: "FED-048", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Taekwondo", nit: "860524134-8", sector: "Ol\xEDmpico", deporte: "Taekwondo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000048", nombre: "Sandra", apellido: "Torres Duarte", correo: "presidencia@fedetaekwondo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Oficina 603" }, contacto: { telefono: "6015550049", correo: "contacto@fedetaekwondo.demo.co" }, fechaRegistro: "2026-01-22" },
        { id: "FED-049", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Tejo", nit: "800078980-0", sector: "Ol\xEDmpico", deporte: "Tejo", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000049", nombre: "\xD3scar", apellido: "Su\xE1rez Mej\xEDa", correo: "presidencia@fedetejo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550050", correo: "contacto@fedetejo.demo.co" }, fechaRegistro: "2026-02-23" },
        { id: "FED-050", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Tenis", nit: "860030468-1", sector: "Ol\xEDmpico", deporte: "Tenis", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000050", nombre: "Valeria", apellido: "Molina Cort\xE9s", correo: "presidencia@fedetenis.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Carrera 30 NQS No. 64A-70 Piso 5 Of. 506" }, contacto: { telefono: "6015550051", correo: "contacto@fedetenis.demo.co" }, fechaRegistro: "2026-03-24" },
        { id: "FED-051", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Tenis de Mesa", nit: "890106273-1", sector: "Ol\xEDmpico", deporte: "Tenis de Mesa", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000051", nombre: "Hern\xE1n", apellido: "Duarte Torres", correo: "presidencia@fedetenisdemesa.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC costado occidental" }, contacto: { telefono: "6015550052", correo: "contacto@fedetenisdemesa.demo.co" }, fechaRegistro: "2026-04-25" },
        { id: "FED-052", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Tiro y Caza Deportiva", nit: "860008926-1", sector: "Ol\xEDmpico", deporte: "Tiro y Caza Deportiva", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000052", nombre: "Claudia", apellido: "L\xF3pez Salazar", correo: "presidencia@fedetiroycazadeporti.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC Oficina 606" }, contacto: { telefono: "6015550053", correo: "contacto@fedetiroycazadeporti.demo.co" }, fechaRegistro: "2026-05-26" },
        { id: "FED-053", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Triatl\xF3n", nit: "800009065-1", sector: "Ol\xEDmpico", deporte: "Triatl\xF3n", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000053", nombre: "Rodrigo", apellido: "Ospina Mart\xEDnez", correo: "presidencia@fedetriatlon.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Carrera 27 #5 OESTE - 05" }, contacto: { telefono: "6015550054", correo: "contacto@fedetriatlon.demo.co" }, fechaRegistro: "2026-06-27" },
        { id: "FED-054", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Vela", nit: "860045920-5", sector: "Ol\xEDmpico", deporte: "Vela", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000054", nombre: "Patricia", apellido: "Betancur Quintero", correo: "presidencia@fedevela.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av. Cra. 30 # 64-81 Edificio COC" }, contacto: { telefono: "6015550055", correo: "contacto@fedevela.demo.co" }, fechaRegistro: "2026-01-01" },
        { id: "FED-055", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Voleibol", nit: "860045666-9", sector: "Ol\xEDmpico", deporte: "Voleibol", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000055", nombre: "Iv\xE1n", apellido: "Reyes Cano", correo: "presidencia@fedevoleibol.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Av Cra 30 # 64-81 Oficina 702" }, contacto: { telefono: "6015550056", correo: "contacto@fedevoleibol.demo.co" }, fechaRegistro: "2026-02-02" },
        { id: "FED-056", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Wushu", nit: "809011909-1", sector: "Ol\xEDmpico", deporte: "Wushu", parentId: "COC", estado: "Activo", repLegal: { tipoDoc: "CC", numDoc: "10000056", nombre: "M\xF3nica", apellido: "Mart\xEDnez Ospina", correo: "presidencia@fedewushu.demo.co" }, ubicacion: { depto: "Tolima", ciudad: "Ibagu\xE9", zona: "Urbana", direccion: "Calle 18 No 16-30 Urbanizacion la Aurora" }, contacto: { telefono: "6015550057", correo: "contacto@fedewushu.demo.co" }, fechaRegistro: "2026-03-03" },
        { id: "FED-057", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Remo", nit: "901375567-1", sector: "Ol\xEDmpico", deporte: "Remo", parentId: "COC", estado: "Preinscrito", repLegal: { tipoDoc: "CC", numDoc: "10000057", nombre: "Alberto", apellido: "Rojas Bravo", correo: "presidencia@federemo.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 9 # 37-06 Secretaria de Deportes de Cali" }, contacto: { telefono: "6015550058", correo: "contacto@federemo.demo.co" }, fechaRegistro: "2026-04-04" }
      ];
      FEDERACIONES_FICTICIAS = [
        { id: "FED-P01", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Para Atletismo", nit: "901500001-1", sector: "Paral\xEDmpico", deporte: "Para Atletismo", parentId: "CPC", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000201", nombre: "Laura", apellido: "Mendoza R\xEDos", correo: "presidencia@fedeparaatletismo.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Calle 63 # 47-06 Of. 201" }, contacto: { telefono: "6014809090", correo: "contacto@fedeparaatletismo.demo.co" }, fechaRegistro: "2026-02-18" },
        { id: "FED-P02", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Para Nataci\xF3n", nit: "901500002-2", sector: "Paral\xEDmpico", deporte: "Para Nataci\xF3n", parentId: "CPC", estado: "En revisi\xF3n", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000202", nombre: "Diego", apellido: "Vargas Pe\xF1a", correo: "presidencia@fedeparanatacion.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Cra. 36 # 5B-62" }, contacto: { telefono: "6024889090", correo: "contacto@fedeparanatacion.demo.co" }, fechaRegistro: "2026-05-09" },
        { id: "FED-S01", tipo: "federacion", nombre: "Federaci\xF3n Colombiana de Atletismo de Sordos", nit: "901500003-3", sector: "Sordol\xEDmpico", deporte: "Atletismo de Sordos", parentId: "FSC", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000203", nombre: "Sof\xEDa", apellido: "Guerrero Le\xF3n", correo: "presidencia@fedesordosbaloncesto.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Cra. 48 # 20-114 Of. 3" }, contacto: { telefono: "6045553030", correo: "contacto@fedesordosbaloncesto.demo.co" }, fechaRegistro: "2026-03-28" }
      ];
      LIGAS = [
        { id: "LIG-001", tipo: "liga", nombre: "Liga de Patinaje del Valle", nit: "805010001-1", sector: "Ol\xEDmpico", deporte: "Patinaje", parentId: "FED-040", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000301", nombre: "Sandra", apellido: "Mej\xEDa", correo: "direccion@ligapatinajevalle.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 5 # 42-00 Unidad Deportiva Alberto Galindo" }, contacto: { telefono: "6024010101", correo: "contacto@ligapatinajevalle.demo.co" }, fechaRegistro: "2026-03-10" },
        { id: "LIG-002", tipo: "liga", nombre: "Liga de Patinaje de Antioquia", nit: "805010002-2", sector: "Ol\xEDmpico", deporte: "Patinaje", parentId: "FED-040", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000302", nombre: "Carlos", apellido: "Estrada Ruiz", correo: "direccion@ligapatinajeant.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Cra. 70 # 48-70 Estadio Atanasio Girardot" }, contacto: { telefono: "6044020202", correo: "contacto@ligapatinajeant.demo.co" }, fechaRegistro: "2026-03-14" },
        { id: "LIG-003", tipo: "liga", nombre: "Liga de Patinaje de Bogot\xE1", nit: "805010003-3", sector: "Ol\xEDmpico", deporte: "Patinaje", parentId: "FED-040", estado: "En revisi\xF3n", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000303", nombre: "Paula", apellido: "Rinc\xF3n D\xEDaz", correo: "direccion@ligapatinajebogota.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra. 60 # 63-00 Unidad Deportiva El Salitre" }, contacto: { telefono: "6014030303", correo: "contacto@ligapatinajebogota.demo.co" }, fechaRegistro: "2026-05-02" },
        { id: "LIG-004", tipo: "liga", nombre: "Liga de F\xFAtbol del Valle", nit: "805010004-4", sector: "Ol\xEDmpico", deporte: "F\xFAtbol", parentId: "FED-026", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000304", nombre: "Andr\xE9s", apellido: "Lozano Gil", correo: "direccion@ligafutbolvalle.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 5 # 50-00" }, contacto: { telefono: "6024040404", correo: "contacto@ligafutbolvalle.demo.co" }, fechaRegistro: "2026-02-22" },
        { id: "LIG-005", tipo: "liga", nombre: "Liga de F\xFAtbol de Antioquia", nit: "805010005-5", sector: "Ol\xEDmpico", deporte: "F\xFAtbol", parentId: "FED-026", estado: "Preinscrito", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000305", nombre: "Mariana", apellido: "Ospina Cano", correo: "direccion@ligafutbolant.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Cra. 74 # 48-10" }, contacto: { telefono: "6044050505", correo: "contacto@ligafutbolant.demo.co" }, fechaRegistro: "2026-06-01" },
        { id: "LIG-006", tipo: "liga", nombre: "Liga de Nataci\xF3n del Valle", nit: "805010006-6", sector: "Ol\xEDmpico", deporte: "Nataci\xF3n", parentId: "FED-038", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000306", nombre: "Diego", apellido: "Ospina Mar\xEDn", correo: "direccion@liganatacionvalle.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 5 # 42-40 Complejo Acu\xE1tico" }, contacto: { telefono: "6024060606", correo: "contacto@liganatacionvalle.demo.co" }, fechaRegistro: "2026-02-28" },
        { id: "LIG-007", tipo: "liga", nombre: "Liga de Ciclismo de Antioquia", nit: "805010007-7", sector: "Ol\xEDmpico", deporte: "Ciclismo", parentId: "FED-016", estado: "Rechazado", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000307", nombre: "Juli\xE1n", apellido: "C\xE1rdenas V\xE9lez", correo: "direccion@ligaciclismoant.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Vel\xF3dromo Mart\xEDn Emilio Cochise Rodr\xEDguez" }, contacto: { telefono: "6044070707", correo: "contacto@ligaciclismoant.demo.co" }, fechaRegistro: "2026-04-11" },
        { id: "LIG-008", tipo: "liga", nombre: "Liga de Ciclismo de Bogot\xE1", nit: "805010008-8", sector: "Ol\xEDmpico", deporte: "Ciclismo", parentId: "FED-016", estado: "Suspendido", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000308", nombre: "Natalia", apellido: "Pe\xF1a Rojas", correo: "direccion@ligaciclismobogota.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra. 60 # 57-00 Unidad Deportiva El Salitre" }, contacto: { telefono: "6014080808", correo: "contacto@ligaciclismobogota.demo.co" }, fechaRegistro: "2026-01-30" },
        /* v1.11.0 · encargado municipal (Arauca): su territorio tiene un club activo. */
        { id: "LIG-009", tipo: "liga", nombre: "Liga de Voleibol de Arauca", nit: "805010009-9", sector: "Ol\xEDmpico", deporte: "Voleibol", parentId: "FED-055", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000309", nombre: "Ximena", apellido: "Rangel Duarte", correo: "direccion@ligavoleiaraucana.demo.co" }, ubicacion: { depto: "Arauca", ciudad: "Arauca", zona: "Urbana", direccion: "Calle 20 # 21-30" }, contacto: { telefono: "6078851009", correo: "contacto@ligavoleiaraucana.demo.co" }, fechaRegistro: "2026-02-10" }
      ];
      CLUBES = [
        { id: "CLU-001", tipo: "club", nombre: "Club Pat\xEDn Cali", nit: "805020001-1", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "profesional", parentId: "LIG-001", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000401", nombre: "\xD3scar", apellido: "Cardona", correo: "admin@clubpatincali.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Cra. 39 # 5-20 Barrio San Fernando" }, contacto: { telefono: "6025010101", correo: "contacto@clubpatincali.demo.co" }, fechaRegistro: "2026-04-02" },
        { id: "CLU-002", tipo: "club", nombre: "Club Ruedas del Sur", nit: "805020002-2", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "escuela", parentId: "LIG-001", estado: "Preinscrito", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000402", nombre: "Carolina", apellido: "Zapata R\xEDos", correo: "admin@ruedasdelsur.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Palmira", zona: "Urbana", direccion: "Calle 30 # 28-15" }, contacto: { telefono: "6025020202", correo: "contacto@ruedasdelsur.demo.co" }, fechaRegistro: "2026-06-10" },
        { id: "CLU-003", tipo: "club", nombre: "Club Pat\xEDn Vallecaucano", nit: "805020003-3", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "promotor", parentId: "LIG-001", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000403", nombre: "Felipe", apellido: "Mu\xF1oz Cano", correo: "admin@patinvallecaucano.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Cra. 8 # 20-40" }, contacto: { telefono: "6025030303", correo: "contacto@patinvallecaucano.demo.co" }, fechaRegistro: "2026-04-15" },
        { id: "CLU-004", tipo: "club", nombre: "Club Patinaje Antioquia Norte", nit: "805020004-4", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "promotor", parentId: "LIG-002", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000404", nombre: "Valentina", apellido: "R\xEDos Duque", correo: "admin@patinajeantnorte.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Bello", zona: "Urbana", direccion: "Calle 50 # 55-20" }, contacto: { telefono: "6045040404", correo: "contacto@patinajeantnorte.demo.co" }, fechaRegistro: "2026-04-20" },
        { id: "CLU-005", tipo: "club", nombre: "Club Velocidad Medell\xEDn", nit: "805020005-5", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "profesional", parentId: "LIG-002", estado: "En revisi\xF3n", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000405", nombre: "Santiago", apellido: "Herrera Cano", correo: "admin@velocidadmedellin.demo.co" }, ubicacion: { depto: "Antioquia", ciudad: "Medell\xEDn", zona: "Urbana", direccion: "Cra. 65 # 44-50" }, contacto: { telefono: "6045050505", correo: "contacto@velocidadmedellin.demo.co" }, fechaRegistro: "2026-05-18" },
        { id: "CLU-006", tipo: "club", nombre: "Club F\xFAtbol Cali Junior", nit: "805020006-6", sector: "Ol\xEDmpico", deporte: "F\xFAtbol", tipoClub: "escuela", parentId: "LIG-004", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000406", nombre: "Camila", apellido: "Rojas V\xE9lez", correo: "admin@calijunior.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 16 # 100-00" }, contacto: { telefono: "6025060606", correo: "contacto@calijunior.demo.co" }, fechaRegistro: "2026-03-05" },
        { id: "CLU-007", tipo: "club", nombre: "Club Deportivo Aguas del Valle", nit: "805020007-7", sector: "Ol\xEDmpico", deporte: "Nataci\xF3n", tipoClub: "profesional", parentId: "LIG-006", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000407", nombre: "Isabella", apellido: "Torres Pe\xF1a", correo: "admin@aguasdelvalle.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Cali", zona: "Urbana", direccion: "Calle 5 # 42-42" }, contacto: { telefono: "6025070707", correo: "contacto@aguasdelvalle.demo.co" }, fechaRegistro: "2026-03-16" },
        { id: "CLU-008", tipo: "club", nombre: "Club Nataci\xF3n Pac\xEDfico", nit: "805020008-8", sector: "Ol\xEDmpico", deporte: "Nataci\xF3n", tipoClub: "promotor", parentId: "LIG-006", estado: "Rechazado", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000408", nombre: "Mateo", apellido: "Angulo Mena", correo: "admin@natacionpacifico.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Buenaventura", zona: "Urbana", direccion: "Cra. 3 # 5-30" }, contacto: { telefono: "6025080808", correo: "contacto@natacionpacifico.demo.co" }, fechaRegistro: "2026-05-25" },
        { id: "CLU-009", tipo: "club", nombre: "Club Pat\xEDn Bogot\xE1", nit: "805020009-9", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "promotor", parentId: "LIG-003", estado: "En revisi\xF3n", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000409", nombre: "Daniela", apellido: "Su\xE1rez Gil", correo: "admin@patinbogota.demo.co" }, ubicacion: { depto: "Cundinamarca", ciudad: "Bogot\xE1", zona: "Urbana", direccion: "Cra. 60 # 63-20" }, contacto: { telefono: "6015090909", correo: "contacto@patinbogota.demo.co" }, fechaRegistro: "2026-05-12" },
        { id: "CLU-010", tipo: "club", nombre: "Club Rueda Libre Palmira", nit: "805020010-0", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "escuela", parentId: "LIG-001", estado: "Suspendido", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000410", nombre: "Andr\xE9s", apellido: "Caicedo Mora", correo: "admin@ruedalibrepalmira.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Palmira", zona: "Urbana", direccion: "Calle 31 # 29-10" }, contacto: { telefono: "6025101010", correo: "contacto@ruedalibrepalmira.demo.co" }, fechaRegistro: "2026-01-28" },
        /* Devuelto a corrección por la Liga del Valle (ciclo del organismo, Fase 1). */
        { id: "CLU-012", tipo: "club", nombre: "Club Halcones de Tulu\xE1", nit: "805020012-3", sector: "Ol\xEDmpico", deporte: "Patinaje", tipoClub: "promotor", parentId: "LIG-001", estado: "En correcci\xF3n", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000412", nombre: "Mauricio", apellido: "Gil Restrepo", correo: "admin@halconestulua.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Tulu\xE1", zona: "Urbana", direccion: "Cra. 26 # 30-12" }, contacto: { telefono: "6022240012", correo: "contacto@halconestulua.demo.co" }, fechaRegistro: "2026-09-20" },
        /* Bandeja de la segunda liga de Sandra Mejía (selector de contexto, P-15). */
        { id: "CLU-011", tipo: "club", nombre: "Club Delfines de Buga", nit: "805020011-1", sector: "Ol\xEDmpico", deporte: "Nataci\xF3n", tipoClub: "promotor", parentId: "LIG-006", estado: "En revisi\xF3n", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000411", nombre: "Lorena", apellido: "Gil Ocampo", correo: "admin@delfinesbuga.demo.co" }, ubicacion: { depto: "Valle del Cauca", ciudad: "Buga", zona: "Urbana", direccion: "Calle 4 # 14-30" }, contacto: { telefono: "6022360011", correo: "contacto@delfinesbuga.demo.co" }, fechaRegistro: "2026-09-28" },
        /* v1.11.0 · el club del territorio del encargado municipal (Arauca). */
        { id: "CLU-013", tipo: "club", nombre: "Club Uno", nit: "805020013-4", sector: "Ol\xEDmpico", deporte: "Voleibol", modalidad: "Mini Voleibol", tipoClub: "promotor", parentId: "LIG-009", estado: "Activo", ficticio: true, repLegal: { tipoDoc: "CC", numDoc: "10000413", nombre: "Heriberto", apellido: "Sandoval P\xE9rez", correo: "admin@cluburno.demo.co" }, ubicacion: { depto: "Arauca", ciudad: "Arauca", zona: "Urbana", direccion: "Carrera 22 # 19-15" }, contacto: { telefono: "6078852013", correo: "contacto@cluburno.demo.co" }, fechaRegistro: "2026-03-02" }
      ];
      DEPORTISTAS = [
        { id: "DEP-001", nombre: "Valentina Ortiz", tipoDoc: "CC", numDoc: "1144556778", deporte: "Patinaje", modalidad: "Carreras", correo: "valentina.ortiz@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-002", nombre: "Mateo Restrepo", tipoDoc: "CC", numDoc: "1144200145", deporte: "Patinaje", modalidad: "Carreras", correo: "mateo.restrepo@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-003", nombre: "Laura Giraldo", tipoDoc: "CC", numDoc: "1130987654", deporte: "Patinaje", modalidad: "Art\xEDstico", correo: "laura.giraldo@correo.demo.co", clubId: "CLU-003", estado: "vinculado" },
        { id: "DEP-004", nombre: "Samuel Ruiz", tipoDoc: "TI", numDoc: "1028445566", deporte: "Patinaje", modalidad: "Carreras", correo: "samuel.ruiz@correo.demo.co", clubId: "CLU-004", estado: "vinculado" },
        { id: "DEP-005", nombre: "Isabella N\xFA\xF1ez", tipoDoc: "CC", numDoc: "1144778899", deporte: "Nataci\xF3n", modalidad: "Estilo libre", correo: "isabella.nunez@correo.demo.co", clubId: "CLU-007", estado: "vinculado" },
        { id: "DEP-006", nombre: "Tom\xE1s V\xE9lez", tipoDoc: "CC", numDoc: "1120334455", deporte: "F\xFAtbol", modalidad: "Campo", correo: "tomas.velez@correo.demo.co", clubId: "CLU-006", estado: "vinculado" },
        { id: "DEP-007", nombre: "Daniela C\xE1rdenas", tipoDoc: "CC", numDoc: "1144990011", deporte: "Patinaje", modalidad: "Carreras", correo: "daniela.cardenas@correo.demo.co", clubId: null, estado: "autodeclarado" },
        { id: "DEP-008", nombre: "Andr\xE9s Lozano", tipoDoc: "CC", numDoc: "1098223344", deporte: "Ciclismo", modalidad: "Ruta", correo: "andres.lozano@correo.demo.co", clubId: null, estado: "autodeclarado" },
        { id: "DEP-009", nombre: "Camila Su\xE1rez", tipoDoc: "CC", numDoc: "1144556001", deporte: "Nataci\xF3n", modalidad: "Mariposa", correo: "camila.suarez@correo.demo.co", clubId: null, estado: "autodeclarado" },
        { id: "DEP-010", nombre: "Juan D. Mar\xEDn", tipoDoc: "CC", numDoc: "1088776655", deporte: "Patinaje", modalidad: "Carreras", correo: "juan.marin@correo.demo.co", clubId: null, estado: "autodeclarado" },
        { id: "DEP-011", nombre: "Sara Betancur", tipoDoc: "TI", numDoc: "1029887766", deporte: "F\xFAtbol", modalidad: "Campo", correo: "sara.betancur@correo.demo.co", clubId: null, estado: "autodeclarado" },
        { id: "DEP-012", nombre: "Nicol\xE1s Ariza", tipoDoc: "CC", numDoc: "1144667788", deporte: "Patinaje", modalidad: "Carreras", correo: "nicolas.ariza@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        /* Resto del plantel de CLU-001 — Club Patín Cali (ORG-09 · «Mis deportistas»). */
        { id: "DEP-013", nombre: "Sof\xEDa Arango Cano", tipoDoc: "TI", numDoc: "1029334455", deporte: "Patinaje", modalidad: "Art\xEDstico", correo: "sofia.arango@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-014", nombre: "Emilio V\xE1squez Ruiz", tipoDoc: "CC", numDoc: "1144881122", deporte: "Patinaje", modalidad: "Carreras", correo: "emilio.vasquez@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-015", nombre: "Manuela Ospina D\xEDaz", tipoDoc: "TI", numDoc: "1029556677", deporte: "Patinaje", modalidad: "Art\xEDstico", correo: "manuela.ospina@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-016", nombre: "Juli\xE1n Bedoya Mesa", tipoDoc: "CC", numDoc: "1144773311", deporte: "Patinaje", modalidad: "Hockey en l\xEDnea", correo: "julian.bedoya@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-017", nombre: "Antonia Zapata Le\xF3n", tipoDoc: "CC", numDoc: "1144665544", deporte: "Patinaje", modalidad: "Carreras", correo: "antonia.zapata@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-018", nombre: "Felipe Quintero S\xE1enz", tipoDoc: "TI", numDoc: "1029778899", deporte: "Patinaje", modalidad: "Hockey en l\xEDnea", correo: "felipe.quintero@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-019", nombre: "Valeria Mosquera Renter\xEDa", tipoDoc: "CC", numDoc: "1144992277", deporte: "Patinaje", modalidad: "Art\xEDstico", correo: "valeria.mosquera@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-020", nombre: "Sebasti\xE1n Toro Aguirre", tipoDoc: "CC", numDoc: "1144110099", deporte: "Patinaje", modalidad: "Carreras", correo: "sebastian.toro@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-021", nombre: "Luciana Palacio Hoyos", tipoDoc: "TI", numDoc: "1029223344", deporte: "Patinaje", modalidad: "Freestyle", correo: "luciana.palacio@correo.demo.co", clubId: "CLU-001", estado: "vinculado" },
        /* Fase 2 · persona multi-rol: Laura es deportista, tutora de dos menores y entrenadora. */
        { id: "DEP-022", nombre: "Laura Marcela G\xF3mez Restrepo", tipoDoc: "CC", numDoc: "1032987456", deporte: "Patinaje", modalidad: "Carreras", correo: "laura.gomez@correo.co", fechaNac: "1992-05-03", rolApoyo: "Docente/Entrenador", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-023", nombre: "Tom\xE1s G\xF3mez", tipoDoc: "TI", numDoc: "1098765001", deporte: "Patinaje", modalidad: "Carreras", correo: "", fechaNac: "2014-02-10", sexo: "Hombre", tutorId: "DEP-022", parentesco: "Padre/Madre", clubId: "CLU-001", estado: "vinculado" },
        { id: "DEP-024", nombre: "Sara G\xF3mez", tipoDoc: "TI", numDoc: "1098765002", deporte: "Nataci\xF3n", modalidad: "Estilo libre", correo: "", fechaNac: "2017-06-21", sexo: "Mujer", tutorId: "DEP-022", parentesco: "Padre/Madre", clubId: null, estado: "autodeclarado" },
        /* v1.10.0 · Óscar Cardona como persona: administra el club y, con su segundo rol, revisa documentos. No es deportista. */
        { id: "DEP-029", nombre: "\xD3scar Cardona", tipoDoc: "CC", numDoc: "94321678", deporte: "Patinaje", modalidad: "", correo: "admin@clubpatincali.demo.co", fechaNac: "1985-04-12", sexo: "Hombre", esDeportista: false, usuarioInterno: true, rolInterno: "Revisor de documentos", clubId: null, estado: "autodeclarado" },
        /* v1.10.0 · usuarios internos invitados por el club como revisores de documentos (su perfil trae solo los datos del formulario). */
        { id: "DEP-030", nombre: "Ana Luc\xEDa Mora", tipoDoc: "CC", numDoc: "52118790", deporte: "Patinaje", modalidad: "", correo: "ana.mora@clubpatincali.demo.co", fechaNac: "1990-08-21", sexo: "Mujer", esDeportista: false, usuarioInterno: true, rolInterno: "Revisor de documentos", clubId: null, estado: "autodeclarado" },
        { id: "DEP-031", nombre: "Juli\xE1n P\xE9rez Mora", tipoDoc: "CC", numDoc: "1144220118", deporte: "Patinaje", modalidad: "", correo: "julian.perez@clubpatincali.demo.co", fechaNac: "1998-02-14", sexo: "Hombre", esDeportista: false, usuarioInterno: true, rolInterno: "Revisor de documentos", clubId: null, estado: "autodeclarado" },
        /* v1.10.0 · más menores de ejemplo para «Revisión documental» (autodeclarados, sin club; los tutores son ficticios). */
        { id: "DEP-026", nombre: "Isabella Rojas Mena", tipoDoc: "TI", numDoc: "1103456789", deporte: "Patinaje", modalidad: "Art\xEDstico", correo: "", fechaNac: "2012-03-08", sexo: "Mujer", parentesco: "Padre/Madre", clubId: null, estado: "autodeclarado" },
        { id: "DEP-027", nombre: "Juan Esteban Cruz", tipoDoc: "TI", numDoc: "1104567890", deporte: "Patinaje", modalidad: "Carreras", correo: "", fechaNac: "2010-11-22", sexo: "Hombre", parentesco: "Tutor legal", clubId: null, estado: "autodeclarado" },
        { id: "DEP-028", nombre: "Salom\xE9 Vargas R\xEDos", tipoDoc: "TI", numDoc: "1105678901", deporte: "Patinaje", modalidad: "Hockey en l\xEDnea", correo: "", fechaNac: "2013-06-17", sexo: "Mujer", parentesco: "Padre/Madre", clubId: null, estado: "autodeclarado" },
        /* v1.10.0 · menor cuyo documento de parentesco espera al club (lo siembra seedAfiliacionesDemo). */
        { id: "DEP-025", nombre: "Mateo G\xF3mez", tipoDoc: "TI", numDoc: "1098765003", deporte: "Patinaje", modalidad: "Carreras", correo: "", fechaNac: "2015-09-04", sexo: "Hombre", tutorId: "DEP-022", parentesco: "Padre/Madre", clubId: null, estado: "autodeclarado" }
      ];
      DEPORTISTAS.push({ id: "DEP-032", nombre: "Jose Mar\xEDa Suarez Arias", tipoDoc: "CC", numDoc: "7541284", deporte: "Voleibol", modalidad: "", correo: "jsuarez@arauca.demo.gov.co", esDeportista: false, rolInterno: "Encargado municipal", clubId: null, estado: "autodeclarado" });
      (function sembrarArauca() {
        const NOM = ["adrian", "alvaro", "anderson", "andrea", "angie", "brayan", "camila", "daniela", "david", "diego", "dilan", "duvan", "edison", "erika", "fabian", "gisela", "hector", "ingrid", "jhon", "karen", "laura", "luis", "maria", "nicolas", "paola"];
        const NOM2 = ["ariel", "francisco", "rosbiro", "santiago", "nayaraxi", "jose", "camilo", "andres", "yuliana", "stiven"];
        const AP = ["farfan", "martinez", "gaviria", "hidalgo", "nieves", "dajil", "rodriguez", "sanchez", "torres", "vargas", "rincon", "ochoa"];
        const AP2 = ["filomena", "medina", "ria\xF1o", "hernandez", "villafa\xF1ez", "villegas", "perez", "castro", "mejia", "bonilla"];
        const out = [{ id: "DEP-R000", nombre: "Laura Sof\xEDa P\xE9rez", tipoDoc: "TI", numDoc: "1116700001", fechaNac: "2010-03-12", sexo: "Mujer" }];
        for (let i = 1; i < 100; i++) {
          const nombre = [NOM[i * 7 % NOM.length], NOM2[i * 3 % NOM2.length], AP[i * 5 % AP.length], AP2[i * 11 % AP2.length]].join(" ");
          const menor = i % 9 === 0, anio = menor ? 2010 + i % 2 : 2008 - (i % 3 === 0 ? 1 : 0);
          out.push({ id: `DEP-R${String(i).padStart(3, "0")}`, nombre, tipoDoc: menor || i % 3 !== 0 ? "TI" : "CC", numDoc: String(1116786e3 + i * 37), fechaNac: `${anio}-${String(i % 12 + 1).padStart(2, "0")}-${String(i % 27 + 1).padStart(2, "0")}`, sexo: i % 2 ? "Mujer" : "Hombre" });
        }
        out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).forEach((d, k) => DEPORTISTAS.push({ ...d, id: `DEP-R${String(k + 1).padStart(3, "0")}`, deporte: "Voleibol", modalidad: "Mini Voleibol", correo: "", clubId: null, estado: "autodeclarado", registradoPor: "TER:Arauca/Arauca", origen: "organismo", ubicacion: { depto: "ARAUCA", ciudad: "ARAUCA" } }));
      })();
      SEED_ORGANISMOS = [
        ...COMITES,
        ...FEDERACIONES_COC,
        ...FEDERACIONES_FICTICIAS,
        ...LIGAS,
        ...CLUBES
      ];
      SEED_DEPORTISTAS = DEPORTISTAS;
      DEPORTES_SEED = {
        "FED-038": ["Nataci\xF3n", "Nataci\xF3n Art\xEDstica", "Polo Acu\xE1tico"],
        "FED-040": ["Patinaje", "Patinaje Art\xEDstico", "Patinaje de Velocidad"],
        "LIG-006": ["Nataci\xF3n", "Polo Acu\xE1tico"],
        "CLU-007": ["Nataci\xF3n", "Polo Acu\xE1tico"]
      };
      DEPORTES_COMITE_EXTRA = {
        COC: ["Breaking", "Flag Football", "P\xE1del", "Skateboarding"],
        CPC: ["Para Powerlifting", "Para B\xE1dminton", "Para Tenis de Mesa"],
        FSC: ["Nataci\xF3n de Sordos"]
      };
      _deportesComite = {};
      AF_DESDE = "2026-03-25";
      AFILIACIONES_EXTRA = [
        /* Multi-afiliación de deportes distintos: Mateo patina en Cali y nada en Aguas del Valle. */
        { id: "AF-S900", tipo: "deportista", sujetoId: "DEP-002", organismoId: "CLU-007", deporte: "Nataci\xF3n", estado: "Vinculada", desde: "2026-05-04", origen: "solicitud" },
        /* Laura: pidió un segundo club y trabaja como entrenadora (personal deportivo → cualquier organismo, P-05). */
        { id: "AF-S901", tipo: "deportista", sujetoId: "DEP-022", organismoId: "CLU-003", deporte: "Patinaje", estado: "Solicitada", desde: null, fecha: "2026-10-02", origen: "solicitud" },
        { id: "AF-P001", tipo: "personal", sujetoId: "DEP-022", organismoId: "LIG-001", deporte: "Patinaje", estado: "Vinculada", desde: "2024-01-20", origen: "solicitud", rol: "Docente/Entrenador" },
        { id: "AF-P002", tipo: "personal", sujetoId: "DEP-022", organismoId: "CLU-001", deporte: "Patinaje", estado: "Solicitada", desde: null, fecha: "2026-09-29", origen: "solicitud", rol: "Docente/Entrenador" },
        { id: "AF-P003", tipo: "personal", sujetoId: "DEP-029", organismoId: "CLU-001", deporte: "Patinaje", estado: "Vinculada", desde: "2026-10-01", origen: "solicitud", rol: "Revisor de documentos" },
        /* Un club ya activo en Antioquia pide entrar también a la liga del Valle (P-20): la liga solo aprueba el vínculo. */
        { id: "AF-C900", tipo: "club", sujetoId: "CLU-004", organismoId: "LIG-001", deporte: "Patinaje", estado: "Solicitada", desde: null, fecha: "2026-10-06", origen: "solicitud" }
      ];
      STORE_PREFIX = "naowee-organismos-";
      SEED_FLAG = STORE_PREFIX + "demo-seeded";
      SEED_VERSION = "0.7.0";
      _todayISO = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      TER_PREFIX = "TER:";
      nombreTerritorio = (t) => t.municipio ? `${t.municipio} (${t.depto})` : t.depto;
      MARCAS = { COC: ["olimpica"] };
      CATALOGO_ROLES = [
        { id: "ADMIN", nombre: "Administrador del organismo", desc: "Cuenta principal: una por organismo. Aprueba al nivel de abajo, hace cargues y crea los usuarios internos.", creaRol: null, principal: true },
        { id: "REVISOR", nombre: "Revisor de registros", desc: "Aprueba, devuelve o rechaza registros del nivel de abajo en nombre del organismo. Es quien decide cuando el administrador tambi\xE9n administra el organismo en revisi\xF3n.", creaRol: "ADMIN", transversal: true, propuesta: "Propuesta de Arquitectura (P-16 y P-24)" },
        { id: "REVISOR_DOC", nombre: "Revisor de documentos", desc: "Revisa el documento de parentesco que el tutor sube al registrar un menor: lo aprueba (el menor queda afiliado al club) o lo rechaza con una nota. Solo ve esa revisi\xF3n y su propio perfil.", creaRol: "ADMIN", transversal: true, soloTipo: "club" },
        { id: "GESTOR_COC", nombre: "Gestor de comit\xE9 ol\xEDmpico", desc: "Invita y asigna metod\xF3logos; ve el Ciclo Ol\xEDmpico y sus deportistas.", creaRol: "ADMIN", marca: "olimpica" },
        { id: "METODOLOGO", nombre: "Metod\xF3logo", desc: "Registra opiniones sobre los deportistas del Ciclo Ol\xEDmpico (an\xE1lisis cualitativo).", creaRol: "GESTOR_COC", marca: "olimpica" }
      ];
      ROLES_MINISTERIO = [
        { id: "ADMIN_MIN", nombre: "Administrador del Ministerio", desc: "Administra el m\xF3dulo de Organismos: crea comit\xE9s, aprueba su parte de las federaciones, sanciona y ve todo el SND. En la Suite habr\xE1 administradores por m\xF3dulo (matriz pendiente con Producto).", creaRol: "NAOWEE" },
        { id: "TERRITORIAL", nombre: "Encargado territorial", desc: "Departamental o municipal. Consulta los organismos y deportistas de su territorio y registra deportistas autodeclarados con club propuesto. No aprueba.", creaRol: "ADMIN_MIN" }
      ];
      USUARIOS_SEED = [
        { id: "US-001", orgId: "COC", rol: "ADMIN", nombre: "Camilo Duarte", doc: "CC 79.456.123", correo: "cduarte@coc.demo.co", estado: "Activo", creadoPor: "Ministerio del Deporte", fecha: "2025-11-02" },
        { id: "US-002", orgId: "COC", rol: "GESTOR_COC", nombre: "Paula Andrea Ruiz", doc: "CC 52.334.981", correo: "pruiz@coc.demo.co", estado: "Activo", creadoPor: "Camilo Duarte", fecha: "2026-01-15" },
        { id: "US-003", orgId: "COC", rol: "METODOLOGO", nombre: "Andr\xE9s Pineda", doc: "CC 80.112.457", correo: "apineda@coc.demo.co", estado: "Activo", creadoPor: "Paula Andrea Ruiz", fecha: "2026-02-03" },
        { id: "US-004", orgId: "COC", rol: "METODOLOGO", nombre: "Lina Mora Casta\xF1o", doc: "CC 1.020.443.118", correo: "lmora@coc.demo.co", estado: "Invitado", creadoPor: "Paula Andrea Ruiz", fecha: "2026-10-08" },
        { id: "US-005", orgId: "FED-040", rol: "ADMIN", nombre: "Alberto Herrera", doc: "CC 16.789.234", correo: "presidencia@fedepatinaje.demo.co", estado: "Activo", creadoPor: "Comit\xE9 Ol\xEDmpico Colombiano", fecha: "2026-02-20" },
        { id: "US-006", orgId: "FED-040", rol: "REVISOR", nombre: "Jaime Ortiz Salcedo", doc: "CC 79.880.214", correo: "registros@fedepatinaje.demo.co", estado: "Activo", creadoPor: "Alberto Herrera", fecha: "2026-03-01" },
        { id: "US-007", orgId: "LIG-001", rol: "ADMIN", nombre: "Sandra Mej\xEDa", doc: "CC 31.567.890", correo: "sandra.mejia@correo.demo.co", estado: "Activo", creadoPor: "Federaci\xF3n Colombiana de Patinaje", fecha: "2026-03-08" },
        { id: "US-008", orgId: "CLU-001", rol: "ADMIN", nombre: "\xD3scar Cardona", doc: "CC 94.321.678", correo: "admin@clubpatincali.demo.co", estado: "Activo", creadoPor: "Liga de Patinaje del Valle", fecha: "2026-03-25" },
        { id: "US-014", orgId: "CLU-001", rol: "REVISOR_DOC", nombre: "Ana Luc\xEDa Mora", personaId: "DEP-030", doc: "CC 52.118.790", correo: "ana.mora@clubpatincali.demo.co", estado: "Activo", creadoPor: "\xD3scar Cardona", fecha: "2026-10-15" },
        { id: "US-015", orgId: "CLU-001", rol: "REVISOR_DOC", nombre: "Juli\xE1n P\xE9rez Mora", personaId: "DEP-031", doc: "CC 1.144.220.118", correo: "julian.perez@clubpatincali.demo.co", estado: "Invitado", creadoPor: "\xD3scar Cardona", fecha: "2026-11-18" },
        { id: "US-009", orgId: "MIN", rol: "ADMIN_MIN", nombre: "Mar\xEDa F. Rojas", doc: "CC 41.234.567", correo: "maria.rojas@mindeporte.demo.co", estado: "Activo", creadoPor: "Naowee", fecha: "2025-10-20" },
        { id: "US-010", orgId: "MIN", rol: "ADMIN_MIN", nombre: "Jorge Iv\xE1n Pe\xF1a", doc: "CC 79.553.120", correo: "jorge.pena@mindeporte.demo.co", estado: "Activo", creadoPor: "Naowee", fecha: "2025-10-20" },
        { id: "US-011", orgId: "MIN", rol: "TERRITORIAL", nombre: "Ana Luc\xEDa Valencia", doc: "CC 66.912.345", correo: "avalencia@valledelcauca.demo.gov.co", estado: "Activo", creadoPor: "Mar\xEDa F. Rojas", fecha: "2026-08-01", ancla: { depto: "Valle del Cauca" } },
        { id: "US-012", orgId: "MIN", rol: "TERRITORIAL", nombre: "Carlos Mario R\xEDos", doc: "CC 16.743.002", correo: "cmrios@cali.demo.gov.co", estado: "Activo", creadoPor: "Mar\xEDa F. Rojas", fecha: "2026-08-04", ancla: { depto: "Valle del Cauca", municipio: "Cali" } },
        { id: "US-016", orgId: "MIN", rol: "TERRITORIAL", nombre: "Jose Mar\xEDa Suarez Arias", doc: "CC 7.541.284", correo: "jsuarez@arauca.demo.gov.co", estado: "Activo", creadoPor: "Mar\xEDa F. Rojas", fecha: "2026-10-22", ancla: { depto: "Arauca", municipio: "Arauca" } },
        { id: "US-013", orgId: "MIN", rol: "TERRITORIAL", nombre: "Diana Casta\xF1o Gil", doc: "CC 43.210.889", correo: "dcastano@antioquia.demo.gov.co", estado: "Invitado", creadoPor: "Jorge Iv\xE1n Pe\xF1a", fecha: "2026-10-10", ancla: { depto: "Antioquia" } }
      ];
    }
  });

  // shared/permissions.js
  function contextoDe(role3) {
    if (!TIPO_DE_ROL[role3]) return null;
    const valido = (id) => {
      const o = id && getOrganismo(id);
      return o && o.tipo === TIPO_DE_ROL[role3] ? id : null;
    };
    let porUrl = null;
    try {
      porUrl = valido(new URLSearchParams(window.location.search).get("org"));
    } catch (_) {
    }
    if (porUrl) {
      try {
        sessionStorage.setItem(CTX_KEY + role3, porUrl);
      } catch (_) {
      }
      return porUrl;
    }
    try {
      return valido(sessionStorage.getItem(CTX_KEY + role3));
    } catch (_) {
      return null;
    }
  }
  function scopeFor(role3) {
    const ctx = contextoDe(role3);
    if (ctx) return ctx;
    return role3 in SCOPE ? SCOPE[role3] : null;
  }
  function territorioDe(role3) {
    if (role3 === "MUNICIPAL") return { ...TER_MUNICIPAL };
    if (role3 !== "TERRITORIAL") return null;
    let mun = null;
    try {
      mun = new URLSearchParams(window.location.search).get("territorio");
      if (mun) sessionStorage.setItem("naowee-organismos-territorio", mun);
      else mun = sessionStorage.getItem("naowee-organismos-territorio");
    } catch (_) {
    }
    if (mun && mun !== TER_DEFAULT.depto) {
      const club = getOrganismoByCiudad(mun);
      if (club) return { depto: club.ubicacion.depto, municipio: mun };
    }
    return { ...TER_DEFAULT };
  }
  function getOrganismoByCiudad(ciudad) {
    for (const id of ["CLU-001", "CLU-002", "CLU-003", "CLU-004", "CLU-005", "CLU-006", "CLU-007", "CLU-008", "CLU-009", "CLU-010", "CLU-011", "CLU-012"]) {
      const o = getOrganismo(id);
      if (o && o.ubicacion && o.ubicacion.ciudad === ciudad) return o;
    }
    return null;
  }
  var ACCIONES, RECURSOS, SCOPE, TIPO_DE_ROL, CTX_KEY, TER_DEFAULT, TER_MUNICIPAL;
  var init_permissions = __esm({
    "shared/permissions.js"() {
      init_organismos_data();
      ACCIONES = Object.freeze({
        CREAR: "C",
        LEER: "R",
        EDITAR: "U",
        APROBAR: "A",
        SANCIONAR: "S",
        RETIRAR: "X"
      });
      RECURSOS = Object.freeze([
        "comites",
        "federaciones",
        "ligas",
        "clubes",
        "deportistas",
        "solicitudes",
        "cargue",
        "auditoria"
      ]);
      SCOPE = {
        MINDEPORTE: null,
        COMITE: "COC",
        FEDERACION: "FED-040",
        LIGA: "LIG-001",
        CLUB: "CLU-001",
        REVISOR_DOC: "CLU-001",
        // v1.10.0: mismo club que el administrador
        DEPORTISTA: "DEP-001"
      };
      TIPO_DE_ROL = { COMITE: "comite", FEDERACION: "federacion", LIGA: "liga", CLUB: "club" };
      CTX_KEY = "naowee-organismos-ctx-";
      TER_DEFAULT = { depto: "Valle del Cauca" };
      TER_MUNICIPAL = { depto: "Arauca", municipio: "Arauca" };
    }
  });

  // shared/sidebar.js
  function getIcon(name) {
    return ICONS[name] || "";
  }
  function nivelesForRole(code) {
    if (code === "MUNICIPAL") return [{ id: "club", label: "Clubes" }];
    const nivel = code === "TERRITORIAL" && (territorioDe(code) || {}).municipio ? "liga" : NIVEL_PROPIO[code];
    const propio = NIVEL_JERARQUIA_IDX(nivel);
    return NIVELES_JERARQUIA.slice(propio + 1).map(([n, label]) => ({ id: n, label }));
  }
  function personaDe(roleCode3) {
    let id = null;
    try {
      id = new URLSearchParams(window.location.search).get("como");
      if (id && (PERSONAS[id] || id === "org")) sessionStorage.setItem(PERSONA_KEY, id);
      else id = sessionStorage.getItem(PERSONA_KEY);
    } catch (_) {
    }
    if (id === "org") return null;
    if (!PERSONAS[id]) id = PERSONA_POR_ROL[roleCode3] || null;
    const p = PERSONAS[id];
    return p && p.contextos.some((c) => c.role === roleCode3) ? { id, ...p } : null;
  }
  function getRoleFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("role");
    return ROLES[code] ? code : "MINDEPORTE";
  }
  function organismoNoActivo(code) {
    if (!ROLES_ORGANISMO.includes(code)) return null;
    const o = getOrganismo(scopeFor(code));
    return o && o.estado !== "Activo" ? o : null;
  }
  function getMenuForRole(code) {
    if (organismoNoActivo(code)) return MENU_NO_ACTIVO;
    if (code === "TERRITORIAL") return [{ section: null, items: jerarquiaItems(code) }, ...MENU_BY_ROLE.TERRITORIAL.slice(1)];
    return MENU_BY_ROLE[code] || MENU_BY_ROLE.MINDEPORTE;
  }
  function homeForRole(code) {
    if (organismoNoActivo(code)) return "organismo-detalle.html";
    if (code === "CLUB") return "bandeja.html";
    if (code === "REVISOR_DOC") return "documentos.html";
    if (code === "MUNICIPAL") return "perfil.html";
    if (code === "DEPORTISTA") return "perfil.html";
    if (code === "PERSONA") return "perfil.html";
    return "jerarquia.html";
  }
  function hrefForItem(item, roleCode3) {
    if (item.route && item.route.includes(".html")) {
      const sep = item.route.includes("?") ? "&" : "?";
      return `${item.route}${sep}role=${roleCode3}`;
    }
    return null;
  }
  function mountSidebar({ rootEl, roleCode: roleCode3, activeId }) {
    const role3 = ROLES[roleCode3] || ROLES.MINDEPORTE;
    const sections = getMenuForRole(role3.code);
    const isCollapsed = localStorage.getItem(COLLAPSED_KEY) === "1";
    rootEl.innerHTML = renderSidebar({ sections, activeId, isCollapsed, roleCode: role3.code });
    bindSidebarEvents(rootEl);
    setupTooltips(rootEl);
    return { role: role3, sections };
  }
  function renderSection(section, activeId, roleCode3) {
    return `
    ${section.section ? `<div class="nav-section">${section.section}</div>` : ""}
    ${section.items.map((it) => renderRow(it, activeId, roleCode3)).join("")}
  `;
  }
  function renderRow(item, activeId, roleCode3) {
    const isActive = item.id === activeId || item.id === "jerarquia" && roleCode3 !== "MUNICIPAL" && String(activeId).startsWith("jerarquia-");
    const href = hrefForItem(item, roleCode3);
    const tag = href ? "a" : "div";
    const hrefAttr = href ? ` href="${href}"` : "";
    if (item.id === "documentos" && roleCode3 === "CLUB") {
      const n = solicitudesDeClub(scopeFor(roleCode3)).filter((x) => x.esMenor && x.estado === "Enviada").length;
      item = { ...item, badge: n || "" };
    }
    return `
    <${tag} class="nav-row ${item.child ? "nav-row--child" : ""} ${isActive ? "active" : ""} ${isActive && item.child && roleCode3 === "MUNICIPAL" ? "nav-row--bar" : ""}" data-id="${item.id}"${hrefAttr}>
      ${isActive && (!item.child || roleCode3 === "MUNICIPAL") ? '<span class="active-bar" aria-hidden="true"></span>' : ""}
      <span class="icon">${getIcon(item.icon)}</span>
      <span class="lbl">${item.label}</span>
      ${item.badge ? `<span class="nav-badge${item.id === "documentos" ? " nav-badge--count" : ""}">${item.badge}</span>` : ""}
    </${tag}>
  `;
  }
  function renderSidebar({ sections, activeId, isCollapsed, roleCode: roleCode3 }) {
    return `
    <aside class="sidebar ${isCollapsed ? "collapsed" : ""}" id="naoweeSidebar">
      <div class="sidebar-logo">
        <button class="burger-btn" id="sidebarToggle" type="button" aria-label="Colapsar men\xFA">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M4 6h16M4 12h16M4 18h16" stroke="#282834" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </button>
        <img src="shared/logos/ministerio.svg" alt="Ministerio del Deporte" class="sb-logo-img"/>
        <div class="logo-sep"></div>
        <img src="shared/logos/suid.png" alt="SUID" class="sb-logo-img"/>
      </div>
      <nav class="sidebar-nav" id="sidebarNav" role="navigation" aria-label="Men\xFA principal">
        ${sections.map((s) => renderSection(s, activeId, roleCode3)).join("")}
      </nav>
    </aside>
  `;
  }
  function bindSidebarEvents(rootEl) {
    const sidebar = rootEl.querySelector(".sidebar");
    const toggle = rootEl.querySelector("#sidebarToggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
        localStorage.setItem(COLLAPSED_KEY, sidebar.classList.contains("collapsed") ? "1" : "0");
      });
    }
    rootEl.querySelectorAll(".nav-row:not([href])").forEach((row) => {
      row.addEventListener("click", () => {
        var _a;
        if (row.classList.contains("active")) return;
        flashPlaceholder(((_a = row.querySelector(".lbl")) == null ? void 0 : _a.textContent) || "Esta secci\xF3n");
        closeDrawer();
      });
    });
    rootEl.querySelectorAll(".nav-row[href]").forEach((row) => {
      row.addEventListener("click", closeDrawer);
    });
  }
  function flashPlaceholder(label) {
    let toast2 = document.getElementById("evToast");
    if (!toast2) {
      toast2 = document.createElement("div");
      toast2.id = "evToast";
      toast2.setAttribute("role", "status");
      document.body.appendChild(toast2);
    }
    toast2.textContent = `${label}: pantalla disponible en una pr\xF3xima fase de la demo.`;
    toast2.classList.add("is-visible");
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => toast2.classList.remove("is-visible"), 2600);
  }
  function setupTooltips(rootEl) {
    const sidebar = rootEl.querySelector(".sidebar");
    if (!sidebar) return;
    if (!_tooltipEl) {
      _tooltipEl = document.createElement("div");
      _tooltipEl.className = "nav-tooltip";
      document.body.appendChild(_tooltipEl);
    }
    function show(row) {
      if (!sidebar.classList.contains("collapsed") || window.innerWidth < 1024) return;
      const lbl = row.querySelector(".lbl");
      if (!lbl) return;
      _tooltipEl.textContent = lbl.textContent.trim();
      const r = row.getBoundingClientRect();
      _tooltipEl.style.left = `${r.right + 12}px`;
      _tooltipEl.style.top = `${r.top + r.height / 2}px`;
      _tooltipEl.classList.add("is-visible");
    }
    function hide() {
      if (_tooltipEl) _tooltipEl.classList.remove("is-visible");
    }
    rootEl.querySelectorAll(".nav-row").forEach((row) => {
      row.addEventListener("mouseenter", () => show(row));
      row.addEventListener("mouseleave", hide);
    });
    new MutationObserver(hide).observe(sidebar, { attributes: true, attributeFilter: ["class"] });
  }
  function openDrawer() {
    document.body.classList.add("has-mobile-drawer-open");
  }
  function closeDrawer() {
    document.body.classList.remove("has-mobile-drawer-open");
  }
  function mountHeader({ headerEl, role: role3 }) {
    const initials = role3.avatar || (role3.userName || role3.label).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    headerEl.innerHTML = `
    <button class="header-burger" id="headerBurger" type="button" aria-label="Abrir men\xFA">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    </button>
    ${rolDemoHtml(role3.code)}
    ${notifHtml(role3.code)}
    <div class="profile-switcher" id="profileSwitcher">
      <div class="user-chip" id="userChipTrigger" role="button" tabindex="0" aria-haspopup="menu" aria-label="Mi cuenta">
        <div class="ava">
          <div class="ava-ring" style="background:${role3.color}22;color:${role3.color}">${initials}</div>
          <div class="ava-dot"></div>
        </div>
        <div class="user-info">
          <span class="user-name">${role3.userName}</span>
          <span class="user-role">${role3.label}</span>
        </div>
        <button class="user-chip__chevron" type="button" tabindex="-1" aria-hidden="true">${getIcon("chevron")}</button>
      </div>
      <div class="profile-dd profile-dd--identity-only" role="menu">
        <div class="profile-dd__header">
          <span class="ava-ring" style="width:42px;height:42px;font-size:14px;background:${role3.color}22;color:${role3.color}">${initials}</span>
          <div class="profile-dd__user">
            <strong>${role3.userName}</strong>
            <span class="profile-dd__doc">${getIcon("id")}${role3.userDoc || "\u2014"}</span>
            <span class="profile-dd__current-role" style="color:${role3.color}">
              <span class="profile-dd__check-ico">${getIcon("check")}</span>${role3.label}${role3.org && role3.org !== "\u2014" ? ` \xB7 ${role3.org}` : ""}
            </span>
          </div>
        </div>
        ${perfilesDemoHtml(role3.code)}
      </div>
    </div>
  `;
    bindHeaderEvents(headerEl);
    bindRolDemo(headerEl);
    bindNotif(headerEl, role3.code);
    mountContexto(role3);
  }
  function inicialesOrg(nombre) {
    const w = String(nombre).split(/\s+/).filter((x) => x && !NO_INICIAL.has(x.toLowerCase()));
    const ini2 = w.length === 1 ? w[0].slice(0, 2) : w.slice(0, 2).map((x) => x[0]).join("");
    return (ini2 || String(nombre).slice(0, 2)).toUpperCase();
  }
  function pendientesDe(orgId2) {
    const o = getOrganismo(orgId2);
    if (!o) return { n: 0, txt: "" };
    if (o.tipo === "club") {
      const n2 = solicitudesDeClub(orgId2).filter((x) => x.estado === "Enviada").length;
      return { n: n2, txt: n2 ? `${n2} ${n2 === 1 ? "solicitud" : "solicitudes"} por confirmar` : "" };
    }
    const hijo = { comite: ["federaci\xF3n", "federaciones"], federacion: ["liga", "ligas"], liga: ["club", "clubes"] }[o.tipo];
    const n = allOrganismos().filter((x) => x.parentId === orgId2 && x.estado === "En revisi\xF3n").length;
    return { n, txt: n && hijo ? `${n} ${n === 1 ? hijo[0] : hijo[1]} por revisar` : "" };
  }
  function orgIco(o, size) {
    const c = COLOR_TIPO[o.tipo] || "#d74009";
    return `<span class="ctx-ico" aria-hidden="true" style="--tipo-color:${c};width:${size}px;height:${size}px">${inicialesOrg(o.nombre)}</span>`;
  }
  function hrefRol(code, pagina) {
    const comunes = code === "CLUB" ? ["documentos.html", "deportistas.html", "bandeja.html"] : ["documentos.html"];
    return `${comunes.includes(pagina) ? pagina : homeForRole(code)}?role=${code}`;
  }
  function rolDemoHtml(code) {
    if (!esRolDelClub(code)) return "";
    const pagina = location.pathname.split("/").pop() || "index.html";
    const actual = ROLES_DEL_CLUB.find((x) => x.code === code);
    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    return `<div class="mp-hdr-tools" id="roleDemoHdr"><div class="mp-demo"><span class="naowee-badge">Solo demo</span>
    <div class="naowee-dropdown mp-demo__dd" id="roleDemoDd">
      <button type="button" class="naowee-dropdown__trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Cambiar de rol">
        <span class="naowee-dropdown__value">${actual.nombre}</span><span class="naowee-dropdown__chevron">${getIcon("chevron")}</span>
      </button>
      <div class="naowee-dropdown__menu" role="listbox" aria-label="Tus roles en este club">
        ${ROLES_DEL_CLUB.map((x) => `<a class="naowee-dropdown__opt${x.code === code ? " is-selected" : ""}" role="option" aria-selected="${x.code === code}" href="${hrefRol(x.code, pagina)}">${x.nombre}${x.code === code ? `<span class="naowee-dropdown__opt-check" aria-hidden="true">${CHECK}</span>` : ""}</a>`).join("")}
      </div>
    </div></div></div>`;
  }
  function notificaciones(code) {
    const club = scopeFor(code);
    return solicitudesDeClub(club).filter((x) => x.esMenor && x.estado === "Enviada" && x.documento).map((x) => {
      const dep = getDeportista(x.deportistaId) || {};
      const tutor = x.tutorId ? getDeportista(x.tutorId) : null;
      const at = new Date(x.documento.cargadoAt || x.documento.cargado + "T12:00:00");
      return { id: x.id, at, tutor: (tutor ? tutor.nombre : x.tutorNombre) || "El tutor", menor: dep.nombre || "un menor", corregido: !!x.documento.corregido };
    }).sort((a, b) => b.at - a.at);
  }
  function notifHtml(code) {
    if (!esRolDelClub(code)) return "";
    const list = notificaciones(code);
    const leidas = leidasNotif();
    const n = list.filter((x) => !leidas.includes(x.id)).length;
    const fmt2 = (d) => `${d.getDate()} ${MES_N[d.getMonth()]} ${d.getFullYear()} \xB7 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    return `<div class="hdr-bell" id="hdrBell">
    <button type="button" class="hdr-bell__btn" id="hdrBellBtn" aria-haspopup="true" aria-expanded="false" aria-label="Notificaciones${n ? `, ${n} sin leer` : ""}">${getIcon("bell")}${n ? `<span class="hdr-bell__n">${n}</span>` : ""}</button>
    <div class="hdr-bell__panel" id="hdrBellPanel" role="dialog" aria-label="Notificaciones">
      <div class="hdr-bell__h"><strong>Notificaciones</strong><button type="button" class="hdr-bell__all" id="hdrBellAll"${n ? "" : " disabled"}>Marcar como le\xEDdas</button></div>
      ${list.length ? `<ul class="hdr-bell__l">${list.map((x) => `<li><a class="hdr-bell__i${leidas.includes(x.id) ? " is-read" : ""}" href="documentos.html?role=${code}&sol=${x.id}"><span class="hdr-bell__dot" aria-hidden="true"></span>
        <span class="hdr-bell__t"><strong>Hay documentos pendientes de revisi\xF3n</strong>
        <span>${x.tutor} ${x.corregido ? "corrigi\xF3" : "carg\xF3"} el documento de parentesco de ${x.menor}.</span><small>${fmt2(x.at)}</small></span></a></li>`).join("")}</ul>` : '<p class="hdr-bell__empty">No hay documentos pendientes de revisi\xF3n.</p>'}
    </div></div>`;
  }
  function bindNotif(headerEl, code) {
    const box = headerEl.querySelector("#hdrBell");
    if (!box) return;
    const btn = box.querySelector("#hdrBellBtn");
    const set = (open) => {
      box.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      set(!box.classList.contains("open"));
    });
    document.addEventListener("click", (e) => {
      if (!box.contains(e.target)) set(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && box.classList.contains("open")) {
        set(false);
        btn.focus();
      }
    });
    const all2 = box.querySelector("#hdrBellAll");
    all2.addEventListener("click", () => {
      try {
        sessionStorage.setItem(NOTIF_KEY, JSON.stringify(notificaciones(code).map((x) => x.id)));
      } catch (_) {
      }
      box.querySelectorAll(".hdr-bell__i").forEach((a) => a.classList.add("is-read"));
      const n = box.querySelector(".hdr-bell__n");
      if (n) n.remove();
      all2.disabled = true;
      btn.setAttribute("aria-label", "Notificaciones");
    });
  }
  function bindRolDemo(headerEl) {
    const dd = headerEl.querySelector("#roleDemoDd");
    if (!dd) return;
    const trg = dd.querySelector(".naowee-dropdown__trigger");
    const set = (open) => {
      dd.classList.toggle("naowee-dropdown--open", open);
      trg.setAttribute("aria-expanded", String(open));
    };
    trg.addEventListener("click", (e) => {
      e.stopPropagation();
      set(!dd.classList.contains("naowee-dropdown--open"));
    });
    document.addEventListener("click", (e) => {
      if (!dd.contains(e.target)) set(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dd.classList.contains("naowee-dropdown--open")) {
        set(false);
        trg.focus();
      }
    });
  }
  function mountContexto(role3) {
    const lista = (role3.contextos || []).map((c) => ({ ...c, o: getOrganismo(c.org) })).filter((c) => c.o);
    const head = document.querySelector(".page-inner > .page-head, .page-inner .page-head");
    if (lista.length < 2 || !head || document.getElementById("ctxBar")) return;
    const actual = getOrganismo(scopeFor(role3.code)) || lista[0].o;
    const pagina = location.pathname.split("/").pop() || "index.html";
    const COMUNES = ["jerarquia.html", "bandeja.html", "cargue.html", "deportistas.html"];
    const destino = (rol) => COMUNES.includes(pagina) ? pagina : homeForRole(rol);
    const href = (c) => `${destino(c.role)}?role=${c.role}&org=${c.org}${role3.persona ? `&como=${role3.persona}` : ""}`;
    const deportesTxt = (o) => o.deportes.length > 2 ? `${o.deportes[0]} y ${o.deportes.length - 1} deportes m\xE1s` : o.deporte;
    const meta = (o) => `${TIPO_TXT[o.tipo]} \xB7 ${deportesTxt(o)} \xB7 ${o.tipo === "federacion" ? "Nacional" : o.ubicacion ? o.ubicacion.depto : ""}`;
    const otros = lista.filter((c) => c.o.id !== actual.id).map((c) => ({ o: c.o, p: pendientesDe(c.o.id) })).filter((x) => x.p.n);
    const aviso = otros.length === 1 ? `${otros[0].p.txt} en ${otros[0].o.nombre}` : otros.length ? `${otros.reduce((a, x) => a + x.p.n, 0)} pendientes en tus otros organismos` : "";
    const bar = document.createElement("section");
    bar.className = "ctx-bar";
    bar.id = "ctxBar";
    bar.setAttribute("aria-label", "Organismo en el que trabajas");
    bar.innerHTML = `
    ${orgIco(actual, 38)}
    <div class="ctx-bar__txt">
      <span class="ctx-bar__lbl">Trabajas en</span>
      <span class="ctx-bar__name">${actual.nombre}<span class="ctx-bar__meta">${meta(actual)}</span></span>
    </div>
    ${aviso ? `<span class="ctx-bar__aviso">${aviso}</span>` : ""}
    <div class="naowee-dropdown ctx-dd" id="ctxDd">
      <button type="button" class="naowee-dropdown__trigger" id="ctxTrigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="ctxMenu">
        <span class="ctx-dd__long">Cambiar de organismo</span><span class="ctx-dd__short">Cambiar</span>
        <span class="naowee-dropdown__chevron" aria-hidden="true">${getIcon("chevron")}</span>
      </button>
      <div class="naowee-dropdown__menu" id="ctxMenu" role="listbox" aria-label="Tus organismos">
        ${lista.map((c) => {
      const o = c.o;
      const p = pendientesDe(o.id);
      const sel = o.id === actual.id;
      return `<a class="naowee-dropdown__opt ctx-opt${sel ? " is-selected" : ""}" role="option" aria-selected="${sel}" href="${href(c)}">
            ${orgIco(o, 34)}
            <span class="ctx-opt__txt">
              <span class="ctx-opt__name">${o.nombre}</span>
              <span class="ctx-opt__meta">${meta(o)}</span>
              <span class="ctx-opt__pend${p.n ? "" : " is-clear"}">${p.n ? p.txt : "Sin pendientes"}</span>
            </span>
            ${sel ? `<span class="naowee-dropdown__opt-check" aria-hidden="true">${getIcon("check")}</span>` : ""}
          </a>`;
    }).join("")}
      </div>
    </div>`;
    head.parentNode.insertBefore(bar, head);
    const dd = bar.querySelector("#ctxDd");
    const trg = bar.querySelector("#ctxTrigger");
    const set = (open) => {
      dd.classList.toggle("naowee-dropdown--open", open);
      trg.setAttribute("aria-expanded", String(open));
    };
    trg.addEventListener("click", (e) => {
      e.stopPropagation();
      set(!dd.classList.contains("naowee-dropdown--open"));
    });
    document.addEventListener("click", (e) => {
      if (!dd.contains(e.target)) set(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dd.classList.contains("naowee-dropdown--open")) {
        set(false);
        trg.focus();
      }
    });
  }
  function perfilesDemoHtml(actual) {
    const codes = ["MINDEPORTE", "MINISTRO", "TERRITORIAL", "MUNICIPAL", "COMITE", "FEDERACION", "LIGA", "CLUB", "DEPORTISTA", ...esLocal() ? ["PERSONA"] : []];
    return `<div class="profile-dd__sep"></div>
    <div class="profile-dd__demo"><span class="naowee-badge naowee-badge--caution naowee-badge--quiet naowee-badge--small">Solo demo</span> Cambiar de perfil</div>
    ${codes.map((c) => {
      const r = ROLES[c];
      const def = ROLE_DEFAULT[c] || r;
      return `<a class="profile-dd__item profile-dd__item--role profile-dd__perfil${c === actual && r.userName === def.userName ? " is-current" : ""}" href="${HOME_DEMO[c] || "jerarquia.html"}?role=${c}" data-perfil-chip="${c}">
        <span class="role-meta"><span>${def.userName}</span><small>${r.label}${def.org && def.org !== "\u2014" ? " \xB7 " + def.org : ""}</small></span>
      </a>`;
    }).join("")}
    <a class="profile-dd__item profile-dd__perfil profile-dd__casos" href="index.html#casos">Ver los casos para mostrar</a>`;
  }
  function bindHeaderEvents(headerEl) {
    const switcher = headerEl.querySelector("#profileSwitcher");
    const trigger = headerEl.querySelector("#userChipTrigger");
    const burger = headerEl.querySelector("#headerBurger");
    if (burger) burger.addEventListener("click", openDrawer);
    headerEl.querySelectorAll("[data-perfil-chip]").forEach((a) => a.addEventListener("click", () => {
      try {
        [PERSONA_KEY, "naowee-organismos-territorio", ...Object.keys(ROLES).map((r) => "naowee-organismos-ctx-" + r)].forEach((k) => sessionStorage.removeItem(k));
      } catch (_) {
      }
    }));
    if (!switcher || !trigger) return;
    const toggle = (e) => {
      e.stopPropagation();
      switcher.classList.toggle("open");
    };
    trigger.addEventListener("click", toggle);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle(e);
      }
    });
    document.addEventListener("click", (e) => {
      if (!switcher.contains(e.target)) switcher.classList.remove("open");
    });
  }
  function mountBackdrop() {
    let bd = document.querySelector(".shell-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.className = "shell-backdrop";
      document.body.appendChild(bd);
    }
    bd.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      var _a, _b;
      if (e.key === "Escape") {
        closeDrawer();
        (_a = document.getElementById("profileSwitcher")) == null ? void 0 : _a.classList.remove("open");
        (_b = document.getElementById("demoSwitcher")) == null ? void 0 : _b.classList.remove("is-open");
      }
    });
  }
  function getDemoMode() {
    const m = localStorage.getItem(MODE_KEY);
    return m === "blank" || m === "demo" ? m : "demo";
  }
  function demoToast(msg2) {
    let toast2 = document.getElementById("evToast");
    if (!toast2) {
      toast2 = document.createElement("div");
      toast2.id = "evToast";
      toast2.setAttribute("role", "status");
      document.body.appendChild(toast2);
    }
    toast2.textContent = msg2;
    toast2.classList.add("is-visible");
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => toast2.classList.remove("is-visible"), 2600);
  }
  function mountDemoSwitcher({ roleCode: roleCode3 }) {
    const current = ROLES[roleCode3] || ROLES.MINDEPORTE;
    const renderItem = (p) => {
      const isActive = p.code === current.code;
      const ini2 = p.avatar || (p.userName || p.label).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
      return `
      <a class="demo-role-switcher__item ${isActive ? "is-active" : ""}"
         href="#" data-perfil="${p.code}">
        <span class="demo-role-switcher__item-avatar" style="background:${p.color}22;color:${p.color}">${ini2}</span>
        <span class="demo-role-switcher__item-meta">
          <span class="demo-role-switcher__item-name">${p.userName || p.label}</span>
          <span class="demo-role-switcher__item-role">${p.label}${p.org && p.org !== "\u2014" ? ` \xB7 ${p.org}` : ""}</span>
        </span>
        ${isActive ? `<span class="demo-role-switcher__check">${getIcon("check")}</span>` : ""}
      </a>`;
    };
    const listHtml = ROLE_GROUPS.map((g) => {
      const items = g.codes.filter((c) => c !== "PERSONA" || esLocal()).map((c) => ROLES[c]).filter(Boolean).map(renderItem).join("");
      if (!items) return "";
      return `<div class="demo-role-switcher__group-label">${g.label}</div>${items}`;
    }).join("");
    const root2 = document.createElement("div");
    root2.className = "demo-role-switcher demo-role-switcher--inline";
    root2.id = "demoSwitcher";
    root2.innerHTML = `
    <button class="demo-role-switcher__toggle" id="demoSwitcherToggle" type="button" aria-haspopup="true" aria-expanded="false">
      <span class="demo-role-switcher__avatar" style="background:${current.color}22;color:${current.color}">${current.avatar || "OR"}</span>
      <span>Cambiar perfil</span>
      <span class="demo-role-switcher__chev">${getIcon("chevron")}</span>
    </button>
    <div class="demo-role-switcher__panel" id="demoSwitcherPanel" role="menu">
      <div class="demo-role-switcher__panel-label">CAMBIAR DE PERFIL (SIMULADO)</div>
      <div class="demo-role-switcher__list">${listHtml}</div>
      <div class="demo-role-switcher__mode-section">
        <div class="demo-role-switcher__mode-label">MODO DEMO</div>
        <div class="demo-role-switcher__mode-switch" role="group" aria-label="Modo demo">
          <button type="button" class="demo-role-switcher__mode-btn" data-mode="blank" title="Estado vac\xEDo \u2014 para recorrer el flujo paso a paso">Guiado \xB7 vac\xEDo</button>
          <button type="button" class="demo-role-switcher__mode-btn" data-mode="demo" title="Datos de ejemplo cargados para explorar">Libre \xB7 con datos</button>
        </div>
      </div>
      <div class="demo-role-switcher__panel-footer">
        <button type="button" class="demo-role-switcher__action" id="demoRestartTourBtn">${getIcon("refresh")}<span>Reiniciar tour</span></button>
        <button type="button" class="demo-role-switcher__action demo-role-switcher__action--quiet" id="demoResetBtn" title="Limpia el state de la demo">Reiniciar demo</button>
      </div>
    </div>
  `;
    const tourPanel = document.getElementById("ttPanel");
    if (tourPanel) tourPanel.insertBefore(root2, tourPanel.querySelector(".tt-panel-sub"));
    else document.body.appendChild(root2);
    bindDemoSwitcher(root2);
  }
  function bindDemoSwitcher(root2) {
    var _a, _b;
    const toggle = root2.querySelector("#demoSwitcherToggle");
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = root2.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
      if (!root2.contains(e.target)) root2.classList.remove("is-open");
    });
    root2.querySelectorAll("[data-perfil]").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const next = item.getAttribute("data-perfil");
        if (!ROLES[next]) return;
        const params = new URLSearchParams(window.location.search);
        if (params.get("role") === next && !params.get("como")) {
          root2.classList.remove("is-open");
          return;
        }
        try {
          [PERSONA_KEY, "naowee-organismos-territorio", ...Object.keys(ROLES).map((r) => "naowee-organismos-ctx-" + r)].forEach((k) => sessionStorage.removeItem(k));
        } catch (_) {
        }
        window.location.href = `${homeForRole(next)}?role=${next}`;
      });
    });
    const syncMode = () => {
      const cur = getDemoMode();
      root2.querySelectorAll(".demo-role-switcher__mode-btn").forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.mode === cur ? "true" : "false");
      });
    };
    syncMode();
    root2.querySelectorAll(".demo-role-switcher__mode-btn").forEach((b) => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const mode = b.dataset.mode;
        if (mode === getDemoMode()) return;
        localStorage.setItem(MODE_KEY, mode);
        syncMode();
        root2.classList.remove("is-open");
        window.dispatchEvent(new CustomEvent("organismos:demo-mode", { detail: { mode } }));
        setTimeout(() => demoToast(
          mode === "demo" ? "Modo libre: datos de ejemplo cargados." : "Modo guiado: estado vac\xEDo para recorrer el flujo."
        ), 160);
      });
    });
    (_a = root2.querySelector("#demoRestartTourBtn")) == null ? void 0 : _a.addEventListener("click", (e) => {
      e.stopPropagation();
      localStorage.removeItem(TOUR_KEY);
      root2.classList.remove("is-open");
      demoToast("Tour reiniciado \u2014 se mostrar\xE1 en tu pr\xF3xima visita.");
    });
    (_b = root2.querySelector("#demoResetBtn")) == null ? void 0 : _b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (window.confirm("\xBFReiniciar la demo? Se borran los organismos, solicitudes y datos que creaste y se restablecen el modo y el tour.")) {
        [sessionStorage, localStorage].forEach((store) => {
          for (let i = store.length - 1; i >= 0; i--) {
            const k = store.key(i);
            if (k && k.startsWith("naowee-organismos-")) store.removeItem(k);
          }
        });
        window.location.href = "index.html";
      }
    });
  }
  var COLLAPSED_KEY, ICONS, ROLES, NIVELES_JERARQUIA, NIVEL_JERARQUIA_IDX, NIVEL_PROPIO, jerarquiaItems, MENU_BY_ROLE, PERSONAS, PERSONA_KEY, PERSONA_POR_ROL, ROLE_DEFAULT, ROLES_ORGANISMO, MENU_NO_ACTIVO, _toastTimer, _tooltipEl, TIPO_TXT, COLOR_TIPO, NO_INICIAL, ROLES_DEL_CLUB, esRolDelClub, NOTIF_KEY, MES_N, leidasNotif, HOME_DEMO, MODE_KEY, TOUR_KEY, esLocal, ROLE_GROUPS;
  var init_sidebar = __esm({
    "shared/sidebar.js"() {
      init_permissions();
      init_organismos_data();
      COLLAPSED_KEY = "naowee-organismos-sidebar-collapsed";
      ICONS = {
        sitemap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v4M5 17v-2a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2M12 11v3"/></svg>',
        inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
        upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
        filePlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="12" x2="12" y2="18"/><line x1="9" y1="15" x2="15" y2="15"/></svg>',
        link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
        id: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c0-1.5 1.5-2.2 3-2.2s3 .7 3 2.2"/><line x1="15" y1="10" x2="18" y2="10"/><line x1="15" y1="13" x2="18" y2="13"/></svg>',
        user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
        bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
        checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/></svg>',
        doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
        users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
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
      ROLES = {
        MINDEPORTE: {
          code: "MINDEPORTE",
          label: "Admin Mindeporte",
          userName: "Mar\xEDa F. Rojas",
          userEmail: "maria.rojas@mindeporte.demo.co",
          userDoc: "CC 41.234.567",
          org: "Ministerio del Deporte",
          avatar: "MR",
          color: "#002B5B",
          short: "Rector\xEDa del SND \xB7 registra comit\xE9s, ve toda la jerarqu\xEDa y aprueba federaciones",
          group: "Rector\xEDa"
        },
        COMITE: {
          code: "COMITE",
          label: "Comit\xE9 (COC)",
          userName: "Camilo Duarte",
          userEmail: "cduarte@coc.demo.co",
          userDoc: "CC 79.456.123",
          org: "Comit\xE9 Ol\xEDmpico Colombiano",
          avatar: "CD",
          color: "#d74009",
          short: "Cabeza de sector \xB7 pre-registra y avala las federaciones de su sector",
          group: "Cabezas de sector"
        },
        FEDERACION: {
          code: "FEDERACION",
          label: "Federaci\xF3n",
          userName: "Alberto Herrera",
          userEmail: "presidencia@fedepatinaje.demo.co",
          userDoc: "CC 16.789.234",
          org: "Fed. Colombiana de Patinaje",
          avatar: "AH",
          color: "#1f78d1",
          short: "Aprueba sus ligas \xB7 cargue masivo de ligas de su deporte",
          group: "Organismos"
        },
        LIGA: {
          code: "LIGA",
          label: "Liga",
          userName: "Sandra Mej\xEDa",
          userEmail: "direccion@ligapatinajevalle.demo.co",
          userDoc: "CC 31.567.890",
          org: "Liga de Patinaje del Valle",
          avatar: "SM",
          color: "#7c3aed",
          short: "Aprueba sus clubes \xB7 cargue masivo de clubes de su liga",
          group: "Organismos"
        },
        CLUB: {
          code: "CLUB",
          label: "Club",
          userName: "\xD3scar Cardona",
          userEmail: "admin@clubpatincali.demo.co",
          userDoc: "CC 94.321.678",
          org: "Club Pat\xEDn Cali",
          avatar: "OC",
          color: "#1f8923",
          short: "Confirma la afiliaci\xF3n de sus deportistas",
          group: "Organismos"
        },
        /* v1.10.0 · la misma persona (Óscar) con un segundo rol dentro del mismo club: solo revisa documentos y ve su perfil. */
        REVISOR_DOC: {
          code: "REVISOR_DOC",
          label: "Revisor de documentos",
          userName: "\xD3scar Cardona",
          userEmail: "admin@clubpatincali.demo.co",
          userDoc: "CC 94.321.678",
          org: "Club Pat\xEDn Cali",
          avatar: "OC",
          color: "#1f8923",
          short: "Revisa los documentos de parentesco de los menores",
          group: "Organismos",
          personaId: "DEP-029"
        },
        DEPORTISTA: {
          code: "DEPORTISTA",
          label: "Deportista",
          userName: "Valentina Ortiz",
          userEmail: "valentina.ortiz@correo.demo.co",
          userDoc: "CC 1.144.556.778",
          org: "\u2014",
          avatar: "VO",
          color: "#0e7490",
          short: "Gestiona su afiliaci\xF3n a un club deportivo",
          group: "Personas",
          deportistaId: "DEP-001"
        },
        /* Ministro (P-01, propuesta): visualizador anclado a la raíz. Consulta todo el SND —jerarquía,
           deportistas, eventos y fichas— sin aprobar, sancionar ni crear nada. Lo crea Naowee. */
        MINISTRO: {
          code: "MINISTRO",
          label: "Ministro (consulta)",
          userName: "Despacho del Ministro",
          userEmail: "despacho@mindeporte.demo.co",
          userDoc: "Cuenta institucional",
          org: "Ministerio del Deporte",
          avatar: "DM",
          color: "#334155",
          short: "Consulta todo el SND sin aprobar, sancionar ni crear",
          group: "Rector\xEDa"
        },
        /* Fase 3 · usuario territorial: lo crea el Ministerio; consulta su territorio y registra
           deportistas autodeclarados con club propuesto (P-11, P-12). No aprueba. */
        TERRITORIAL: {
          code: "TERRITORIAL",
          label: "Encargado departamental",
          userName: "Ana Luc\xEDa Valencia",
          userEmail: "avalencia@valledelcauca.demo.gov.co",
          userDoc: "CC 66.912.345",
          org: "Valle del Cauca",
          avatar: "AV",
          color: "#b45309",
          short: "Consulta los organismos y deportistas de su territorio y registra deportistas autodeclarados",
          group: "Territorio"
        },
        /* v1.11.0 · encargado municipal: el mismo rol territorial anclado a un municipio (en la demo, Arauca).
           Tiene «Mi perfil»; el departamento de su formulario de registro viene asignado y bloqueado. */
        MUNICIPAL: {
          code: "MUNICIPAL",
          label: "Encargado municipal",
          userName: "Jose Mar\xEDa Suarez Arias",
          userEmail: "jsuarez@arauca.demo.gov.co",
          userDoc: "CC 7.541.284",
          org: "Arauca (Arauca)",
          avatar: "JS",
          color: "#b45309",
          short: "Consulta los clubes y deportistas de su municipio y registra deportistas autodeclarados",
          group: "Territorio"
        },
        /* v1.6.0 · perfil multi-rol: una persona con varias facetas
           (deportista + tutora legal + personal de apoyo) en un solo perfil. */
        PERSONA: {
          code: "PERSONA",
          label: "Persona multi-rol",
          userName: "Laura G\xF3mez",
          userEmail: "laura.gomez@correo.co",
          userDoc: "CC 1.032.987.456",
          org: "\u2014",
          avatar: "LG",
          color: "#0e7490",
          short: "Deportista, tutora legal y entrenadora: un solo perfil",
          group: "Personas"
        }
      };
      NIVELES_JERARQUIA = [["comite", "Comit\xE9s"], ["federacion", "Federaciones"], ["liga", "Ligas"], ["club", "Clubes"], ["deportista", "Deportistas"]];
      NIVEL_JERARQUIA_IDX = (n) => NIVELES_JERARQUIA.findIndex(([x]) => x === n);
      NIVEL_PROPIO = { MINDEPORTE: null, MINISTRO: null, COMITE: "comite", FEDERACION: "federacion", LIGA: "liga", CLUB: "club", DEPORTISTA: "deportista", TERRITORIAL: "federacion", MUNICIPAL: "liga" };
      jerarquiaItems = (code) => {
        const hijos = nivelesForRole(code);
        if (hijos.length === 1 && code !== "MUNICIPAL") return [];
        return [
          { id: "jerarquia", label: "Jerarqu\xEDa SND", icon: "sitemap", route: "jerarquia.html" },
          ...hijos.map(({ id, label }) => ({ id: `jerarquia-${id}`, label, icon: "level", route: `jerarquia.html?nivel=${id}`, child: true }))
        ];
      };
      MENU_BY_ROLE = {
        MINDEPORTE: [
          { section: null, items: jerarquiaItems("MINDEPORTE") },
          { section: "GESTI\xD3N", items: [
            { id: "bandeja", label: "Bandeja de aprobaciones", icon: "inbox", route: "bandeja.html" },
            { id: "registro", label: "Registro de organismo", icon: "filePlus", route: "registro.html" },
            { id: "usuarios", label: "Usuarios", icon: "users", route: "usuarios.html" }
          ] }
        ],
        COMITE: [
          { section: null, items: jerarquiaItems("COMITE") },
          { section: "MI SECTOR", items: [
            { id: "bandeja", label: "Mis federaciones", icon: "inbox", route: "bandeja.html" },
            { id: "cargue", label: "Cargue masivo", icon: "upload", route: "cargue.html" }
          ] },
          { section: "DEPORTISTAS", items: [
            { id: "deportistas", label: "Mis deportistas", icon: "users", route: "deportistas.html" }
          ] },
          { section: "MI ORGANISMO", items: [{ id: "mi-organismo", label: "Mi organismo", icon: "id", route: "organismo-detalle.html" }, { id: "eventos", label: "Eventos", icon: "cal", route: "organismo-detalle.html?tab=eventos" }, { id: "usuarios", label: "Usuarios", icon: "users", route: "usuarios.html" }] }
        ],
        FEDERACION: [
          { section: null, items: jerarquiaItems("FEDERACION") },
          { section: "MIS LIGAS", items: [
            { id: "bandeja", label: "Mis ligas", icon: "inbox", route: "bandeja.html" },
            { id: "cargue", label: "Cargue masivo", icon: "upload", route: "cargue.html" }
          ] },
          { section: "DEPORTISTAS", items: [
            { id: "deportistas", label: "Mis deportistas", icon: "users", route: "deportistas.html" }
          ] },
          { section: "MI ORGANISMO", items: [{ id: "mi-organismo", label: "Mi organismo", icon: "id", route: "organismo-detalle.html" }, { id: "eventos", label: "Eventos", icon: "cal", route: "organismo-detalle.html?tab=eventos" }, { id: "usuarios", label: "Usuarios", icon: "users", route: "usuarios.html" }] }
        ],
        LIGA: [
          { section: null, items: jerarquiaItems("LIGA") },
          { section: "MIS CLUBES", items: [
            { id: "bandeja", label: "Mis clubes", icon: "inbox", route: "bandeja.html" },
            { id: "cargue", label: "Cargue masivo", icon: "upload", route: "cargue.html" }
          ] },
          { section: "DEPORTISTAS", items: [
            { id: "deportistas", label: "Mis deportistas", icon: "users", route: "deportistas.html" }
          ] },
          { section: "MI ORGANISMO", items: [{ id: "mi-organismo", label: "Mi organismo", icon: "id", route: "organismo-detalle.html" }, { id: "eventos", label: "Eventos", icon: "cal", route: "organismo-detalle.html?tab=eventos" }, { id: "usuarios", label: "Usuarios", icon: "users", route: "usuarios.html" }] }
        ],
        CLUB: [
          { section: null, items: jerarquiaItems("CLUB") },
          /* «Mis deportistas» (ORG-09) primero: es el plantel ya afiliado — el
             estado permanente del club. La bandeja es el trabajo pendiente. */
          { section: "DEPORTISTAS", items: [
            { id: "deportistas", label: "Mis deportistas", icon: "users", route: "deportistas.html" },
            { id: "bandeja", label: "Solicitudes de deportistas", icon: "inbox", route: "bandeja.html" },
            { id: "documentos", label: "Revisi\xF3n documental", icon: "checkCircle", route: "documentos.html" }
          ] },
          { section: "MI ORGANISMO", items: [{ id: "mi-organismo", label: "Mi organismo", icon: "id", route: "organismo-detalle.html" }, { id: "eventos", label: "Eventos", icon: "cal", route: "organismo-detalle.html?tab=eventos" }, { id: "usuarios", label: "Usuarios", icon: "users", route: "usuarios.html" }] }
        ],
        /* Fase 2: el perfil multi-rol es la ficha única de la persona; el carné sigue en afiliacion.html. */
        REVISOR_DOC: [
          { section: null, items: [
            { id: "documentos", label: "Revisi\xF3n documental", icon: "checkCircle", route: "documentos.html" },
            { id: "perfil", label: "Mi perfil", icon: "user", route: "perfil.html?persona=DEP-029" }
          ] }
        ],
        DEPORTISTA: [
          { section: null, items: [
            { id: "perfil", label: "Mi perfil", icon: "user", route: "perfil.html" },
            { id: "carne", label: "Carn\xE9 digital", icon: "id", route: "afiliacion.html?sec=carne" }
          ] }
        ],
        PERSONA: [
          { section: null, items: [{ id: "perfil", label: "Mi perfil", icon: "user", route: "perfil.html" }] }
        ],
        MINISTRO: [
          { section: null, items: jerarquiaItems("MINISTRO") },
          { section: "CONSULTA", items: [
            { id: "deportistas", label: "Deportistas", icon: "users", route: "deportistas.html" }
          ] }
        ],
        MUNICIPAL: [
          { section: null, items: [{ id: "perfil", label: "Mi perfil", icon: "user", route: "perfil.html?persona=DEP-032" }, ...jerarquiaItems("MUNICIPAL")] },
          { section: "MI TERRITORIO", items: [
            { id: "deportistas", label: "Deportistas", icon: "users", route: "deportistas.html" }
          ] }
        ],
        TERRITORIAL: [
          { section: null, items: jerarquiaItems("TERRITORIAL") },
          { section: "MI TERRITORIO", items: [
            { id: "deportistas", label: "Deportistas", icon: "users", route: "deportistas.html" }
          ] }
        ]
      };
      PERSONAS = {
        sandra: {
          userName: "Sandra Mej\xEDa",
          userEmail: "sandra.mejia@correo.demo.co",
          userDoc: "CC 31.567.890",
          avatar: "SM",
          contextos: [{ role: "LIGA", org: "LIG-001" }, { role: "LIGA", org: "LIG-006" }, { role: "FEDERACION", org: "FED-040" }]
        }
      };
      PERSONA_KEY = "naowee-organismos-persona";
      PERSONA_POR_ROL = { LIGA: "sandra" };
      ROLE_DEFAULT = Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, { userName: r.userName, org: r.org }]));
      (function aplicarContexto() {
        try {
          const code = new URLSearchParams(window.location.search).get("role");
          if (!ROLES[code]) return;
          const p = personaDe(code);
          if (p) Object.assign(ROLES[code], { userName: p.userName, userEmail: p.userEmail, userDoc: p.userDoc, avatar: p.avatar, persona: p.id, contextos: p.contextos });
          const org2 = getOrganismo(scopeFor(code));
          if (org2 && contextoDe(code)) ROLES[code].org = org2.nombre;
          const pid = new URLSearchParams(window.location.search).get("persona");
          const per = ["PERSONA", "DEPORTISTA"].includes(code) && pid && pid !== "laura" && pid !== "ajena" ? getDeportista(pid) : null;
          if (per && !per.tutorId) Object.assign(ROLES[code], {
            userName: per.nombre,
            userEmail: per.correo || "",
            userDoc: `${per.tipoDoc} ${per.numDoc}`,
            avatar: per.nombre.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase(),
            label: per.esDeportista === false ? per.rolTutor ? "Tutor legal" : "Personal deportivo" : "Deportista"
          });
          const terr = territorioDe(code);
          if (terr) Object.assign(ROLES[code], { org: terr.municipio ? `${terr.municipio} (${terr.depto})` : terr.depto, label: terr.municipio ? "Encargado municipal" : "Encargado departamental" });
          if (!p && org2 && contextoDe(code) && org2.repLegal && org2.repLegal.nombre) {
            const nombre = `${org2.repLegal.nombre} ${org2.repLegal.apellido || ""}`.trim();
            Object.assign(ROLES[code], {
              userName: nombre,
              userEmail: org2.repLegal.correo || "",
              userDoc: `${org2.repLegal.tipoDoc || "CC"} ${org2.repLegal.numDoc || ""}`,
              avatar: nombre.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()
            });
          }
        } catch (_) {
        }
      })();
      ROLES_ORGANISMO = ["COMITE", "FEDERACION", "LIGA", "CLUB"];
      MENU_NO_ACTIVO = [{ section: null, items: [{ id: "mi-organismo", label: "Mi organismo", icon: "id", route: "organismo-detalle.html" }] }];
      _toastTimer = null;
      _tooltipEl = null;
      TIPO_TXT = { comite: "Comit\xE9", federacion: "Federaci\xF3n", liga: "Liga", club: "Club" };
      COLOR_TIPO = { comite: "#d74009", federacion: "#1f78d1", liga: "#7c3aed", club: "#1f8923" };
      NO_INICIAL = /* @__PURE__ */ new Set(["liga", "club", "federaci\xF3n", "federacion", "comit\xE9", "comite", "colombiana", "colombiano", "de", "del", "la", "el", "los", "las", "y", "deportivo"]);
      ROLES_DEL_CLUB = [
        { code: "CLUB", nombre: "Administrador del club", desc: "Confirma afiliaciones, gestiona deportistas y usuarios, y revisa documentos." },
        { code: "REVISOR_DOC", nombre: "Revisor de documentos", desc: "Revisa los documentos de parentesco de los menores y ve su perfil." }
      ];
      esRolDelClub = (code) => ROLES_DEL_CLUB.some((x) => x.code === code);
      NOTIF_KEY = "naowee-organismos-notif-leidas";
      MES_N = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
      leidasNotif = () => {
        try {
          return JSON.parse(sessionStorage.getItem(NOTIF_KEY) || "[]");
        } catch (_) {
          return [];
        }
      };
      HOME_DEMO = { CLUB: "bandeja.html", DEPORTISTA: "perfil.html", PERSONA: "perfil.html" };
      MODE_KEY = "naowee-organismos-demo-mode";
      TOUR_KEY = "naowee-organismos-tour-seen";
      esLocal = () => location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      ROLE_GROUPS = [
        { label: "Rector\xEDa", codes: ["MINDEPORTE", "MINISTRO"] },
        { label: "Territorio", codes: ["TERRITORIAL", "MUNICIPAL"] },
        { label: "Cabezas de sector", codes: ["COMITE"] },
        { label: "Organismos", codes: ["FEDERACION", "LIGA", "CLUB"] },
        { label: "Personas", codes: ["DEPORTISTA", "PERSONA"] }
      ];
    }
  });

  // shared/usuarios.js
  var usuarios_exports = {};
  function all() {
    return usuariosDe(orgId);
  }
  function internos() {
    return all().filter((u) => isMin ? u.rol === "TERRITORIAL" : u.rol !== "ADMIN");
  }
  function rolDeCreador(nombre) {
    const u = all().find((x) => x.nombre === nombre);
    if (u) return ROL[u.rol] ? ROL[u.rol].nombre : "";
    return isMin ? "" : "Nivel superior";
  }
  function render() {
    const sub = document.getElementById("pageSub");
    if (!orgId) {
      sub.textContent = "Aqu\xED cada organismo gestiona su cuenta principal y sus usuarios internos.";
      root.innerHTML = `<div class="naowee-card"><div class="naowee-empty-state">
      <span class="naowee-empty-state__icon">${I.usersLg}</span>
      <p class="naowee-empty-state__title">Tu rol no gestiona usuarios</p>
      <p class="naowee-empty-state__description">Los usuarios los gestiona la cuenta principal de cada organismo y, para los territoriales, el Ministerio del Deporte.</p>
    </div></div>`;
      return;
    }
    const noActivo = !isMin && organismoNoActivo(roleCode);
    sub.textContent = isMin ? "Los administradores del Ministerio y los usuarios territoriales que consultan un departamento o un municipio." : `La cuenta principal de ${org ? org.nombre : "tu organismo"} y los usuarios internos que trabajan con ella. Cada uno ve solo lo que su rol le permite.`;
    headAct.innerHTML = noActivo || !creables.length ? "" : `<button type="button" class="naowee-btn naowee-btn--loud" data-act="invite">${I.userPlus}${isMin ? "Crear usuario territorial" : "Invitar usuario"}</button>`;
    if (noActivo) {
      root.innerHTML = mainHtml() + `<div class="naowee-card"><div class="naowee-empty-state">
      <span class="naowee-empty-state__icon">${I.lock}</span>
      <p class="naowee-empty-state__title">Podr\xE1s invitar usuarios cuando tu organismo est\xE9 activo</p>
      <p class="naowee-empty-state__description">${esc(org.nombre)} est\xE1 en estado ${esc(org.estado)}. Mientras tanto solo puedes ver \xABMi organismo\xBB.</p>
    </div></div>`;
      return;
    }
    root.innerHTML = mainHtml() + `<div id="usPanel">${panelHtml()}</div>`;
  }
  function mainHtml() {
    if (isMin) {
      const admins = all().filter((u) => u.rol === "ADMIN_MIN");
      const tu2 = (a2) => a2.nombre === meName;
      return `<section class="naowee-card us-admins" aria-labelledby="usAdmTitle">
      <div class="us-admins__head">
        <div>
          <h2 class="us-admins__title" id="usAdmTitle">Administradores del Ministerio</h2>
          <p class="us-admins__sub">${admins.length} ${admins.length === 1 ? "cuenta" : "cuentas"} del m\xF3dulo de Organismos.</p>
        </div>
        ${badge("neutral", "Solo lectura", "naowee-badge--large")}
      </div>
      <ul class="us-admins__list">
        ${admins.map((a2) => `<li class="us-admins__item">
          <span class="us-ava" aria-hidden="true">${esc(ini(a2.nombre))}</span>
          <div style="min-width:0">
            <div class="us-admins__name">${esc(a2.nombre)}${tu2(a2) ? badge("brand", "T\xFA") : ""}</div>
            <div class="us-admins__mail">${esc(a2.correo)}</div>
          </div>
        </li>`).join("")}
      </ul>
      ${msg("informative", "info", "<strong>Los crea Naowee.</strong> Para sumar o retirar un administrador del Ministerio, p\xEDdelo a soporte de Naowee.")}
      ${msg("caution", "info", "<strong>Administradores por m\xF3dulo.</strong> En la Suite cada administrador del Ministerio es de un m\xF3dulo (por ejemplo, Fomento administra Eventos; Infraestructura, Escenarios), bajo un administrador general. La matriz de roles est\xE1 pendiente con Producto.")}
      <p class="us-admins__compact"><span class="us-stack" aria-hidden="true">${admins.map((a2) => `<span class="us-ava">${esc(ini(a2.nombre))}</span>`).join("")}</span><span><strong>${admins.length} administradores del Ministerio</strong> \xB7 los crea Naowee</span></p>
    </section>`;
    }
    const a = all().find((u) => u.rol === "ADMIN");
    if (!a) return "";
    const tu = a.nombre === meName;
    return `<section class="naowee-card us-main" aria-label="Cuenta principal">
    <span class="us-ava" aria-hidden="true">${esc(ini(a.nombre))}</span>
    <div style="min-width:0">
      <div class="us-main__top"><h2 class="us-main__name">${esc(a.nombre)}</h2>${badge("brand", tu ? "Cuenta principal \xB7 T\xFA" : "Cuenta principal")}${badge(ESTADO[a.estado] || "neutral", a.estado)}</div>
      <p class="us-main__role">Administrador del organismo</p>
      <p class="us-main__meta">${esc(a.doc)} \xB7 ${esc(a.correo)}</p>
    </div>
    <p class="us-main__side">Se cre\xF3 con el alta de ${esc(orgCorto())}: mientras no estuvo Activo solo ve\xEDa \xABMi organismo\xBB para completar o corregir su registro. Tiene todos los permisos desde que lo activ\xF3 <strong>${esc(a.creadoPor)}</strong>${a.fecha ? ` el ${fmt(a.fecha)}` : ""}. Es la \xFAnica cuenta principal; si cambia la persona, la reasigna el nivel superior.</p>
  </section>`;
  }
  function panelHtml() {
    const n = internos().length;
    const tabs = [
      ["users", `Usuarios<span class="us-tab-q">${isMin ? "territoriales" : "internos"}</span>`, n],
      ["roles", "Roles del organismo", null]
    ];
    return `<section class="naowee-card bj-panel us-panel" aria-label="Usuarios y roles">
    <div class="naowee-tabs bj-tabs" role="tablist" aria-label="Vistas de usuarios">
      ${tabs.map(([id, l, c]) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" class="naowee-tab ${S.tab === id ? "naowee-tab--selected" : ""}" aria-selected="${S.tab === id}" tabindex="${S.tab === id ? 0 : -1}" data-tab="${id}">${l}${c != null ? `<span class="us-tabcount">${c}</span>` : ""}</button>`).join("")}
    </div>
    <div class="us-tabpanel" role="tabpanel" id="panel-${S.tab}" aria-labelledby="tab-${S.tab}" tabindex="0">
      ${S.tab === "users" ? usersHtml() : rolesHtml()}
    </div>
    ${isMin ? "" : `<p class="us-panel-note">${I.lock}<span>Un usuario interno nunca ve m\xE1s que el administrador que lo cre\xF3. Nadie se borra: un usuario desactivado conserva su historial y puedes reactivarlo.</span></p>`}
  </section>`;
  }
  function filtered(list) {
    const q = S.q.trim().toLowerCase();
    return list.filter((u) => (S.estado === "Todos" || u.estado === S.estado) && (!q || [u.nombre, u.doc, u.correo, (ROL[u.rol] || {}).nombre, u.ancla ? nombreTerritorio(u.ancla) : ""].join(" ").toLowerCase().includes(q)));
  }
  function usersHtml() {
    const base = internos();
    if (!base.length) {
      return `<div class="naowee-empty-state">
      <span class="naowee-empty-state__icon">${I.usersLg}</span>
      <p class="naowee-empty-state__title">${isMin ? "A\xFAn no hay usuarios territoriales" : "Por ahora solo est\xE1s t\xFA"}</p>
      <p class="naowee-empty-state__description">${isMin ? "Crea encargados departamentales o municipales. Llegan con un correo para activar su cuenta." : `Invita a las personas que te ayudan a gestionar ${esc(orgCorto())}. Llegan con un correo para activar su cuenta.`}</p>
      ${creables.length ? `<div class="naowee-empty-state__action"><button type="button" class="naowee-btn naowee-btn--quiet" data-act="invite">${I.userPlus}${isMin ? "Crear usuario territorial" : "Invitar usuario"}</button></div>` : ""}
    </div>`;
    }
    const list = filtered(base);
    const bar = `<div class="bj-panel__bar">
    <div class="naowee-searchbox bj-search${S.q ? " naowee-searchbox--has-value" : ""}">
      <div class="naowee-searchbox__input-wrap">
        <span class="naowee-searchbox__icon">${I.search}</span>
        <input class="naowee-searchbox__input" id="usSearch" type="search" value="${esc(S.q)}" placeholder="${isMin ? "Buscar por nombre, documento o territorio" : "Buscar por nombre, documento o rol"}" aria-label="Buscar usuarios">
        <button type="button" class="naowee-searchbox__clear" id="usClear" aria-label="Limpiar b\xFAsqueda">${I.x}</button>
      </div>
    </div>
    <label class="bj-filter"><span class="bj-filter__lbl">Estado</span>
      <select class="bj-filter__select" id="usEstado">
        ${["Todos", "Activo", "Invitado", "Desactivado"].map((e) => `<option value="${e}"${S.estado === e ? " selected" : ""}>${e === "Todos" ? "Todos los estados" : e}</option>`).join("")}
      </select>
    </label>
    <span class="us-count" aria-live="polite">${list.length === base.length ? `${list.length} ${list.length === 1 ? "usuario" : "usuarios"}` : `${list.length} de ${base.length}`}</span>
  </div>`;
    const ajenos = base.some((u) => u.creadoPor !== meName && u.estado !== "Desactivado");
    const help = ajenos ? `<p class="us-tablehelp">${I.info}<span>${isMin ? "Como administrador del Ministerio puedes desactivar a cualquier usuario territorial, tambi\xE9n a los que cre\xF3 otro administrador." : "Como cuenta principal puedes desactivar a cualquier usuario interno, tambi\xE9n a los que invit\xF3 otra persona."}</span></p>` : "";
    if (!list.length) {
      return bar + `<div class="naowee-empty-state">
      <span class="naowee-empty-state__icon">${I.search}</span>
      <p class="naowee-empty-state__title">Sin resultados</p>
      <p class="naowee-empty-state__description">Ning\xFAn usuario coincide con la b\xFAsqueda o el estado elegido.</p>
    </div>`;
    }
    const col2 = isMin ? "Territorio" : "Rol";
    return bar + help + `<div class="cg-table-wrap"><table class="cg-table bj-table">
    <thead><tr><th scope="col">Usuario</th><th scope="col">${col2}</th><th scope="col">Estado</th><th scope="col">Creado por</th><th scope="col" class="us-th-acts">Acciones</th></tr></thead>
    <tbody>${list.map((u) => rowHtml(u, col2)).join("")}</tbody>
  </table></div>`;
  }
  function rowHtml(u, col2) {
    const r = ROL[u.rol] || { nombre: u.rol };
    const off = u.estado === "Desactivado";
    const second = isMin ? `<span class="us-cell-strong">${esc(u.ancla ? u.ancla.municipio || u.ancla.depto : "\u2014")}</span><span class="us-sub">${u.ancla && u.ancla.municipio ? `Municipal \xB7 ${esc(u.ancla.depto)}` : "Departamental"}</span>` : `<span class="us-cell-strong">${esc(r.nombre)}</span>${r.propuesta ? `<span class="us-sub">${propuestaTxt(r)}</span>` : ""}`;
    const when = u.estado === "Invitado" ? `Invitado el ${fmt(u.fecha)}` : off ? `Creado el ${fmt(u.fecha)}` : `Desde el ${fmt(u.fecha)}`;
    const byRol = rolDeCreador(u.creadoPor);
    const acts = [];
    if (u.personaId) acts.push(`<a class="naowee-btn naowee-btn--mute naowee-btn--small" href="perfil.html?role=${esc(roleCode)}&persona=${esc(u.personaId)}&from=${encodeURIComponent("usuarios.html?role=" + roleCode)}" aria-label="Ver el perfil de ${esc(u.nombre)}">${I.user}Ver perfil</a>`);
    if (u.estado === "Invitado") acts.push(`<button type="button" class="naowee-btn naowee-btn--mute naowee-btn--small" data-act="resend" data-id="${esc(u.id)}" aria-label="Reenviar invitaci\xF3n a ${esc(u.nombre)}">${I.mail}Reenviar</button>`);
    if (off) acts.push(`<button type="button" class="naowee-btn naowee-btn--mute naowee-btn--small" data-act="reactivate" data-id="${esc(u.id)}" aria-label="Reactivar a ${esc(u.nombre)}">${I.refresh}Reactivar</button>`);
    else acts.push(`<button type="button" class="naowee-btn naowee-btn--mute naowee-btn--small us-btn-neg" data-act="deactivate" data-id="${esc(u.id)}" aria-label="Desactivar a ${esc(u.nombre)}">${I.ban}Desactivar</button>`);
    return `<tr class="${off ? "us-row--off" : ""}${S.newId === u.id ? " us-row--new" : ""}" data-row="${esc(u.id)}">
    <td class="us-td-user" data-label="Usuario"><div class="us-user"><span class="us-ava us-ava--sm" aria-hidden="true">${esc(ini(u.nombre))}</span><div style="min-width:0"><div class="bj-org__name">${esc(u.nombre)}</div><div class="bj-org__sub">${esc(u.doc)}</div><div class="bj-org__sub">${esc(u.correo)}</div></div></div></td>
    <td data-label="${col2}"><div>${second}</div></td>
    <td data-label="Estado"><div>${badge(ESTADO[u.estado] || "neutral", u.estado)}<span class="us-sub us-nowrap">${when}</span></div></td>
    <td data-label="Creado por"><div><span class="us-cell-strong" style="font-weight:500">${esc(u.creadoPor)}${u.creadoPor === meName ? " (t\xFA)" : ""}</span>${byRol ? `<span class="us-sub">${esc(byRol)}</span>` : ""}</div></td>
    <td class="bj-row-action" data-label=""><div class="us-menu">
      <button type="button" class="naowee-btn naowee-btn--mute naowee-btn--small us-menu__btn" data-menu aria-haspopup="menu" aria-expanded="false" aria-label="Acciones de ${esc(u.nombre)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg></button>
      <div class="us-menu__list" role="menu">${acts.map((a) => a.replace("naowee-btn naowee-btn--mute naowee-btn--small us-btn-neg", "us-menu__item us-menu__item--neg").replace("naowee-btn naowee-btn--mute naowee-btn--small", "us-menu__item").replace(/^<(button|a) /, '<$1 role="menuitem" ')).join("")}</div></div></td>
  </tr>`;
  }
  function creadorTxt(r) {
    if (r.creaRol === "NAOWEE") return "Naowee";
    if (!r.creaRol) return "El nivel superior, al activar el organismo";
    return (ROL[r.creaRol] || {}).nombre || r.creaRol;
  }
  function rolesHtml() {
    const marcas = isMin ? [] : MARCAS[orgId] || [];
    let intro;
    if (isMin) intro = msg("informative", "info", "Los administradores del Ministerio los crea Naowee. T\xFA creas a los usuarios territoriales, anclados a un departamento o a un municipio.");
    else if (marcas.length) intro = msg("informative", "info", `${esc(org.nombre)} tiene la marca <strong>${esc(marcas.map((m) => MARCA_NOMBRE[m] || m).join(", "))}</strong>; por eso puede usar sus roles. Los roles transversales sirven para cualquier organismo: hoy no hay ninguno aprobado y el Revisor de registros es una propuesta.`);
    else intro = msg("informative", "info", `${esc(org.nombre)} no tiene marcas: adem\xE1s de la cuenta principal, solo aplican los roles transversales. El Revisor de registros es una propuesta${org.tipo === "club" ? "; el Revisor de documentos s\xED aplica a los clubes" : ""}.`);
    const users = internos();
    const card = (r) => {
      const yours = r.creaRol === viewerRol;
      const isMe = r.id === viewerRol;
      const badges = (r.transversal ? badge("neutral", "Transversal") : "") + (r.marca ? badge("brand", MARCA_NOMBRE[r.marca] || r.marca) : "") + (r.propuesta ? badge("informative", propuestaTxt(r)) : "") + (isMe ? badge("brand", "Tu rol") : "");
      let foot;
      if (yours) foot = `<p class="us-role__foot us-role__foot--yes">${I.check}Lo creas t\xFA</p>`;
      else if (isMe) foot = `<p class="us-role__foot us-role__foot--no">${I.lock}Es tu cuenta; no se asigna desde aqu\xED</p>`;
      else foot = `<p class="us-role__foot us-role__foot--no">${I.lock}No lo creas t\xFA: lo crea ${r.creaRol === "NAOWEE" ? "Naowee" : `el ${esc(creadorTxt(r))}`}</p>`;
      const cuenta = r.principal || r.id === "ADMIN_MIN" ? "" : `<dt>En ${isMin ? "el Ministerio" : "tu organismo"}</dt><dd>${users.filter((u) => u.rol === r.id && u.estado !== "Desactivado").length} activos o invitados</dd>`;
      return `<article class="us-role${yours ? " us-role--mine" : ""}">
      <div class="us-role__top"><h3 class="us-role__name">${esc(r.nombre)}</h3><div class="us-role__badges">${badges}</div></div>
      <p class="us-role__does">${esc(r.desc)}</p>
      ${canHtml(r.id)}
      <dl class="us-role__kv"><dt>Lo crea</dt><dd>${esc(creadorTxt(r))}</dd>${cuenta}</dl>
      ${foot}
    </article>`;
    };
    const groups = isMin ? [["Ministerio del Deporte", catalogo.filter((r) => r.id === "ADMIN_MIN")], ["Usuarios territoriales", catalogo.filter((r) => r.id === "TERRITORIAL")]] : [
      ["Cuenta principal", catalogo.filter((r) => r.principal)],
      ...marcas.map((m) => [`Marca ${MARCA_NOMBRE[m] || m}`, catalogo.filter((r) => r.marca === m)]),
      ["Transversales", catalogo.filter((r) => r.transversal)]
    ];
    return `<div class="us-cat">${intro}${groups.filter(([, rs]) => rs.length).map(([t, rs]) => `<h3 class="us-cat__group">${esc(t)}</h3><div class="us-roles">${rs.map(card).join("")}</div>`).join("")}</div>`;
  }
  function renderPanel(focusSel) {
    const host = document.getElementById("usPanel");
    if (!host) return;
    host.innerHTML = panelHtml();
    if (focusSel) {
      const el = document.querySelector(focusSel);
      if (el) {
        el.focus();
        if (el.type === "search") el.setSelectionRange(el.value.length, el.value.length);
      }
    }
  }
  function modal({ title, body, ok, okClass, size }, onOk, opener) {
    const ov = document.createElement("div");
    ov.className = "reg-modal-overlay bj-modal-ov";
    ov.innerHTML = `
    <div class="reg-modal bj-modal us-dlg${size === "sm" ? " bj-modal--sm" : ""}" role="dialog" aria-modal="true" aria-labelledby="dlgTitle">
      <div class="reg-modal__head"><h3 class="reg-modal__title" id="dlgTitle">${esc(title)}</h3><button type="button" class="reg-modal__close" data-close aria-label="Cerrar">${I.x}</button></div>
      <div class="reg-modal__body">${body}</div>
      <div class="reg-modal__foot bj-modal__foot">
        <button type="button" class="naowee-btn naowee-btn--mute" data-close>Cancelar</button>
        <button type="button" class="naowee-btn ${okClass || "naowee-btn--loud"}" id="dlgOk">${esc(ok)}</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add("is-open"));
    const close = (after) => {
      if (ov.__closing) return;
      ov.__closing = true;
      ov.classList.remove("is-open");
      document.removeEventListener("keydown", onKey, true);
      setTimeout(() => {
        ov.remove();
        if (after) after();
        else if (opener && document.body.contains(opener)) opener.focus();
      }, 300);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const f = [...ov.querySelectorAll("button, select, textarea, input")].filter((x) => !x.disabled && x.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    ov.addEventListener("click", (e) => {
      if (e.target === ov || e.target.closest("[data-close]")) close();
    });
    ov.querySelector("#dlgOk").addEventListener("click", () => onOk(ov, close));
    setTimeout(() => {
      const f = ov.querySelector("input:not([type=radio]), select") || ov.querySelector("#dlgOk");
      f.focus();
    }, 60);
    return ov;
  }
  function personFields() {
    return field("fName", "Nombre completo", text("fName", "text", "Como aparece en el documento", 'autocomplete="name"'), "", true) + field("fTipo", "Tipo de documento", select("fTipo", TIPOS.map(([v, l]) => `<option value="${v}">${l}</option>`).join(""))) + field("fDoc", "N\xFAmero de documento", text("fDoc", "text", "Sin puntos ni espacios", 'inputmode="numeric"')) + field("fMail", "Correo electr\xF3nico", text("fMail", "email", "nombre@dominio.co", 'autocomplete="email"'), "Le llega aqu\xED el enlace para activar su cuenta.", true);
  }
  function setErr(ov, id, txt) {
    const w = ov.querySelector(`[data-field="${id}"]`);
    const e = ov.querySelector(`#${id}Err`);
    const input = ov.querySelector(`#${id}`);
    if (!w || !e) return;
    if (txt) {
      w.classList.add("naowee-textfield--error");
      e.hidden = false;
      e.querySelector("[data-errtxt]").textContent = txt;
      if (input) input.setAttribute("aria-invalid", "true");
    } else {
      w.classList.remove("naowee-textfield--error");
      e.hidden = true;
      if (input) input.removeAttribute("aria-invalid");
    }
  }
  function validatePerson(ov) {
    const v = (id) => ov.querySelector(`#${id}`).value.trim();
    const errs = [];
    const name = v("fName"), doc = v("fDoc").replace(/[.\s]/g, ""), mail = v("fMail");
    const todos = usuariosDe(orgId);
    const nameBad = name.split(/\s+/).filter(Boolean).length < 2;
    setErr(ov, "fName", nameBad ? "Escribe nombre y apellido." : null);
    if (nameBad) errs.push("fName");
    let dErr = null;
    if (!doc) dErr = "Escribe el n\xFAmero de documento.";
    else if (todos.some((u) => docKey(u.doc) && docKey(u.doc) === docKey(doc))) dErr = "Ya hay un usuario con ese documento.";
    setErr(ov, "fDoc", dErr);
    if (dErr) errs.push("fDoc");
    let mErr = null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) mErr = "Escribe un correo v\xE1lido.";
    else if (todos.some((u) => String(u.correo || "").toLowerCase() === mail.toLowerCase())) mErr = "Ya hay un usuario con ese correo.";
    setErr(ov, "fMail", mErr);
    if (mErr) errs.push("fMail");
    return { errs, data: { nombre: name, doc: `${v("fTipo")} ${fmtDoc(doc)}`, correo: mail } };
  }
  function openInvite(opener) {
    const otros = catalogo.filter((r) => !r.principal && r.creaRol !== viewerRol);
    const roleInfo = (id) => {
      const r = ROL[id];
      return `<p class="us-roleinfo__head">${esc(r.nombre)}${r.propuesta ? badge("informative", propuestaTxt(r)) : ""}</p>
      ${canHtml(id)}
      <p class="us-roleinfo__who">Lo crea: <strong>${esc(creadorTxt(r))}</strong></p>`;
    };
    const help = ["Solo ves los roles que t\xFA puedes crear.", ...otros.map((r) => `El ${r.nombre} lo invita el ${creadorTxt(r)}.`)].join(" ");
    const body = `
    <p class="us-lead">Le enviamos un correo para que active su cuenta. Mientras no lo haga, aparece como <strong>Invitado</strong>.</p>
    <div class="reg-grid-2">
      ${personFields()}
      ${field("fRol", "Rol interno", select("fRol", creables.map((r) => `<option value="${r.id}">${esc(r.nombre)}${r.propuesta ? ` \xB7 ${propuestaTxt(r)}` : ""}</option>`).join("")), esc(help), true)}
    </div>
    <div class="us-roleinfo" id="fRolInfo" aria-live="polite">${roleInfo(creables[0].id)}</div>`;
    const ov = modal({ title: "Invitar usuario", body, ok: "Enviar invitaci\xF3n" }, (ov2, close) => {
      const { errs, data } = validatePerson(ov2);
      const rol = ov2.querySelector("#fRol").value;
      if (errs.length) {
        ov2.querySelector(`#${errs[0]}`).focus();
        return;
      }
      const u = invitarUsuario(orgId, { ...data, rol }, { creadoPor: meName, rol: role.label || "" });
      close(() => afterCreate(u, `Le enviamos la invitaci\xF3n a ${u.correo}.`));
    }, opener);
    clearOnInput(ov);
    ov.querySelector("#fRol").addEventListener("change", (e) => {
      ov.querySelector("#fRolInfo").innerHTML = roleInfo(e.target.value);
    });
  }
  function geo() {
    const g = {
      "Amazonas": ["Leticia", "Puerto Nari\xF1o"],
      "Antioquia": ["Medell\xEDn", "Envigado", "Rionegro"],
      "Choc\xF3": ["Quibd\xF3", "Istmina"],
      "Huila": ["Neiva", "Acevedo", "Pitalito"],
      "Valle del Cauca": ["Cali", "Palmira", "Buga"]
    };
    allOrganismos().forEach((o) => {
      const u = o.ubicacion;
      if (!u || !u.depto) return;
      g[u.depto] = g[u.depto] || [];
      if (u.ciudad && !g[u.depto].includes(u.ciudad)) g[u.depto].push(u.ciudad);
    });
    Object.keys(g).forEach((d) => g[d].sort((a, b) => a.localeCompare(b, "es")));
    return g;
  }
  function openTerritorial(opener) {
    const G = geo();
    const deptos = Object.keys(G).sort((a, b) => a.localeCompare(b, "es"));
    const body = `
    <p class="us-lead">Podr\xE1 consultar la informaci\xF3n de su territorio y registrar deportistas autodeclarados. Le enviamos un correo para activar su cuenta.</p>
    <div class="reg-grid-2">
      ${personFields()}
      <fieldset class="us-fieldset reg-grid-2--full naowee-textfield" data-field="fAmb">
        <legend class="naowee-textfield__label naowee-textfield__label--required">\xC1mbito</legend>
        <div class="reg-choice-group">
          <label class="reg-choice"><input type="radio" name="fAmb" value="dep" id="fAmb"><span class="reg-choice__dot" aria-hidden="true"></span><span class="reg-choice__body"><span class="reg-choice__title">Departamental</span><span class="reg-choice__desc">Consulta todo un departamento</span></span></label>
          <label class="reg-choice"><input type="radio" name="fAmb" value="mun"><span class="reg-choice__dot" aria-hidden="true"></span><span class="reg-choice__body"><span class="reg-choice__title">Municipal</span><span class="reg-choice__desc">Consulta solo un municipio</span></span></label>
        </div>
        <div class="naowee-helper naowee-helper--negative" id="fAmbErr" hidden><span class="naowee-helper__text"><span class="naowee-helper__badge">${I.x}</span><span data-errtxt></span></span></div>
      </fieldset>
      ${field("fDep", "Departamento", select("fDep", deptos.map((d) => `<option>${esc(d)}</option>`).join(""), "Selecciona un departamento"))}
      <div id="fMunWrap" hidden>${field("fMun", "Municipio", select("fMun", "", "Primero elige el departamento"))}</div>
    </div>
    <div class="us-dup" id="fDup" hidden aria-live="polite"></div>`;
    const ov = modal({ title: "Crear usuario territorial", body, ok: "Crear y enviar invitaci\xF3n" }, (ov2, close) => {
      const { errs, data } = validatePerson(ov2);
      const amb2 = (ov2.querySelector("input[name=fAmb]:checked") || {}).value;
      const dep = ov2.querySelector("#fDep").value, mun = ov2.querySelector("#fMun").value;
      setErr(ov2, "fAmb", amb2 ? null : "Elige si es departamental o municipal.");
      if (!amb2) errs.push("fAmb");
      setErr(ov2, "fDep", dep ? null : "Selecciona el departamento.");
      if (!dep) errs.push("fDep");
      if (amb2 === "mun") {
        setErr(ov2, "fMun", mun ? null : "Selecciona el municipio.");
        if (!mun) errs.push("fMun");
      }
      if (errs.length) {
        ov2.querySelector(`#${errs[0]}`).focus();
        return;
      }
      const ancla = amb2 === "mun" ? { depto: dep, municipio: mun } : { depto: dep };
      const u = invitarUsuario("MIN", { ...data, rol: "TERRITORIAL", ancla }, { creadoPor: meName, rol: "Ministerio" });
      close(() => afterCreate(u, `Creamos el usuario de ${nombreTerritorio(ancla)} y le enviamos la invitaci\xF3n a ${u.correo}.`));
    }, opener);
    clearOnInput(ov);
    const amb = () => (ov.querySelector("input[name=fAmb]:checked") || {}).value;
    const checkDup = () => {
      const box = ov.querySelector("#fDup");
      const dep = ov.querySelector("#fDep").value, mun = ov.querySelector("#fMun").value;
      const a = amb();
      if (!a || !dep || a === "mun" && !mun) {
        box.hidden = true;
        return;
      }
      const ya = internos().filter((u) => u.estado === "Activo" && u.ancla && u.ancla.depto === dep && (a === "mun" ? u.ancla.municipio === mun : !u.ancla.municipio));
      box.hidden = !ya.length;
      box.innerHTML = ya.length ? msg("caution", "alert", `<strong>Este territorio ya tiene a ${esc(ya.map((u) => u.nombre).join(" y "))}</strong> como encargado activo de ${esc(nombreTerritorio(a === "mun" ? { depto: dep, municipio: mun } : { depto: dep }))}. Revisa que no sea la misma persona antes de crear otro.`) : "";
    };
    const fillMun = () => {
      const dep = ov.querySelector("#fDep").value;
      const m = ov.querySelector("#fMun");
      m.innerHTML = `<option value="">${dep ? "Selecciona un municipio" : "Primero elige el departamento"}</option>` + (G[dep] || []).map((x) => `<option>${esc(x)}</option>`).join("");
      m.disabled = !dep;
    };
    fillMun();
    ov.querySelectorAll("input[name=fAmb]").forEach((r) => r.addEventListener("change", () => {
      ov.querySelectorAll(".reg-choice").forEach((c) => c.classList.toggle("is-selected", c.querySelector("input").checked));
      setErr(ov, "fAmb", null);
      const mun = r.value === "mun";
      ov.querySelector("#fMunWrap").hidden = !mun;
      if (!mun) setErr(ov, "fMun", null);
      checkDup();
    }));
    ov.querySelector("#fDep").addEventListener("change", () => {
      fillMun();
      checkDup();
    });
    ov.querySelector("#fMun").addEventListener("change", checkDup);
  }
  function afterCreate(u, text2) {
    S.tab = "users";
    S.q = "";
    S.estado = "Todos";
    S.newId = u.id;
    renderPanel();
    const row = document.querySelector(`[data-row="${u.id}"]`);
    if (row) {
      row.scrollIntoView({ block: "nearest", behavior: "smooth" });
      const b = row.querySelector("button");
      if (b) b.focus({ preventScroll: true });
    }
    toast(text2, "success");
  }
  function openDeactivate(u, opener) {
    const r = ROL[u.rol] || { nombre: u.rol };
    const invito = internos().filter((x) => x.creadoPor === u.nombre && x.estado !== "Desactivado");
    const pasa = [
      u.estado === "Invitado" ? "El enlace de la invitaci\xF3n deja de funcionar." : "Deja de entrar al SUID desde ahora.",
      "No se borra: lo que registr\xF3 se conserva con su nombre.",
      "Puedes reactivarlo cuando quieras.",
      invito.length === 1 ? `${invito[0].nombre}, a quien invit\xF3, conserva su cuenta.` : invito.length ? `Los ${invito.length} usuarios que invit\xF3 conservan su cuenta.` : "Si invit\xF3 a otros usuarios, conservan su cuenta."
    ];
    const que = isMin ? u.ancla ? `${u.ancla.municipio ? "Encargado municipal" : "Encargado departamental"} \xB7 ${nombreTerritorio(u.ancla)}` : r.nombre : r.nombre;
    const body = `<dl class="us-who">
      <dt>${isMin ? "Territorio" : "Rol"}</dt><dd>${esc(que)}</dd>
      <dt>Documento</dt><dd>${esc(u.doc)}</dd>
      <dt>Correo</dt><dd>${esc(u.correo)}</dd>
    </dl>
    <p class="us-subtitle">Qu\xE9 pasa al desactivarlo</p>
    <ul class="us-list">${pasa.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
    modal({ title: `Desactivar a ${u.nombre}`, body, ok: "Desactivar usuario", okClass: "bj-btn-danger", size: "sm" }, (ov, close) => {
      prevSet(u.id, u.estado);
      cambiarEstadoUsuario(u.id, "Desactivado", { responsable: meName });
      close(() => {
        S.newId = null;
        renderPanel(`[data-act="reactivate"][data-id="${u.id}"]`);
        toast(`${u.nombre} qued\xF3 desactivado.`, "caution");
      });
    }, opener);
  }
  function reactivate(u) {
    const prev = prevGet()[u.id] === "Invitado" ? "Invitado" : "Activo";
    cambiarEstadoUsuario(u.id, prev, { responsable: meName });
    prevSet(u.id, null);
    S.newId = null;
    renderPanel(`[data-act="deactivate"][data-id="${u.id}"]`);
    toast(prev === "Invitado" ? `${u.nombre} vuelve a Invitado. Le reenviamos la invitaci\xF3n.` : `${u.nombre} est\xE1 activo de nuevo.`, "success");
  }
  function cerrarMenus() {
    root.querySelectorAll(".us-menu.is-open").forEach((m) => {
      m.classList.remove("is-open");
      m.querySelector("[data-menu]").setAttribute("aria-expanded", "false");
    });
  }
  function onClick(e) {
    const mb = e.target.closest("[data-menu]");
    if (mb) {
      const m = mb.closest(".us-menu");
      const abrir = !m.classList.contains("is-open");
      cerrarMenus();
      if (abrir) {
        m.classList.add("is-open");
        mb.setAttribute("aria-expanded", "true");
        const r = mb.getBoundingClientRect();
        const l = m.querySelector(".us-menu__list");
        l.style.top = `${r.bottom + 6}px`;
        l.style.left = `${Math.max(8, r.right - l.offsetWidth)}px`;
      }
      return;
    }
    if (e.target.closest(".us-menu__item")) cerrarMenus();
    const t = e.target.closest(".naowee-tab");
    if (t && root.contains(t)) {
      selectTab(t.dataset.tab, false);
      return;
    }
    if (e.target.closest("#usClear")) {
      S.q = "";
      renderPanel("#usSearch");
      return;
    }
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const u = internos().find((x) => x.id === a.dataset.id);
    if (a.dataset.act === "invite") {
      if (isMin) openTerritorial(a);
      else openInvite(a);
      return;
    }
    if (!u) return;
    if (a.dataset.act === "deactivate") openDeactivate(u, a);
    else if (a.dataset.act === "reactivate") reactivate(u);
    else if (a.dataset.act === "resend") toast(`Reenviamos la invitaci\xF3n a ${u.correo}.`, "info");
  }
  function selectTab(tab, focus) {
    S.tab = tab;
    S.newId = null;
    renderPanel(focus ? `#tab-${tab}` : null);
  }
  var esc, toast, sv, I, MESES, fmt, ini, badge, ESTADO, msg, docKey, ALCANCE, canHtml, MARCA_NOMBRE, propuestaTxt, roleCode, role, ORG_ROLES, orgId, isMin, org, meName, catalogo, ROL, viewerRol, creables, orgCorto, PREV_KEY, prevGet, prevSet, S, root, headAct, field, text, select, TIPOS, fmtDoc, clearOnInput;
  var init_usuarios = __esm({
    "shared/usuarios.js"() {
      init_sidebar();
      init_organismos_data();
      init_permissions();
      esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
      toast = (m, t) => {
        if (window.naoweeToast) window.naoweeToast(m, t);
      };
      sv = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.6}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      I = {
        user: sv('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', 1.8),
        userPlus: sv('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>', 1.8),
        usersLg: sv('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', 1.4),
        search: sv('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', 1.8),
        mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>', 1.8),
        ban: sv('<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>', 1.8),
        refresh: sv('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>', 1.8),
        lock: sv('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', 1.9),
        check: sv('<polyline points="20 6 9 17 4 12"/>', 2.4),
        x: sv('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 2),
        info: sv('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>', 2.2),
        alert: sv('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', 2),
        shield: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><polyline points="9 12 11 14 15 10"/>')
      };
      MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
      fmt = (iso) => {
        if (!iso) return "";
        const [y, m, d] = String(iso).slice(0, 10).split("-");
        return `${Number(d)} ${MESES[Number(m) - 1]} ${y}`;
      };
      ini = (n) => String(n || "").split(/\s+/).filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0, 2).map((w) => w[0]).join("") || "?";
      badge = (variant, txt, extra) => `<span class="naowee-badge naowee-badge--${variant} naowee-badge--quiet naowee-badge--small${extra ? " " + extra : ""}">${esc(txt)}</span>`;
      ESTADO = { "Invitado": "caution", "Activo": "positive", "Desactivado": "neutral" };
      msg = (variant, icon, html) => `<div class="naowee-message naowee-message--${variant}"><span class="naowee-message__icon">${I[icon]}</span><div class="naowee-message__body"><p class="naowee-message__text">${html}</p></div></div>`;
      docKey = (d) => String(d || "").replace(/\D/g, "");
      ALCANCE = {
        ADMIN: { si: ["Aprobar al nivel de abajo y hacer cargues", "Crear y desactivar usuarios internos", "Editar los datos del organismo"], no: ["Haber m\xE1s de una por organismo", "Crearse desde esta pantalla: la habilita el nivel superior"] },
        REVISOR: { si: ["Aprobar, devolver o rechazar registros del nivel de abajo", "Decidir en nombre del organismo"], no: ["Crear ni desactivar usuarios", "Hacer cargues masivos", "Editar los datos del organismo"] },
        REVISOR_DOC: { si: ["Aprobar o rechazar (con nota) el documento de parentesco de los menores", "Ver su propio perfil"], no: ["Aprobar afiliaciones de otros deportistas", "Crear ni desactivar usuarios", "Hacer cargues masivos", "Editar los datos del organismo"] },
        GESTOR_COC: { si: ["Invitar y asignar metod\xF3logos", "Ver el Ciclo Ol\xEDmpico y sus deportistas"], no: ["Aprobar federaciones", "Crear otros gestores", "Editar los datos del comit\xE9"] },
        METODOLOGO: { si: ["Registrar opiniones sobre deportistas del Ciclo Ol\xEDmpico", "Ver las fichas de esos deportistas"], no: ["Invitar usuarios", "Aprobar registros", "Ver deportistas fuera del Ciclo Ol\xEDmpico"] },
        ADMIN_MIN: { si: ["Crear comit\xE9s y aprobar su parte de las federaciones", "Sancionar y ver todo el sistema", "Crear usuarios territoriales"], no: ["Crear otros administradores del Ministerio"] },
        TERRITORIAL: { si: ["Consultar organismos y deportistas de su territorio", "Registrar deportistas autodeclarados con club propuesto"], no: ["Aprobar registros ni afiliaciones", "Ver fuera de su departamento o municipio"] }
      };
      canHtml = (id) => {
        const a = ALCANCE[id];
        if (!a) return "";
        return `<div class="us-can">
    <div class="us-can__col"><p class="us-can__title">Puede</p><ul class="us-can__yes">${a.si.map((t) => `<li>${I.check}<span>${esc(t)}</span></li>`).join("")}</ul></div>
    <div class="us-can__col"><p class="us-can__title">No puede</p><ul class="us-can__no">${a.no.map((t) => `<li>${I.x}<span>${esc(t)}</span></li>`).join("")}</ul></div>
  </div>`;
      };
      MARCA_NOMBRE = { olimpica: "Funcionalidades ol\xEDmpicas" };
      propuestaTxt = (r) => r && r.propuesta ? "Rol transversal propuesto (P-16)" : "";
      roleCode = getRoleFromQuery();
      role = ROLES[roleCode] || {};
      ORG_ROLES = ["COMITE", "FEDERACION", "LIGA", "CLUB"];
      orgId = roleCode === "MINDEPORTE" ? "MIN" : ORG_ROLES.includes(roleCode) ? scopeFor(roleCode) : null;
      isMin = orgId === "MIN";
      org = isMin ? { nombre: "Ministerio del Deporte" } : getOrganismo(orgId);
      meName = role.userName || "";
      catalogo = orgId ? rolesDelOrganismo(orgId) : [];
      ROL = Object.fromEntries([...CATALOGO_ROLES, ...ROLES_MINISTERIO].map((r) => [r.id, r]));
      viewerRol = isMin ? "ADMIN_MIN" : "ADMIN";
      creables = catalogo.filter((r) => r.creaRol === viewerRol).sort((x, y) => (x.propuesta ? 1 : 0) - (y.propuesta ? 1 : 0));
      orgCorto = () => {
        if (!org) return "tu organismo";
        return { comite: "el comit\xE9", federacion: "la federaci\xF3n", liga: "la liga", club: "el club" }[org.tipo] || "tu organismo";
      };
      PREV_KEY = "naowee-organismos-usuarios-prev";
      prevGet = () => {
        try {
          return JSON.parse(localStorage.getItem(PREV_KEY) || "{}") || {};
        } catch (_) {
          return {};
        }
      };
      prevSet = (id, v) => {
        try {
          const m = prevGet();
          if (v) m[id] = v;
          else delete m[id];
          localStorage.setItem(PREV_KEY, JSON.stringify(m));
        } catch (_) {
        }
      };
      S = { tab: "users", q: "", estado: "Todos", newId: null };
      root = document.getElementById("usRoot");
      headAct = document.getElementById("usHeadAct");
      field = (id, label, input, help, full) => `
  <div class="naowee-textfield${full ? " reg-grid-2--full" : ""}" data-field="${id}">
    <label class="naowee-textfield__label naowee-textfield__label--required" for="${id}">${label}</label>
    ${input}
    ${help ? `<p class="us-field-help" id="${id}Help">${help}</p>` : ""}
    <div class="naowee-helper naowee-helper--negative" id="${id}Err" hidden><span class="naowee-helper__text"><span class="naowee-helper__badge">${I.x}</span><span data-errtxt></span></span></div>
  </div>`;
      text = (id, type, ph, extra) => `<div class="naowee-textfield__input-wrap"><input class="naowee-textfield__input" id="${id}" type="${type}" placeholder="${ph}" aria-describedby="${id}Err" ${extra || ""}></div>`;
      select = (id, opts, ph) => `<select class="bj-select" id="${id}" aria-describedby="${id}Err">${ph ? `<option value="">${ph}</option>` : ""}${opts}</select>`;
      TIPOS = [["CC", "C\xE9dula de ciudadan\xEDa"], ["CE", "C\xE9dula de extranjer\xEDa"], ["PPT", "Permiso por protecci\xF3n temporal"], ["PA", "Pasaporte"]];
      fmtDoc = (n) => /^\d+$/.test(n) ? Number(n).toLocaleString("es-CO").replace(/,/g, ".") : n.toUpperCase();
      clearOnInput = (ov) => ov.querySelectorAll("input, select").forEach((el) => {
        el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
          const w = el.closest("[data-field]");
          if (w && w.classList.contains("naowee-textfield--error")) setErr(ov, w.dataset.field, null);
        });
      });
      document.addEventListener("click", (e) => {
        if (!e.target.closest(".us-menu")) cerrarMenus();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") cerrarMenus();
      });
      window.addEventListener("scroll", cerrarMenus, true);
      root.addEventListener("click", onClick);
      headAct.addEventListener("click", onClick);
      root.addEventListener("input", (e) => {
        if (e.target.id === "usSearch") {
          S.q = e.target.value;
          S.newId = null;
          renderPanel("#usSearch");
        }
      });
      root.addEventListener("change", (e) => {
        if (e.target.id === "usEstado") {
          S.estado = e.target.value;
          S.newId = null;
          renderPanel("#usEstado");
        }
      });
      root.addEventListener("keydown", (e) => {
        const t = e.target.closest(".naowee-tab");
        if (!t || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        const ids = ["users", "roles"];
        let i = ids.indexOf(t.dataset.tab);
        i = e.key === "Home" ? 0 : e.key === "End" ? ids.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length;
        selectTab(ids[i], true);
      });
      render();
    }
  });

  // shared/devnotes.js
  var devnotes_exports = {};
  __export(devnotes_exports, {
    mountDevnotes: () => mountDevnotes
  });
  function mountDevnotes(registry, root2 = document) {
    root2.querySelectorAll("[data-devnote]").forEach((el) => {
      if (el.dataset.mounted) return;
      const n = registry[el.dataset.devnote];
      if (!n) return;
      if (el.closest(".page-head")) el.dataset.nobadge = "1";
      const list = (items) => `<ul>${(items || []).map((i) => `<li>${i}</li>`).join("")}</ul>`;
      const body = n.sections ? n.sections.map((s) => `<div class="wz-devnote__sec"><div class="wz-devnote__sec-title">${s.title}</div>${list(s.items)}</div>`).join("") : list(n.items);
      el.innerHTML = `${el.dataset.nobadge ? "" : '<span class="naowee-badge">Solo demo</span>'}Notas para devs
      <span class="wz-devnote__pop" role="tooltip"><span class="wz-devnote__head">${n.title} <em>\xB7 nota para devs, no es parte del producto</em></span>${body}</span>`;
      el.dataset.mounted = "1";
      if (el.closest(".page-head")) {
        el.classList.add("wz-devnote--fab");
        document.body.appendChild(el);
      }
    });
  }
  var init_devnotes = __esm({
    "shared/devnotes.js"() {
    }
  });

  // shared/entries/usuarios.js
  init_sidebar();
  init_organismos_data();
  seedDemoData();
  var roleCode2 = getRoleFromQuery();
  var role2 = ROLES[roleCode2];
  mountSidebar({ rootEl: document.getElementById("sidebarRoot"), roleCode: roleCode2, activeId: "usuarios" });
  mountHeader({ headerEl: document.getElementById("topHeader"), role: role2 });
  mountBackdrop();
  mountDemoSwitcher({ roleCode: roleCode2 });
  Promise.resolve().then(() => init_usuarios());
  Promise.resolve().then(() => (init_devnotes(), devnotes_exports)).then(({ mountDevnotes: mountDevnotes2 }) => mountDevnotes2({ usuarios: { title: "Usuarios \xB7 c\xF3mo funciona por dentro", sections: [
    { title: "Modelo", items: [
      "Cada organismo tiene <strong>una sola cuenta principal</strong> (Administrador del organismo, A-9). La habilita el nivel superior al activar el organismo y no se crea desde esta pantalla.",
      "La cuenta principal crea a los <strong>usuarios internos</strong> seg\xFAn el cat\xE1logo: roles <strong>transversales</strong> (sirven para cualquier organismo) y roles <strong>por marca</strong> (hoy solo el COC, con funcionalidades ol\xEDmpicas: Gestor de comit\xE9 ol\xEDmpico y Metod\xF3logo). Datos en <code>CATALOGO_ROLES</code> y <code>MARCAS</code> de shared/organismos-data.js.",
      "Cada rol declara qui\xE9n lo crea (<code>creaRol</code>): eso arma el \xE1rbol de creaci\xF3n. Administrador \u2192 Gestor \u2192 Metod\xF3logo. El di\xE1logo de invitar solo ofrece los roles que puede crear quien mira.",
      "Un usuario interno nunca ve m\xE1s que el administrador que lo cre\xF3. La cuenta principal puede desactivar a cualquier usuario interno, tambi\xE9n a los que invit\xF3 otro.",
      "No hay borrado: Invitado \u2192 Activo \u2192 Desactivado, y se puede reactivar. Cada cambio queda en la auditor\xEDa del organismo."
    ] },
    { title: "Ministerio", items: [
      "El Ministerio tiene <strong>varios administradores</strong> (A-7). Los crea Naowee: en la pantalla salen en solo lectura.",
      "Reuni\xF3n con Producto del 2026-10-09: en la Suite los administradores del Ministerio son <strong>por m\xF3dulo</strong> (por ejemplo, Direcci\xF3n de Fomento \u2192 Eventos; Infraestructura \u2192 Escenarios), bajo un administrador general de la Suite que ve todo. Los de esta pantalla son los del m\xF3dulo de Organismos. La matriz de roles del Ministerio por m\xF3dulo est\xE1 pendiente de levantar con Producto.",
      "El Ministerio crea a los <strong>usuarios territoriales</strong> (A-2), anclados a un departamento o a un municipio (<code>ancla: { depto }</code> o <code>{ depto, municipio }</code>). Consultan su territorio y registran deportistas autodeclarados; no aprueban.",
      "Si el territorio ya tiene un encargado activo, el di\xE1logo lo avisa pero no bloquea."
    ] },
    { title: "Revisor de documentos (v1.10.0)", items: [
      "Rol transversal que <strong>solo existe en clubes</strong> (<code>soloTipo: 'club'</code> en el cat\xE1logo) y solo lo crea el Administrador del organismo. Revisa el documento de parentesco de los menores (aprobar o rechazar con nota) y ve su propio perfil; nada m\xE1s (PROD-96, DEP-1029/DEP-1030).",
      "La columna <strong>Acciones</strong> es un men\xFA de tres puntos por fila: <strong>Ver perfil</strong>, <strong>Reenviar</strong> (si est\xE1 invitado) y <strong>Desactivar</strong> o <strong>Reactivar</strong>. Ver perfil abre la ficha de la persona en solo lectura, con las pesta\xF1as <strong>Datos</strong> e <strong>Historial</strong>.",
      "El historial lista los movimientos de esa persona con el rol (documentos que aprob\xF3 o rechaz\xF3, con su nota) y su alta (invitaci\xF3n y activaci\xF3n). Solo lo ve el administrador del club que la invit\xF3; el revisor, en su propio perfil, solo ve sus datos.",
      "Pendiente en el back: el rol en el cat\xE1logo, la invitaci\xF3n por correo y un registro de movimientos por usuario y rol. Solo demo: Ana Luc\xEDa Mora (activa) y Juli\xE1n P\xE9rez Mora (invitado) son personas de ejemplo (<code>DEP-030</code> y <code>DEP-031</code>)."
    ] },
    { title: "Pendientes", items: [
      "P-16: roles internos por federaci\xF3n o comit\xE9 (qu\xE9 roles m\xE1s necesita cada organismo).",
      "El <strong>Revisor de registros</strong> es un rol transversal propuesto, pendiente de ratificar en P-16. Es quien decide cuando el administrador tambi\xE9n administra el organismo en revisi\xF3n (P-24, opci\xF3n b, decidida). En la demo ya se puede invitar, marcado como propuesto.",
      "Qu\xE9 pasa con los usuarios que invit\xF3 alguien que luego se desactiva: hoy siguen activos y los gestiona la cuenta principal. Falta confirmarlo con Negocio."
    ] }
  ] } }));
})();
