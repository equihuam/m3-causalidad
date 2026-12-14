/** Receptor de ensayo M3 2027. Sólo acepta identidades ficticias. */
const CONFIG = {
  carpeta: '13C7gWJSrVpBoofqOSPtOMkkeHpeY3ljR',
  hoja: '1rPkbCYj6IXGmfKNrbeegHnRHr3I0ZG9gUBLA_yC3Waw',
  pestana: 'Entregas',
  maxBytes: 100000,
  actividad: 'diagnostico-hibrido-piloto',
  version: 'm3-entrega-v02'
};

function escapar_(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function pagina_(titulo, cuerpo) {
  return HtmlService.createHtmlOutput('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+escapar_(titulo)+'</title><body style="font:18px system-ui;max-width:800px;margin:3rem auto;padding:1rem"><h1>'+escapar_(titulo)+'</h1>'+cuerpo+'</body></html>').setTitle(titulo);
}
function doGet() {
  return pagina_('Recepción de pruebas M3', '<p>Este receptor sólo admite PRUEBA A y PRUEBA B, número 0. No uses datos reales.</p><p>Desde Quarto: genera el paquete y pulsa Entregar. Si el envío directo falla, carga aquí el JSON descargado.</p><form method="post" action="'+escapar_(ScriptApp.getService().getUrl())+'" target="_top"><label>Archivo JSON <input type="file" accept=".json,application/json" id="archivo"></label><p><label>Contenido <textarea name="payload" id="payload" rows="12" style="width:100%" required></textarea></label></p><button>Entregar prueba y recibir acuse</button></form><script>document.getElementById("archivo").onchange=async e=>{document.getElementById("payload").value=await e.target.files[0].text()};</script>');
}
function sha_(texto) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto, Utilities.Charset.UTF_8)
    .map(x => ((x+256)%256).toString(16).padStart(2,'0')).join('');
}
function validar_(paquete) {
  if (!paquete || typeof paquete.evidencia_json !== 'string' || !/^[a-f0-9]{64}$/.test(paquete.sha256 || '')) throw Error('Formato de paquete inválido.');
  if (sha_(paquete.evidencia_json) !== paquete.sha256) throw Error('La huella del paquete no coincide.');
  const e = JSON.parse(paquete.evidencia_json);
  if (e.version !== CONFIG.version || e.actividad !== CONFIG.actividad) throw Error('Versión o actividad incorrecta.');
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(e.intento || '')) throw Error('Intento inválido.');
  if (!e.participante || e.participante.numero_lista !== '0' || !['PRUEBA A','PRUEBA B'].includes(e.participante.nombre)) throw Error('Sólo se admiten participantes ficticios PRUEBA A/B con número 0.');
  if (e.dataset !== 'macetas-sinteticas-12-v01') throw Error('Datos de ensayo incorrectos.');
  if (typeof e.codigo !== 'string' || !e.codigo.trim() || e.codigo.length > 50000) throw Error('Falta el código completo o es demasiado extenso.');
  if (typeof e.resultado_R !== 'string' || !/^n=12;sin=9\.0;con=11\.0;ajuste=[01]\.0;diferencia=[23]\.0$/.test(e.resultado_R)) throw Error('Resultado ajeno a los dos ensayos permitidos.');
  if (!Array.isArray(e.respuestas) || e.respuestas.length !== 3 ||
      e.respuestas.map(r=>r.id).join(',') !== 'unidad,prediccion,interpretacion' ||
      e.respuestas.some(r=>typeof r.respuesta !== 'string' || !r.respuesta.trim() || r.respuesta.length>4000)) throw Error('Completa las tres respuestas del piloto.');
  return e;
}
function textoCelda_(v) { return /^[=+@\-]/.test(String(v)) ? "'"+v : String(v); }

