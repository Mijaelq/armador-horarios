import { type Group, days, time, date, type Module, scheduleSegments } from '../../domain/types';
import { occursOnDay } from '../../domain/conflicts';

const colors = ['#185d4d', '#475e94', '#96531b', '#855594', '#a44262', '#43723e'];

export function Schedule({ groups, module }: { groups: Group[]; module: Module }) {
  const entries = groups.flatMap((g, i) => scheduleSegments(g).flatMap(segment => {
    const from = segment.start > module.start ? segment.start : module.start;
    const to = segment.end < module.end ? segment.end : module.end;
    return segment.sessions.filter(s => from <= to && occursOnDay(from, to, s.day))
      .map(s => ({ ...s, g, from: segment.start, to: segment.end, color: colors[i % colors.length] }));
  }));
  return <div className="schedule-wrap">
    {!entries.length && <p className="schedule-note">Añade materias para completar la agenda de este módulo.</p>}
    <div className="week-grid">
      {days.map((day, index) => {
        const sessions = entries.filter(s => s.day === index).sort((a,b) => a.start - b.start);
        return <section className="day-column" key={day}>
          <h4>{day}</h4>
          <div className="day-events">
            {sessions.length ? sessions.map((s,i) => <article key={`${s.g.id}-${i}`} className="event" style={{borderLeftColor:s.color}}>
              <strong>{time(s.start)}–{time(s.end)}</strong><span>{s.g.name}</span>
              <small>{s.mode} · {s.g.code} · {s.g.label}</small>
              <small>{date(s.from)} – {date(s.to)}</small>
              {s.g.interpretation && <small>Horario sujeto a confirmación</small>}
            </article>) : <span className="free">Libre</span>}
          </div>
        </section>;
      })}
    </div>
    <p className="schedule-note">Agenda semanal del {date(module.start)} al {date(module.end)}. Cada materia indica sus fechas de vigencia.</p>
  </div>;
}
