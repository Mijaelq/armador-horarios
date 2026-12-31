import type { Period } from './types';

// A preliminary calendar, not the institution's official 2027 offer.
// 26 weeks preserves weekdays and the length of each academic module.
function shiftDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return value;
  date.setUTCDate(date.getUTCDate() + 182);
  return date.toISOString().slice(0, 10);
}

export function projectFirstPeriod(period: Period): Period {
  return {
    ...period,
    id: '2027-I',
    name: 'I · 2027',
    status: 'projected',
    modules: period.modules.map((module, index) => ({
      ...module,
      name: `Módulo ${index + 1}`,
      start: shiftDate(module.start),
      end: shiftDate(module.end),
    })),
    careers: period.careers.map(career => ({
      ...career,
      groups: career.groups.map(group => ({
        ...group,
        id: `2027-I:${group.id}`,
        start: shiftDate(group.start),
        end: shiftDate(group.end),
        ...(group.segments ? { segments: group.segments.map(s => ({ ...s, start: shiftDate(s.start), end: shiftDate(s.end) })) } : {}),
      })),
    })),
  };
}
