import { type Group, type Session, days, time, scheduleSegments } from './types';

const validDate = (value: string) => /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value;
const validSession = (s: Session) => Number.isInteger(s.day)&&s.day>=0&&s.day<=6 && Number.isInteger(s.start)&&Number.isInteger(s.end)&&s.start>=0&&s.end<=1440&&s.start<s.end;
const validRange = (start:string,end:string) => validDate(start)&&validDate(end)&&start<=end;

export const validGroup = (g: Group) => {
  if (!g.verifiable || !validRange(g.start,g.end)) return false;
  const segments=scheduleSegments(g);
  return segments.length>0 && segments.every((s,i) =>
    validRange(s.start,s.end) && s.start>=g.start && s.end<=g.end &&
    (i===0 || segments[i-1].end<s.start) &&
    s.sessions.length>0 && s.sessions.every(validSession));
};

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
    for(const phaseA of scheduleSegments(candidate)) for(const phaseB of scheduleSegments(other)) {
      const from=phaseA.start>phaseB.start?phaseA.start:phaseB.start;
      const to=phaseA.end<phaseB.end?phaseA.end:phaseB.end;
      if(from>to) continue;
      for(const a of phaseA.sessions) for(const b of phaseB.sessions) {
        if(a.day===b.day&&a.start<b.end&&b.start<a.end&&occursOnDay(from,to,a.day)) return `Cruce con ${other.name}: ${days[a.day]}, ${time(Math.max(a.start,b.start))}–${time(Math.min(a.end,b.end))}.`;
      }
    }
  }
  return null;
}
