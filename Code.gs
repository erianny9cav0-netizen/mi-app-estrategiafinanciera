// ═══════════════════════════════════════════════════════
// GAS COMPLETO v22 — ESTRATEGIA FINANCIERA ERIANNY
// v22: alquiler 586€ y lectura de la pestaña "Altersvorsorge" (o "Sparplan ETF")
// Sheet Estrategia: 1KZMGgNZ7rOW_3ZjaRP3p3BrTbR-I-tZb0SoPj0rwwWM
// Sheet Gastos:     1-FT01OlP0THXdU7Yj3iZ1d3fVi2zXu0zOV8fNAq8lg4
// ═══════════════════════════════════════════════════════

const ID_ESTRATEGIA = '1KZMGgNZ7rOW_3ZjaRP3p3BrTbR-I-tZb0SoPj0rwwWM';
const ID_GASTOS     = '1-FT01OlP0THXdU7Yj3iZ1d3fVi2zXu0zOV8fNAq8lg4';

// ═══ CONTROL DE ACCESO ═══
// La clave vive en Configuración del proyecto > Propiedades de la secuencia de
// comandos, con el nombre APP_KEY. No la escriba en este archivo.

function doGet(e) {
  if (!claveValida_(e)) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: 'No autorizado' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return responder_(e);
}

function claveValida_(e) {
  const esperada = PropertiesService.getScriptProperties().getProperty('APP_KEY');
  const recibida = e && e.parameter && e.parameter.key;
  if (!esperada || !recibida) return false; // Sin clave configurada se deniega todo
  const hash = t => Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8).join(',');
  return hash(recibida) === hash(esperada);
}

// Ejecútela una sola vez desde el editor. Si ya existe una clave, no la cambia.
function crearClave() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('APP_KEY')) {
    props.setProperty('APP_KEY', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  }
}

