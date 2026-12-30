import type { Group } from '../../domain/types';
import { date } from '../../domain/types';
import { GroupTimes } from './GroupTimes';
import { validGroup } from '../../domain/conflicts';

export function CatalogBrowser({groups,selected,onAdd}:{groups:Group[];selected:Group[];onAdd:(g:Group)=>void}) {
  if(!groups.length)return <div className="empty-list">No hay materias que coincidan con los filtros.</div>;
  return <div className="group-list">{groups.map(g=>{const active=selected.some(x=>x.id===g.id);const replacement=selected.some(x=>x.subjectId===g.subjectId);return <article key={g.id} className={`group-card ${active?'chosen':''}`}><div className="group-meta"><span>{g.code}</span><span>{g.semester ? `${g.semester}° semestre` : ''}</span></div><h3>{g.name}</h3><div className="group-meta"><span>{g.label} · {g.shift}</span><span>{date(g.start)} – {date(g.end)}</span></div>{g.datesFromModule&&<small className="subtle">Vigencia del módulo (fecha específica no publicada)</small>}<GroupTimes group={g}/><button className={active?'selected-btn':'add-btn'} disabled={active||!validGroup(g)} onClick={()=>onAdd(g)}>{active?'✓ Seleccionada':!validGroup(g)?'No verificable':replacement?'Cambiar por esta opción':'+ Añadir materia'}</button></article>;})}</div>;
}

