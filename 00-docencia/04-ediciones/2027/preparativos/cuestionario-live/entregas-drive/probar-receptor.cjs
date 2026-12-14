// Pruebas locales del mismo Code.gs con dobles de Drive/Sheets. No son prueba remota.
const fs=require('node:fs');const vm=require('node:vm');const crypto=require('node:crypto');const assert=require('node:assert/strict');
const path=require('node:path');
const archivos=new Map(); const filas=[];let falloIndice=false;
const archivo=(name,text)=>({getBlob:()=>({getDataAsString:()=>text}),getUrl:()=>`https://drive.google.com/file/d/PRUEBA-${name}`,text});
const sheet={getLastRow:()=>5+filas.length,getRange:(r,c,n,w)=>({getValue:()=>(r==='B5'||r===5&&c===2)?'Intento':'',getValues:()=>filas,setValues:([row])=>{if(falloIndice){falloIndice=false;throw Error('Fallo simulado del índice');}filas.push(row);}})};
const carpeta={getFilesByName:n=>{let done=false;return{hasNext:()=>!done&&archivos.has(n),next:()=>{done=true;return archivos.get(n)}}},createFile:(n,t)=>{assert(!archivos.has(n));const a=archivo(n,t);archivos.set(n,a);return a}};
const ctx={console:{log:console.log,error(){}},Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(_,t)=>[...crypto.createHash('sha256').update(t).digest()],newBlob:t=>({getBytes:()=>Buffer.from(t)}),getUuid:()=>crypto.randomUUID()},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},DriveApp:{getFolderById:()=>carpeta},SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush(){}},HtmlService:{createHtmlOutput:t=>({html:t,setTitle(){return this}})}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'apps-script/Code.gs'),'utf8'),ctx);
function paquete(nombre='PRUEBA A',delta=0){const e={version:'m3-entrega-v02',actividad:'diagnostico-hibrido-piloto',intento:crypto.randomUUID(),fecha_cliente:new Date().toISOString(),dataset:'macetas-sinteticas-12-v01',participante:{nombre,numero_lista:'0',tipo_identidad:'declarada'},respuestas:['unidad','prediccion','interpretacion'].map(id=>({id,respuesta:'Respuesta ficticia '+id})),codigo:'# Código completo ficticio para probar transporte\najuste <- '+delta,resultado_R:`n=12;sin=9.0;con=11.0;ajuste=${delta}.0;diferencia=${2+delta}.0`};const evidencia_json=JSON.stringify(e);return{evidencia_json,sha256:crypto.createHash('sha256').update(evidencia_json).digest('hex')}}
const a=paquete(),b=paquete('PRUEBA B',1);
const acuseA=ctx.recibir_(JSON.stringify(a));assert.equal(acuseA.estado,'recibido');
assert.equal(ctx.recibir_(JSON.stringify(a)).folio,acuseA.folio);assert.equal(filas.length,1);
ctx.recibir_(JSON.stringify(b));assert.equal(filas.length,2);assert.equal(archivos.size,2);
assert.throws(()=>ctx.recibir_(JSON.stringify({...a,sha256:'0'.repeat(64)})),/huella/);
const editado=JSON.parse(a.evidencia_json);editado.codigo+='\n# cambio';const s=JSON.stringify(editado);assert.throws(()=>ctx.recibir_(JSON.stringify({evidencia_json:s,sha256:crypto.createHash('sha256').update(s).digest('hex')})),/Conflicto/);
assert.throws(()=>ctx.recibir_(JSON.stringify(paquete('Nombre real'))),/ficticios/);
assert.throws(()=>ctx.recibir_('x'.repeat(100001)),/extensa/);
const c=paquete();falloIndice=true;assert.throws(()=>ctx.recibir_(JSON.stringify(c)),/simulado/);assert.equal(archivos.size,3);const acuseC=ctx.recibir_(JSON.stringify(c));assert.equal(filas.length,3);assert.equal(archivos.size,3);assert.equal(acuseC.intento,JSON.parse(c.evidencia_json).intento);
const html=ctx.doPost({parameter:{payload:JSON.stringify(a)}}).html;assert.match(html,/Entrega recibida/);assert.match(html,new RegExp(acuseA.folio));
assert.match(ctx.doPost({parameter:{payload:'{mal'}}).html,/Entrega no confirmada/);
console.log('OK: recepción A/B, acuse, reintento idempotente, hash alterado, conflicto de intento, identidad real rechazada, límite de tamaño y recuperación Drive→Sheets.');


for (const nombre of fs.readdirSync(path.join(__dirname,'evidencias-locales/paquetes'))) {
 const p=JSON.parse(fs.readFileSync(path.join(__dirname,'evidencias-locales/paquetes',nombre),'utf8'));
 const e=ctx.validar_(p); const acuse=ctx.recibir_(JSON.stringify(p)); assert.equal(acuse.intento,e.intento); console.log('Paquete real del navegador validado localmente: '+e.participante.nombre);
}