function responder_(e) {
  const action = e.parameter.action || 'gastos';
  let result;
  try {
    switch(action) {
      case 'gastos':               result = getGastos(); break;
      case 'estrategia':           result = getEstrategia(); break;
      case 'getSeguimiento':       result = getSeguimientoMensual(); break;
      case 'getFondoAbundancia':   result = getFondoAbundancia(); break;
      case 'getFondodeAbundancia': result = getFondoAbundancia(); break;
      case 'getGastosMes':         result = getGastosMes(e.parameter.mes); break;
      case 'getResumen':           result = getResumenCompleto(); break;
      case 'getDeudaRamon':        result = getDeudaRamon(); break;
      case 'getSparplanReal':      result = getSparplanReal(); break;
      case 'getFondoFamiliar':     result = getFondoFamiliar(); break;
      case 'getGastoEsencial':     result = getGastoEsencialMensual(); break;
      case 'getDashboard':         result = getDashboard(); break;
      default: result = { error: 'Acción no reconocida: ' + action };
    }
  } catch(err) {
    result = { error: err.toString() };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── GASTOS MES ACTUAL ────────────────────────────────────
function getGastos() {
  const ss = SpreadsheetApp.openById(ID_GASTOS);
  const now = new Date();
  const year = now.getFullYear();
  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                 'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const mesActual = meses[now.getMonth()];
  // Busca "Septiembre 2026" primero para evitar leer año pasado
  let sheet = ss.getSheetByName(mesActual + ' ' + year);
  if (!sheet) sheet = ss.getSheetByName(mesActual);
  if (!sheet) sheet = ss.getSheets()[ss.getSheets().length - 1];

  const lastRow = sheet.getLastRow();
  const data = sheet.getRange(1, 1, lastRow, 9).getValues();
  let totalVariables = 0, totalFijos = 0, montoLibre = 0, ingreso = 0;
  const variables = [], fijos = [];

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const colA = row[0] !== null && row[0] !== undefined ? row[0].toString().trim() : '';
    const colB = toNum(row[1]);
    const colC = (row[2] || '').toString().trim();
    if (colA === 'Total' && colB > 0) totalVariables = colB;
    if (row[0] instanceof Date && colB > 0 && colC) {
      variables.push({ fecha: row[0].toLocaleDateString('de-DE'), monto: colB, item: colC });
    }
    const colE = row[4] !== null && row[4] !== undefined ? row[4].toString().trim() : '';
    const colF = toNum(row[5]);
    const excluidos = ['item','gastos fijos','total','monto libre',
                       'monto de cierre ( konto und bar)','lista desplegable',''];
    if (colE === 'Total' && colF > 0 && totalFijos === 0) {
      totalFijos = colF;
    } else if (colE === 'Monto libre') {
      montoLibre = colF;
    } else if (colE && !excluidos.includes(colE.toLowerCase()) && colF > 0) {
      if (!fijos.find(f => f.item === colE)) fijos.push({ item: colE, monto: colF });
    }
    const colH = row[7] !== null && row[7] !== undefined ? row[7].toString().trim() : '';
    const colI = toNum(row[8]);
    if (colH === 'Total' && colI > 0) ingreso = colI;
  }
  if (montoLibre === 0 && (totalFijos > 0 || totalVariables > 0)) {
    montoLibre = ingreso - totalFijos - totalVariables;
  }
  return { mes: mesActual, ingreso, totalFijos, totalVariables, montoLibre, variables, fijos };
}

// ── ESTRATEGIA: SPARPLAN / ALTERSVORSORGE ────────────────
// (Wohnung eliminado en v21: se lleva en el registro de gastos)
function getEstrategia() {
  const ss = SpreadsheetApp.openById(ID_ESTRATEGIA);

  // Pestaña Altersvorsorge (antes "Sparplan ETF") — col L=mes, col M=saldo
  let sparplanMes = '', sparplanSaldo = 0;
  const wsSP = getHojaAltersvorsorge(ss);
  if (wsSP) {
    const lastRow = wsSP.getLastRow();
    if (lastRow >= 1) {
      const data = wsSP.getRange(1, 12, lastRow, 2).getValues();
      let totalEncontrado = 0;
      for (let i = 0; i < data.length; i++) {
        const mes   = (data[i][0] || '').toString().trim();
        const saldo = toNum(data[i][1]);
        if (!mes || mes.toLowerCase() === 'mes') continue;
        if (mes.toLowerCase() === 'total' && saldo > 0) {
          totalEncontrado = saldo; continue;
        }
        if (saldo > 0) { sparplanMes = mes; sparplanSaldo = saldo; }
      }
      if (totalEncontrado > 0) sparplanSaldo = totalEncontrado;
    }
  }

  return { sparplanMes, sparplanSaldo };
}

// ── HISTORIAL SEGUIMIENTO MENSUAL ────────────────────────
function getSeguimientoMensual() {
  const ss = SpreadsheetApp.openById(ID_ESTRATEGIA);
  const ws = ss.getSheetByName('Seguimiento Mensual');
  if (!ws) return { error: 'Pestaña Seguimiento Mensual no encontrada' };
  const lastRow = ws.getLastRow();
  if (lastRow < 7) return [];
  const data = ws.getRange(7, 1, lastRow - 6, 13).getValues();
  const historial = [];
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const mes = row[0];
    const ingReal = row[2];
    if (!mes || ingReal === '' || ingReal === 0) continue;
    historial.push({
      mes: mes.toString(), fase: row[1] ? row[1].toString() : '',
      ingReal: toNum(ingReal), ingPlan: toNum(row[3]),
      deltaIng: toNum(row[4]), fjReal: toNum(row[5]),
      varReal: toNum(row[6]), totGast: toNum(row[7]),
      planGast: toNum(row[8]), deltaGast: toNum(row[9]),
      ahorro: toNum(row[10]), tarReal: toPct(row[11]), tarObj: toPct(row[12])
    });
  }
  return historial;
}

