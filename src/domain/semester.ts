import { type Group, type Module, scheduleSegments } from './types';

export type MonthProgramming = {
  id: string;
  label: string;
  start: string;
  end: string;
  modules: { module: Module; groups: Group[] }[];
};

const monthLabel = new Intl.DateTimeFormat('es-BO', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const iso = (date: Date) => date.toISOString().slice(0, 10);
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && iso(new Date(`${value}T00:00:00Z`)) === value;
const validRange = (start: string, end: string) => validDate(start) && validDate(end) && start <= end;
const overlaps = (a: string, b: string, start: string, end: string) => a <= end && b >= start;

export function groupInModule(group: Group, module: Module): boolean {
  return scheduleSegments(group).some(s => (!group.segments && s.moduleId === module.id) || (validRange(s.start,s.end) && overlaps(s.start,s.end,module.start,module.end)));
}

// Calendar months come from the dates in the catalog, never a fixed 2027 calendar.
export function programmingByMonth(modules: Module[], groups: Group[]): MonthProgramming[] {
  const valid = modules.filter(m => validRange(m.start, m.end)).sort((a, b) => a.start.localeCompare(b.start));
  if (!valid.length) return [];
  const from = valid[0].start;
  const to = valid.reduce((last, m) => m.end > last ? m.end : last, from);
  const cursor = new Date(`${from.slice(0, 7)}-01T00:00:00Z`);
  const result: MonthProgramming[] = [];
  while (iso(cursor) <= to) {
    const start = iso(cursor);
    const next = new Date(cursor);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const end = iso(new Date(next.getTime() - 86400000));
    result.push({
      id: start.slice(0, 7), label: monthLabel.format(cursor), start, end,
      modules: valid.filter(m => overlaps(m.start, m.end, start, end) || groups.some(g => scheduleSegments(g).some(s => s.moduleId === m.id && validRange(s.start,s.end) && overlaps(s.start,s.end,start,end)))).map(module => ({
        module,
        groups: groups.filter(g => scheduleSegments(g).some(s => s.moduleId === module.id && validRange(s.start,s.end) && overlaps(s.start,s.end,start,end)))
          .sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name, 'es') || a.label.localeCompare(b.label, 'es')),
      })),
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return result;
}
