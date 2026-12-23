import type { Group } from '../../domain/types';
import { date, days, time } from '../../domain/types';
import { validGroup } from '../../domain/conflicts';

export function CatalogBrowser({groups,selected,onAdd}:{groups:Group[];selected:Group[];onAdd:(g:Group)=>void}) {
  if(!groups.length)return <div className="empty-list">No hay materias que coincidan con los filtros.</div>;
  return <div className="group-list">{groups.map(g=>{const active=selected.some(x=>x.id===g.id);const replacement=selected.some(x=>x.subjectId===g.subjectId);return <article key={g.id} className={`group-card ${active?'chosen':''}`}><div className="group-meta"><span>{g.code}</span><span>{g.semester ? `${g.semester}° semestre` : ''}</span></div><h3>{g.name}</h3><div className="group-meta"><span>{g.label} · {g.shift}</span><span>{date(g.start)} – {date(g.end)}</span></div>{g.datesFromModule&&<small className="subtle">Vigencia del módulo (fecha específica no publicada)</small>}<div className="class-times">{validGroup(g)? Object.entries(g.sessions.reduce<Record<string,string[]>>((acc,s)=>{const key=`${time(s.start)}–${time(s.end)} · ${s.mode}`;(acc[key]??=[]).push(days[s.day].slice(0,2));return acc;},{})).map(([t,d])=><div key={t}><strong>{d.join(', ')}</strong> <span>{t}</span></div>):<p>Horario no verificable: {g.raw||'sin datos'}</p>}</div><button className={active?'selected-btn':'add-btn'} disabled={active||!validGroup(g)} onClick={()=>onAdd(g)}>{active?'✓ Seleccionada':!validGroup(g)?'No verificable':replacement?'Cambiar por esta opción':'+ Añadir materia'}</button></article>;})}</div>;
}