// ── GASTO ESENCIAL MENSUAL (base dinámica para metas del Fondo) ──
// Antes de la mudanza (< Nov 2026): Sozialamt aún cubre el alquiler (se paga
// mes vencido — ago/sep/oct pendientes, tope 1 nov), así que el gasto
// esencial = Fijos + Variables (sin alquiler nuevo).
// Desde la mudanza (>= Nov 2026, fecha tope real): se suma el Warmmiete
// real (586€, tu parte), porque Sozialamt ya no cubre la vivienda.
// Esto hace que las metas 3m/6m del Fondo de Abundancia se recalculen
// solas cada mes, sin tocar código, cuando cambien Fijos/Variables reales.
const ALQUILER_POST_MUDANZA = 586;
const FECHA_MUDANZA = new Date(2026, 10, 1); // 1 Nov 2026 (mes 10 = Noviembre, 0-indexado) — tope real de mudanza

function getGastoEsencialMensual() {
  const g = getGastos();
  const fijos     = g.totalFijos || 0;
  const variables = g.totalVariables || 0;
  const hoy = new Date();
  const incluyeAlquiler = hoy >= FECHA_MUDANZA;
  const alquiler = incluyeAlquiler ? ALQUILER_POST_MUDANZA : 0;
  return {
    fijos, variables, alquiler,
    total: Math.round((fijos + variables + alquiler) * 100) / 100,
    incluyeAlquiler
  };
}

// ── FONDO DE ABUNDANCIA ──────────────────────────────────
// Col I=mes, Col J=transferido, Col K=acumulado desde fila 2
function getFondoAbundancia() {
  const ss = SpreadsheetApp.openById(ID_ESTRATEGIA);
  const ws = ss.getSheetByName('Fondo de Abundancia');
  if (!ws) return { error: 'Pestaña Fondo de Abundancia no encontrada' };
  const lastRow = ws.getLastRow();
  let saldoReal = 0;
  const historialFE = [];
  if (lastRow >= 2) {
    const data = ws.getRange(2, 9, lastRow - 1, 3).getValues();
    for (let i = 0; i < data.length; i++) {
      const mes    = (data[i][0] || '').toString().trim();
      const transf = toNum(data[i][1]);
      const acum   = toNum(data[i][2]);
      if (!mes || mes.toLowerCase() === 'total') continue;
      if (acum > 0) saldoReal = acum;
      historialFE.push({ mes, transferido: transf, acumulado: acum });
    }
  }
  // Metas dinámicas: 3x y 6x el gasto esencial mensual real (Fijos + Variables
  // + Alquiler si ya hubo mudanza). Reemplaza los valores fijos 1.482€/2.963€
  // que eran válidos solo mientras Sozialamt cubría la vivienda.
  const gastoBase = getGastoEsencialMensual();
  const meta3m = Math.round(gastoBase.total * 3 * 100) / 100;
  const meta6m = Math.round(gastoBase.total * 6 * 100) / 100;
  return {
    saldoReal, meta3m, meta6m,
    gastoEsencialMensual: gastoBase.total,
    incluyeAlquiler: gastoBase.incluyeAlquiler,
    pct3m: Math.min(saldoReal / meta3m, 1),
    pct6m: Math.min(saldoReal / meta6m, 1),
    restante3m: Math.max(meta3m - saldoReal, 0),
    mesesRestantes: Math.ceil(Math.max(meta3m - saldoReal, 0) / 150),
    historial: historialFE
  };
}

