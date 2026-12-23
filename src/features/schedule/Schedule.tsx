import { type Group, days, time, date, type Module } from '../../domain/types';

const colors=['#0b7770','#4664bb','#a35215','#9155a6','#a44262','#43723e'];
export function Schedule({groups,module}:{groups:Group[];module:Module}) {
  const entries=groups.flatMap((g,i)=>g.sessions.map(s=>({...s,g,color:colors[i%colors.length]})));
  if(!entries.length) return <div className="empty-schedule"><span className="calendar-symbol">▦</span><strong>Tu horario empieza aquí</strong><p>Agrega materias de este módulo para verlas en el calendario.</p></div>;
  return <div className="schedule-wrap"><div className="week-grid">{days.map((day,index)=><div className="day-column" key={day}><h4>{day}</h4>{entries.filter(s=>s.day===index).sort((a,b)=>a.start-b.start).map((s,i)=><article key={`${s.g.id}-${i}`} className="event" style={{borderLeftColor:s.color}}><strong>{time(s.start)}–{time(s.end)}</strong><span>{s.g.name}</span><small>{s.mode} · {s.g.code} · {s.g.label}</small><small>{date(s.g.start)} – {date(s.g.end)}</small></article>)}{!entries.some(s=>s.day===index)&&<span className="free">Libre</span>}</div>)}</div><p className="schedule-note">{module.name} · {date(module.start)} al {date(module.end)}. La agenda reúne las sesiones del módulo; las fechas de cada clase se indican en su tarjeta.</p></div>;
}

