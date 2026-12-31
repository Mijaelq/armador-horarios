import { type Group, type Session, days, time } from './types';

const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value;
const validSession = (s: Session) => Number.isInteger(s.day)&&s.day>=0&&s.day<=6 && Number.isInteger(s.start)&&Number.isInteger(s.end)&&s.start>=0&&s.end<=1440&&s.start<s.end;
export const validGroup = (g: Group) => g.verifiable && validDate(g.start) && validDate(g.end) && g.start<=g.end && g.sessions.length>0 && g.sessions.every(validSession);

export function occursOnDay(start: string,end: string,day: number) {
  const first=new Date(start+'T00:00:00Z');
  const delta=(day-(first.getUTCDay()+6)%7+7)%7;
  first.setUTCDate(first.getUTCDate()+delta);
  return first.toISOString().slice(0,10)<=end;
}

export function findConflict(candidate: Group, selected: Group[]): string | null {
  if(!validGroup(candidate)) return 'El horario o las fechas de esta opción no se pueden verificar.';
  for(const other of selected) {
    if(other.id===candidate.id) continue;
    const from=candidate.start>other.start?candidate.start:other.start;
    const to=candidate.end<other.end?candidate.end:other.end;
    if(from>to) continue;
    for(const a of candidate.sessions) for(const b of other.sessions) {
      if(a.day===b.day&&a.start<b.end&&b.start<a.end&&occursOnDay(from,to,a.day)) return `Cruce con ${other.name}: ${days[a.day]}, ${time(Math.max(a.start,b.start))}–${time(Math.min(a.end,b.end))}.`;
    }
  }
  return null;
}
