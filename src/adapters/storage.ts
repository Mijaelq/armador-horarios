type Saved = {periodId:string;careerId:string;ids:string[]};
const key='schedule-planner:v1';
export function load(): Saved | null {
  try { const x=JSON.parse(localStorage.getItem(key)??'null'); return x&&typeof x.periodId==='string'&&typeof x.careerId==='string'&&Array.isArray(x.ids)&&x.ids.every((id:unknown)=>typeof id==='string')?x:null; } catch{return null;}
}
export function save(value: Saved) { try{localStorage.setItem(key,JSON.stringify(value));}catch{/* browser storage unavailable */} }
export function clear() {try{localStorage.removeItem(key);}catch{/* browser storage unavailable */}}
