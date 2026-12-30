import { days, time, type Group } from '../../domain/types';
import { validGroup } from '../../domain/conflicts';

export function GroupTimes({ group, className = 'class-times' }: { group: Group; className?: string }) {
  if (!validGroup(group)) return <div className={className}><p>Horario no verificable: {group.raw || 'sin datos'}</p></div>;
  const sessions = group.sessions.reduce<Record<string, string[]>>((acc, session) => {
    const key = `${time(session.start)}–${time(session.end)} · ${session.mode}`;
    (acc[key] ??= []).push(days[session.day].slice(0, 2));
    return acc;
  }, {});
  return <div className={className}>{Object.entries(sessions).map(([hours, dayNames]) =>
    <div key={hours}><strong>{dayNames.join(', ')}</strong> <span>{hours}</span></div>
  )}</div>;
}
