import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { degreeWorkshops } from './degree-workshops.mjs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const source = read('./data/official-2027-rows.json');
const catalog = read('../public/data/catalog.json');
const reference = catalog.find(p => p.id === '2026-II');
const months = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO'];
const starts = ['2027-01-25','2027-02-08','2027-03-08','2027-04-05','2027-05-03','2027-05-31'];
const ends = ['2027-02-07','2027-03-07','2027-04-04','2027-05-02','2027-05-30','2027-06-27'];
const modules = months.map((name,i)=>({id:`m${i+1}`,name:`Módulo ${i+1} · ${name[0]+name.slice(1).toLowerCase()}`,start:starts[i],end:ends[i]}));
const careerIds = {ELEC:'electromecanica',DER:'derecho',ARQ:'arquitectura',SIS:'sistemas',TELECOM:'telecomunicaciones',AMB:'ambiental','ELECTR - COMP':'complementario_electromecanica',ICO:'comercial',IFI:'financiera',MAT:'matematicas',ADM:'administracion'};
const norm = value => String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toUpperCase();
const codeKey = value => norm(value).replace(/[^A-Z0-9]/g,'');
const nameKey = value => norm(value).replace(/\b(BIMESTRAL|TRIMESTRAL)\b/g,'').replace(/[^A-Z0-9]/g,'');
const key = row => [row.career, row.semester, codeKey(row.code), nameKey(row.name), norm(row.shift)].join('|');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,20);
const iso = value => {
  const m = String(value).match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if(!m) return null;
  // The text export represents 4-digit years as D/M/YYYY and 2-digit years as M/D/YY.
  const [year,month,day] = m[3].length===4 ? [m[3],m[2],m[1]] : [`20${m[3]}`,m[1],m[2]];
  const date = `${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`;
  return Number.isFinite(Date.parse(date)) && new Date(date+'T00:00:00Z').toISOString().slice(0,10)===date ? date : null;
};
const days = {LU:0,LUN:0,LUNES:0,MA:1,MAR:1,MARTES:1,MI:2,MIE:2,MIERCOLES:2,JU:3,JUE:3,JUEVES:3,VI:4,VIE:4,VIERNES:4,SA:5,SAB:5,SABADO:5,DO:6,DOM:6,DOMINGO:6};
const absent = v => ['','N/A','NA','-'].includes(norm(v));
function parseSessions(dayText,timeText,mode) {
  if(absent(dayText)&&absent(timeText)) return [];
  const d=norm(dayText).replace(/\b(BIMESTRAL|TRIMESTRAL)\b/g,'').trim();
  const range=d.match(/^([A-Z]+)\s+A\s+([A-Z]+)$/);
  const tokens=range ? (days[range[1]]!==undefined&&days[range[2]]!==undefined&&days[range[1]]<=days[range[2]]?Array.from({length:days[range[2]]-days[range[1]]+1},(_,i)=>i+days[range[1]]):[]) : d.split(/[\s,\-/]+/).map(t=>days[t]);
  const times=[...String(timeText).matchAll(/(\d{1,2}):(\d{2})\s*(?:[-–]\s*|\s+)(\d{1,2}):(\d{2})/g)].map(m=>({start:+m[1]*60+ +m[2],end:+m[3]*60+ +m[4],valid:+m[1]<24&&+m[3]<24&&+m[2]<60&&+m[4]<60}));
  if(!tokens.length||tokens.some(t=>t===undefined)||!times.length||times.some(t=>!t.valid||t.start>=t.end)||(times.length!==1&&times.length!==tokens.length)) return null;
  return [...new Set(tokens)].map((day,i)=>({day,start:times[times.length===1?0:i].start,end:times[times.length===1?0:i].end,mode}));
}
const details=source.filter(r=>r.section>=1140);
const central=source.filter(r=>r.section<1140);
// Prefer full career sheets. Centralized first-semester rows are cross-checks; the six ARQ workshop repeats are covered by the March timetable.
const covered = r => details.some(d=>d.career===r.career&&d.semester===r.semester&&codeKey(d.code)===codeKey(r.code)&&norm(d.shift)===norm(r.shift)&&(d.month===r.month||(iso(d.start)<=iso(r.start)&&iso(d.end)>=iso(r.end))));
const additions=central.filter(r=>!covered(r));
const rows=[...details,...additions];
const issues=[];
const careers=reference.careers.map(({id,name})=>{
  const careerRows=rows.filter(r=>careerIds[r.career]===id);
  const workshops=degreeWorkshops(id,careerRows,modules,parseSessions,iso,digest);
  const groups=[];const signatures=new Map();
  for(const r of careerRows.filter(r=>!workshops.consumed.has(r.line))){
    const module=modules[months.indexOf(r.month)];
    if(!module) throw Error('Unknown module '+r.month);
    const s=iso(r.start),e=iso(r.end);
    const dateOk=Boolean(s&&e&&s<=e&&s.startsWith('2027-')&&e.startsWith('2027-'));
    const p=parseSessions(r.pd,r.pt,'Presencial'),v=parseSessions(r.vd,r.vt,'Virtual');
    const sessions=[...(p??[]),...(v??[])];
    const reasons=[];
    if(!dateOk) reasons.push(`Fechas del archivo: ${r.start} – ${r.end}; confirmar`);
    if(!r.code) reasons.push('Código no informado');
    if(p===null||v===null||!sessions.length) reasons.push('Horario sin frecuencia verificable');
    const start=dateOk?s:module.start,end=dateOk?e:module.end;
    const subjectId=`${id}:${nameKey(r.name)}`;
    const raw=[`${r.pd} ${r.pt}`,`${r.vd} ${r.vt}`, ...reasons].filter(x=>x.trim()).join(' / ');
    const signature=JSON.stringify([subjectId,codeKey(r.code),r.semester,norm(r.shift),norm(r.label),start,end,sessions, dateOk, r.code?'':'missing']);
    const previous=signatures.get(signature);
    if(previous){previous.sourceRows.push(r.line);continue;}
    const g={id:`2027-I:${digest(signature)}`,subjectId,code:r.code||'Sin código',name:r.name,semester:r.semester,shift:r.shift,moduleId:module.id,start,end,datesFromModule:!dateOk,sessions,verifiable:reasons.length===0,label:r.label||'Opción',raw,sourceRows:[r.line]};
    if(reasons.length)issues.push({career:name,code:g.code,month:r.month,lines:g.sourceRows,reason:reasons.join('; ')});
    signatures.set(signature,g);groups.push(g);
  }
  // Different rows for a multi-month class sometimes report incompatible hours/ranges.
  // Do not choose one arbitrarily or allow a false conflict-free plan.
  for(const g of groups){
    const variants=groups.filter(h=>h!==g&&h.subjectId===g.subjectId&&h.shift===g.shift&&h.semester===g.semester&&h.moduleId!==g.moduleId&&h.start<=g.end&&g.start<=h.end);
    if(variants.length){g.verifiable=false;g.raw+=' / Registros de varios módulos con fechas u horarios distintos; confirmar con la universidad.';issues.push({career:name,code:g.code,lines:g.sourceRows,reason:'Registros solapados de varios módulos; no se asume una variante.'});}
  }
  const counts=new Map();for(const g of groups){if(g.label==='Opción'){const k=`${g.subjectId}:${g.moduleId}`;const count=(counts.get(k)??0)+1;counts.set(k,count);g.label=`Opción ${count}`;}}
  return {id,name,groups:[...groups,...workshops.groups]};
});
const official={id:'2027-I',name:'I · 2027',status:'official',modules,careers};
writeFileSync(new URL('../public/data/catalog.json',import.meta.url),JSON.stringify([official,reference],null,2)+'\n');
const codeDiscrepancies=careers.flatMap(c=>{
  const codes=new Map();
  for(const g of c.groups){const k=codeKey(g.code); if(!codes.has(k))codes.set(k,new Set());codes.get(k).add(g.name);}
  return [...codes].filter(([k,names])=>new Set([...names].map(nameKey)).size>1).map(([code,names])=>({career:c.name,code,names:[...names]}));
});
const scheduleKey=g=>JSON.stringify([nameKey(g.name),norm(g.shift),[...g.sessions].sort((a,b)=>a.day-b.day||a.start-b.start||a.end-b.end||a.mode.localeCompare(b.mode))]);
const comparison=careers.map(c=>{const previous=reference.careers.find(r=>r.id===c.id).groups;const keys=new Set(previous.map(scheduleKey));return {career:c.name,previousOptions:previous.length,officialOptions:c.groups.length,sameNameShiftAndWeeklySessions:c.groups.filter(g=>!g.segments&&keys.has(scheduleKey(g))).length};});
const interpretations=careers.flatMap(c=>c.groups.filter(g=>g.interpretation).map(g=>({career:c.name,code:g.code,label:g.label,sourceRows:g.sourceRows,note:g.interpretation,segments:g.segments})));
const report={interpretations,codeDiscrepancies,comparison,sourceRows:source.length,centralRows:central.length,detailRows:details.length,centralAdded:additions.length,officialOptions:careers.reduce((n,c)=>n+c.groups.length,0),careers:careers.map(c=>({career:c.name,reference:reference.careers.find(r=>r.id===c.id).groups.length,official:c.groups.length,verifiable:c.groups.filter(g=>g.verifiable).length})),issues};
writeFileSync(new URL('../docs/official-import-report.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({officialOptions:report.officialOptions,verifiable:report.careers.reduce((n,c)=>n+c.verifiable,0),codeDiscrepancies:codeDiscrepancies.length},null,2));