// ── FONDO FAMILIAR ───────────────────────────────────────
// Pestaña "Fondo Familiar" · Tabla desde fila 18: Col A=Mes, Col B=Aportación,
// Col C=Acumulado, Col D=Restante, Col E=%Meta, Col F=Estado
// Toma el MAYOR acumulado real (Estado puede decir
// "ahorrando" para meses aún proyectados; cuando reemplaces con el dato real
// mes a mes, esta función ya lo recoge automáticamente).
function getFondoFamiliar() {
  const ss = SpreadsheetApp.openById(ID_ESTRATEGIA);
  const ws = ss.getSheetByName('Fondo Familiar');
  if (!ws) return { error: 'Pestaña Fondo Familiar no encontrada' };
  const meta = 1000;
  let saldoReal = 0;
  const historial = [];
  const lastRow = ws.getLastRow();
  if (lastRow >= 18) {
    const data = ws.getRange(18, 1, lastRow - 17, 6).getValues();
    const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    for (let i = 0; i < data.length; i++) {
      const mes        = (data[i][0] || '').toString().trim();
      const aportacion = parseMoney(data[i][1]);
      const acumulado  = parseMoney(data[i][2]);
      const estado     = (data[i][5] || '').toString().trim();
      const esMes = meses.some(m => mes.toLowerCase().startsWith(m));
      if (!mes || !esMes) continue;
      historial.push({ mes, aportacion, acumulado, estado });
      // Solo cuentan los meses marcados "ahorrado" (los "ahorrando" son proyección)
      if (estado.toLowerCase().indexOf('ahorrado') !== -1 && acumulado > saldoReal) saldoReal = acumulado;
    }
  }
  return {
    saldoReal, meta,
    pct: Math.min(saldoReal / meta, 1),
    restante: Math.max(meta - saldoReal, 0),
    mesesRestantes: Math.ceil(Math.max(meta - saldoReal, 0) / 50),
    historial
  };
}

// ── DASHBOARD CONSOLIDADO ────────────────────────────────
// Junta en UNA sola ejecución todo lo que antes eran varias llamadas HTTP
// separadas leyendo el mismo Sheet Estrategia al mismo tiempo. Abrir el
// mismo Spreadsheet desde varias peticiones simultáneas es lo que causaba
// los "Failed to fetch" intermitentes en el navegador.
function getDashboard() {
  return {
    fondoAbundancia: getFondoAbundancia(),
    sparplanReal:    getSparplanReal(),
    fondoFamiliar:   getFondoFamiliar(),
    seguimiento:     getSeguimientoMensual()
  };
}

// ── GASTOS MES POR CATEGORÍA ─────────────────────────────
function getGastosMes(mesParam) {
  const ss = SpreadsheetApp.openById(ID_GASTOS);
  const mesNombre = mesParam || getMesActual();
  const ws = ss.getSheetByName(mesNombre);
  if (!ws) return { error: 'Pestaña ' + mesNombre + ' no encontrada' };
  const lastRow = ws.getLastRow();
  if (lastRow < 2) return { mes: mesNombre, categorias: [], totalGastos: 0, totalIngresos: 0 };
  const data = ws.getRange(2, 1, lastRow - 1, 4).getValues();
  const metas = { 'Comida': 200, 'Hogar/Aseo': 40, 'Farmacia': 20, 'Ocio': 40, 'Ropa': 40 };
  const totalesCat = {};
  let totalGastos = 0, totalIngresos = 0;
  for (let i = 0; i < data.length; i++) {
    const fecha = data[i][0];
    const monto = toNum(data[i][1]);
    const cat   = data[i][2] ? data[i][2].toString().trim() : 'Otros';
    const tipo  = data[i][3] ? data[i][3].toString().trim().toLowerCase() : 'gasto';
    if (!fecha || monto === 0) continue;
    if (tipo === 'ingreso') { totalIngresos += monto; }
    else { totalesCat[cat] = (totalesCat[cat] || 0) + monto; totalGastos += monto; }
  }
  const categorias = Object.keys(totalesCat).map(cat => {
    const real = totalesCat[cat];
    const meta = metas[cat] || 0;
    let semaforo = 'gris';
    if (meta > 0) {
      const pct = real / meta;
      semaforo = pct <= 0.85 ? 'verde' : pct <= 1.0 ? 'amarillo' : 'rojo';
    }
    return { categoria: cat, real, meta, semaforo };
  });
  return { mes: mesNombre, categorias, totalGastos, totalIngresos, saldoMes: totalIngresos - totalGastos };
}

