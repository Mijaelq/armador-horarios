import type { Group } from '../domain/types';
import { findConflict } from '../domain/conflicts';

export function addOrReplace(group: Group, selected: Group[]) {
  const remaining=selected.filter(g=>g.subjectId!==group.subjectId);
  const error=findConflict(group,remaining);
  return error ? {error,ids:selected.map(g=>g.id)} : {error:null,ids:[...remaining.map(g=>g.id),group.id]};
}

export function restore(ids: string[], groups: Group[]) {
  let accepted: Group[]=[];
  for(const id of ids) {
    const group=groups.find(g=>g.id===id);
    if(group&&!accepted.some(g=>g.subjectId===group.subjectId)&&!findConflict(group,accepted)) accepted=[...accepted,group];
  }
  return accepted.map(g=>g.id);
}
