import { days, time, date, type Group, scheduleSegments } from '../../domain/types';
import { validGroup } from '../../domain/conflicts';

export function GroupTimes({ group, className = 'class-times', moduleId }: { group: Group; className?: string; moduleId?: string }) {
  if (!validGroup(group)) return <div className={className}><p>Horario no verificable: {group.raw || 'sin datos'}</p></div>;
  const segments = scheduleSegments(group).filter(s => !group.segments || !moduleId || s.moduleId === moduleId);
  return <div className={className}>
    {segments.map(segment => {
      const sessions = segment.sessions.reduce<Record<string, string[]>>((acc, session) => {
        const key = `${time(session.start)}–${time(session.end)} · ${session.mode}`;
        (acc[key] ??= []).push(days[session.day].slice(0, 2));
        return acc;
      }, {});
      return <div className={group.segments ? 'schedule-segment' : undefined} key={`${segment.moduleId}-${segment.start}`}>
        {group.segments && <p className="segment-title"><strong>Módulo {segment.moduleId.replace(/^m/,'')}</strong> · {date(segment.start)} – {date(segment.end)}</p>}
        {Object.entries(sessions).map(([hours, dayNames]) =>
          <div key={hours}><strong>{dayNames.join(', ')}</strong> <span>{hours}</span></div>
        )}
      </div>;
    })}
    {group.interpretation && <details className="interpretation"><summary>Horario interpretado del Excel · por confirmar</summary><p>{group.interpretation}</p></details>}
  </div>;
}
