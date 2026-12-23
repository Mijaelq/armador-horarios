import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Input is the previously downloaded source, never the official 2027 offer.
const source = readFileSync(process.argv[2] ?? '../catalogo_fuente.html', 'utf8');
const encoded = JSON.parse(source.match(/const encoded=(\{.*?\});/s)[1]);
const names = {electromecanica:'Ingeniería Electromecánica',derecho:'Derecho',arquitectura:'Arquitectura',sistemas:'Ingeniería en Sistemas',telecomunicaciones:'Ingeniería en Telecomunicaciones',ambiental:'Ingeniería Ambiental',complementario_electromecanica:'Complementario Electromecánica',comercial:'Ingeniería Comercial',financiera:'Ingeniería Financiera',matematicas:'Matemáticas',administracion:'Administración de Empresas',tecadm:'Técnico Superior en Administración y Negocios',tecsoft:'Técnico Superior en Software'};
const iso = (s) => /^\d{2}\/\d{2}\/\d{4}$/.test(s ?? '') ? s.split('/').reverse().join('-') : null;
const normalize = s => String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toUpperCase();
const days = {LU:0,LUN:0,LUNES:0,MA:1,MAR:1,MARTES:1,MI:2,MIE:2,MIERCOLES:2,JU:3,JUE:3,JUEVES:3,VI:4,VIE:4,VIERNES:4,SA:5,SAB:5,SABADO:5,DO:6,DOM:6,DOMINGO:6};
const absent = s => ['', 'NA','N/A','-'].includes(normalize(s));
function parseSessions(dayText, timeText, mode) {
  if (absent(dayText) && absent(timeText)) return [];
  const d = normalize(dayText), t = String(timeText ?? '').trim();
  const range = d.match(/^([A-Z]+) A ([A-Z]+)$/);
  const parts = range && days[range[1]] !== undefined && days[range[2]] !== undefined && days[range[1]]<=days[range[2]] ? Array.from({length:days[range[2]]-days[range[1]]+1},(_,i)=>i+days[range[1]]) : d.split(/\s*[-/,]\s*/).map(x=>days[x]);
  const m = t.match(/^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/);
  if (!m || parts.some(x=>x===undefined)) return null;
  const start=Number(m[1])*60+Number(m[2]),end=Number(m[3])*60+Number(m[4]);
  if (+m[1]>23 || +m[3]>23 || +m[2]>59 || +m[4]>59 || start>=end) return null;
  return [...new Set(parts)].map(day=>({day,start,end,mode}));
}
const modules = [['JULIO','2026-07-27','2026-08-09'],['AGOSTO','2026-08-10','2026-09-06'],['SEPTIEMBRE','2026-09-07','2026-10-04'],['OCTUBRE','2026-10-05','2026-11-01'],['NOVIEMBRE','2026-11-02','2026-11-29'],['DICIEMBRE','2026-11-30','2026-12-23']].map(([name,start,end],i)=>({id:`m${i+1}`,name,start,end}));
const careers = Object.entries(encoded).map(([id,b64])=> {
  const html=Buffer.from(b64,'base64').toString('utf8');
  const found=html.match(/const ROWS=(\[.*?\]);\s*(?:const|let|function)/s);
  let rows=found?JSON.parse(found[1]):[];
  if (!found) {
    rows=[...html.matchAll(/<div class="cell ([^"]+)"><span class="tag">(.*?)<\/span><div class="mat">(.*?)<\/div><div class="code">(.*?)<\/div><div class="time"><b>Periodo de clases:<\/b> Inicio: ([\d/]+) . Fin: ([\d/]+)<br\s*\/?><b>Días y horas de clases:<\/b> (.*?) · (.*?)<\/div>/gs)].map(m=>({mes:m[1],turno:m[2],materia:m[3],codigo:m[4],inicio:m[5],fin:m[6],dias_pres:m[7],hora_pres:m[8],semestre:'4'}));
  }
  const options=new Map();
  for (const r of rows) {
    const module=modules.find(m=>m.name===normalize(r.mes)); if(!module) continue;
    const p=parseSessions(r.dias_pres,r.hora_pres,'Presencial'),v=parseSessions(r.dias_virt,r.hora_virt,'Virtual');
    const start=iso(r.inicio),end=iso(r.fin);
    const subjectId=`${id}:${r.codigo}`;
    const signature=JSON.stringify([subjectId,r.mes,r.semestre,r.turno,r.dias_pres,r.hora_pres,r.dias_virt,r.hora_virt,r.inicio,r.fin]);
    const key=createHash('sha256').update(signature).digest('hex').slice(0,16);
    options.set(key,{id:key,subjectId,code:r.codigo,name:r.materia,semester:String(r.semestre??''),shift:r.turno,moduleId:module.id,start:start??module.start,end:end??module.end,datesFromModule:!start||!end,sessions:[...(p??[]),...(v??[])],verifiable:p!==null&&v!==null&&((p?.length??0)+(v?.length??0)>0),raw:[`${r.dias_pres??''} ${r.hora_pres??''}`,`${r.dias_virt??''} ${r.hora_virt??''}`].filter(x=>!/^\s*(?:NA|N\/A)?\s*(?:NA|N\/A)?\s*$/.test(x)).join(' / ')});
  }
  const counts=new Map();
  const groups=[...options.values()].map(g=>{const k=`${g.subjectId}:${g.moduleId}`;const n=(counts.get(k)??0)+1;counts.set(k,n);return {...g,label:`Opción ${n}`};});
  return {id,name:names[id]??id,groups};
});
const catalog=[{id:'2027-I',name:'I · 2027',status:'pending',modules:[],careers:careers.map(({id,name})=>({id,name,groups:[]}))},{id:'2026-II',name:'II · 2026',status:'reference',modules,careers}];
writeFileSync(new URL('../public/data/catalog.json',import.meta.url),JSON.stringify(catalog,null,2));
console.log(careers.map(c=>`${c.name}: ${c.groups.length} opciones (${c.groups.filter(g=>g.verifiable).length} verificables)`).join('\n'));
