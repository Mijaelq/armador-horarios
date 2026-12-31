export type Session = { day: number; start: number; end: number; mode: string };
export type Module = { id: string; name: string; start: string; end: string };
export type ScheduleSegment = { moduleId: string; start: string; end: string; sessions: Session[] };
export type Group = { id: string; subjectId: string; code: string; name: string; label: string; semester: string; shift: string; moduleId: string; start: string; end: string; datesFromModule: boolean; sessions: Session[]; verifiable: boolean; raw: string; segments?: ScheduleSegment[]; interpretation?: string };
export type Career = { id: string; name: string; groups: Group[] };
export type Period = { id: string; name: string; status: 'pending' | 'reference' | 'projected' | 'official'; modules: Module[]; careers: Career[] };
export const days = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
export const time = (minutes: number) => `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`;
export const date = (iso: string) => iso.split('-').reverse().join('/');

export const scheduleSegments = (group: Group): ScheduleSegment[] => group.segments ?? [group];
