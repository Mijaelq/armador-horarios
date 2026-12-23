import type { Period } from '../domain/types';
import { projectFirstPeriod } from '../domain/project-period';
export async function loadCatalog(): Promise<Period[]> {
  const response=await fetch(`${import.meta.env.BASE_URL}data/catalog.json`);
  if(!response.ok) throw new Error('No se pudo cargar la oferta académica.');
  const data:unknown=await response.json();
  if(!Array.isArray(data)||!data.length||!data.every(p=>typeof p.id==='string'&&typeof p.name==='string'&&Array.isArray(p.modules)&&Array.isArray(p.careers)&&p.careers.every((c: {groups?:unknown})=>Array.isArray(c.groups)))) throw new Error('El catálogo no tiene una estructura válida.');
  const periods = data as Period[];
  const historical = periods.find(period => period.id === '2026-II' && period.modules.length);
  return periods.map(period => period.id === '2027-I' && period.status === 'pending' && historical ? projectFirstPeriod(historical) : period);
}