function recibir_(texto) {
  if (typeof texto !== 'string' || Utilities.newBlob(texto).getBytes().length > CONFIG.maxBytes) throw Error('Entrega vacía o demasiado extensa.');
  const paquete = JSON.parse(texto);
  const e = validar_(paquete);
  const bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(20000);
  try {
    const carpeta = DriveApp.getFolderById(CONFIG.carpeta);
    const hoja = SpreadsheetApp.openById(CONFIG.hoja).getSheetByName(CONFIG.pestana);
    if (!hoja || hoja.getRange('B5').getValue() !== 'Intento') throw Error('Registro sin configurar.');
    const nombre = e.intento+'.json';
    const existentes = carpeta.getFilesByName(nombre);
    let archivo, documento;
    if (existentes.hasNext()) {
      archivo = existentes.next();
      if (existentes.hasNext()) throw Error('Hay archivos duplicados para el intento; requiere revisión docente.');
      documento = JSON.parse(archivo.getBlob().getDataAsString('UTF-8'));
      if (documento.paquete.sha256 !== paquete.sha256) throw Error('Conflicto: el intento ya existe con otro contenido. Genera un intento nuevo.');
    } else {
      const acuse = {estado:'recibido',intento:e.intento,sha256:paquete.sha256,
        recibido_utc:new Date().toISOString(),folio:'M3-'+Utilities.getUuid(),
        identidad:'declarada; pendiente de cotejo Vevox'};
      documento = {acuse,paquete};
      archivo = carpeta.createFile(nombre,JSON.stringify(documento,null,2),'application/json');
    }
    // Si Drive se guardó pero Sheets falló, un reintento recupera este mismo acuse.
    const filas = Math.max(hoja.getLastRow()-5,0);
    const registros = filas ? hoja.getRange(6,2,filas,12).getValues() : [];
    const previa = registros.find(r=>r[0]===e.intento);
    if (previa && previa[4] !== paquete.sha256) throw Error('Conflicto en el índice de entregas.');
    if (!previa) {
      const fila = [e.intento,e.participante.nombre,e.participante.numero_lista,e.actividad,paquete.sha256,
        documento.acuse.recibido_utc,documento.acuse.folio,archivo.getUrl(),'recibido','pendiente','',e.resultado_R];
      hoja.getRange(Math.max(hoja.getLastRow()+1,6),2,1,12).setValues([fila.map(textoCelda_)]);
      SpreadsheetApp.flush();
    }
    return documento.acuse;
  } finally { bloqueo.releaseLock(); }
}
function doPost(evento) {
  try {
    const acuse = recibir_(evento && evento.parameter && evento.parameter.payload);
    return pagina_('Entrega recibida', '<p>El archivo quedó guardado en Drive e indexado en Sheets. Conserva este acuse.</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere" id="acuse">'+escapar_(JSON.stringify(acuse,null,2))+'</pre><p>Ahora vuelve a Quarto y pega en Vevox el recibo correspondiente al mismo intento.</p>');
  } catch (error) {
    console.error(error);
    return pagina_('Entrega no confirmada','<p role="alert">'+escapar_(error.message || 'Error de recepción')+'</p><p>Conserva tu JSON y vuelve a intentar. No tomes esta página como acuse.</p>');
  }
}

/** Ejecutar sólo como responsable desde el editor, nunca expuesto por HTTP. */
function consolidarDocente() {
  const carpeta = DriveApp.getFolderById(CONFIG.carpeta);
  const hoja = SpreadsheetApp.openById(CONFIG.hoja).getSheetByName(CONFIG.pestana);
  const filas = hoja.getLastRow()>5 ? hoja.getRange(6,2,hoja.getLastRow()-5,12).getValues() : [];
  const entregas = filas.filter(r=>r[8]==='recibido').map(r=>{
    const archivos = carpeta.getFilesByName(r[0]+'.json');
    if (!archivos.hasNext()) throw Error('Falta archivo de '+r[0]);
    const original = JSON.parse(archivos.next().getBlob().getDataAsString('UTF-8'));
    validar_(original.paquete);
    if (original.paquete.sha256!==r[4]) throw Error('Huella discordante en '+r[0]);
    return {acuse:original.acuse,evidencia:JSON.parse(original.paquete.evidencia_json),
      sha256:original.paquete.sha256,cotejo_vevox:{estado:r[9],nombre:r[10]}};
  });
  const salida={version:'m3-consolidado-v01',generado_utc:new Date().toISOString(),entregas};
  const archivo=carpeta.createFile('consolidado-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',JSON.stringify(salida,null,2),'application/json');
  console.log(archivo.getUrl());
  return archivo.getUrl();
}