// ── DEUDA RAMÓN ──────────────────────────────────────────
function getDeudaRamon() {
  const ID_RAMON = '17ARdKOaLYeVfaaHJvzXsZeej61N8XE7jctcLjImwk7w';
  const ss = SpreadsheetApp.openById(ID_RAMON);
  const ws = ss.getSheetByName('devolucion');
  if (!ws) return { error: 'Pestaña devolucion no encontrada' };
  const data = ws.getDataRange().getValues();
  let saldoUSD = 0;
  for (let i = 0; i < data.length; i++) {
    const colB = toNum(data[i][1]);
    if (colB > 0) saldoUSD = colB;
  }
  const deudaOriginalUSD = 8029.59;
  const pagos = [];
  let totalPagadoEUR = 0, totalPagadoUSD = 0;
  for (let i = 1; i < data.length; i++) {
    const fecha    = data[i][3];
    const montoEUR = toNum(data[i][4]);
    const montoUSD = toNum(data[i][5]);
    const obs      = data[i][6] ? data[i][6].toString() : '';
    if (!fecha || (montoEUR === 0 && montoUSD === 0)) continue;
    pagos.push({ fecha: fecha.toString(), montoEUR, montoUSD, canal: obs });
    totalPagadoEUR += montoEUR;
    totalPagadoUSD += montoUSD;
  }
  const pagadoPct = Math.min(totalPagadoUSD / deudaOriginalUSD, 1);
  return {
    deudaOriginalUSD, saldoRestanteUSD: saldoUSD,
    totalPagadoEUR: Math.round(totalPagadoEUR * 100) / 100,
    totalPagadoUSD: Math.round(totalPagadoUSD * 100) / 100,
    pagadoPct: Math.round(pagadoPct * 1000) / 10,
    mesesRestantes: Math.ceil(saldoUSD / (200 * 1.08)),
    historial: pagos
  };
}

// ── SPARPLAN REAL ─────────────────────────────────────────
function getSparplanReal() {
  const ss = SpreadsheetApp.openById(ID_ESTRATEGIA);
  const ws = getHojaAltersvorsorge(ss);
  if (!ws) return { error: 'Pestaña Altersvorsorge no encontrada' };
  const lastRow = ws.getLastRow();
  let mesReal = '', saldoReal = 0, totalAcum = 0;
  const data = ws.getRange(1, 12, lastRow, 2).getValues();
  for (let i = 0; i < data.length; i++) {
    const mes   = (data[i][0] || '').toString().trim();
    const saldo = toNum(data[i][1]);
    if (!mes || mes.toLowerCase() === 'mes') continue;
    if (mes.toLowerCase() === 'total' && saldo > 0) { totalAcum = saldo; continue; }
    if (saldo > 0) { mesReal = mes; saldoReal = saldo; }
  }
  if (totalAcum > 0) saldoReal = totalAcum;
  return { mesReal, saldoReal };
}

// ── RESUMEN COMPLETO ─────────────────────────────────────
function getResumenCompleto() {
  return {
    seguimiento:     getSeguimientoMensual(),
    fondoAbundancia: getFondoAbundancia(),
    gastosMes:       getGastos()
  };
}

// ── HELPERS ──────────────────────────────────────────────
// Acepta el nombre nuevo y el antiguo, para poder renombrar la pestaña sin romper la app.
function getHojaAltersvorsorge(ss) {
  return ss.getSheetByName('Altersvorsorge') || ss.getSheetByName('Sparplan ETF');
}
function parseMoney(val) {
  if (typeof val === 'number') return Math.round(val * 100) / 100;
  let s = (val || '').toString().replace(/[^0-9.,-]/g, '');
  if (!s) return 0;
  const c = s.lastIndexOf(','), d = s.lastIndexOf('.');
  if (c > -1 && d > -1) s = c > d ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c > -1) s = /,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Math.round((parseFloat(s) || 0) * 100) / 100;
}
function toNum(val) {
  if (val === '' || val === null || val === undefined) return 0;
  return typeof val === 'number' ? Math.round(val * 100) / 100 : parseFloat(val) || 0;
}
function toPct(val) {
  if (val === '' || val === null || val === undefined) return null;
  const n = typeof val === 'number' ? val : parseFloat(val);
  return isNaN(n) ? null : Math.round(n * (n < 1 ? 100 : 1) * 10) / 10;
}
function getMesActual() {
  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                 'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return meses[new Date().getMonth()];
}