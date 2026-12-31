import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,nextResolve){ return nextResolve(specifier==='./types' ? './types.ts' : specifier,context); }});
const { programmingByMonth, groupInModule } = await import('../src/domain/semester.ts');
const {validGroup,findConflict}=await import('../src/domain/conflicts.ts');

const read = relative => JSON.parse(readFileSync(new URL(relative,import.meta.url),'utf8'));
const catalog = read('../public/data/catalog.json');
const official = catalog.find(p => p.id === '2027-I');
const report = read('../docs/official-import-report.json');
const source = read('../scripts/data/official-2027-rows.json');
const groups = official.careers.flatMap(c => c.groups);

test('official modules preserve the source calendar', () => {
  assert.equal(official.status,'official');
  assert.deepEqual(official.modules.map(m=>[m.start,m.end]),[
    ['2027-01-25','2027-02-07'], ['2027-02-08','2027-03-07'],
    ['2027-03-08','2027-04-04'], ['2027-04-05','2027-05-02'],
    ['2027-05-03','2027-05-30'], ['2027-05-31','2027-06-27']
  ]);
});

test('all detail rows reconcile, without fabricated options or duplicate ids', () => {
  assert.equal(groups.length,531);
  assert.equal(groups.filter(g=>g.verifiable).length,528);
  assert.equal(new Set(groups.map(g=>g.id)).size,groups.length);
  assert.equal(report.centralAdded,0);
  assert.equal(official.careers.filter(c=>c.groups.length===0).length,2);
  assert.deepEqual(groups.flatMap(g=>g.sourceRows).sort((a,b)=>a-b),
    source.filter(r=>r.section>=1140).map(r=>r.line).sort((a,b)=>a-b));
  for(const g of groups.filter(g=>g.verifiable)){
    assert.equal(g.datesFromModule,false);
    assert.ok(validGroup(g));
    assert.ok((g.segments ?? [g]).every(p=>p.sessions.every(s=>s.day>=0&&s.day<=6&&s.start>=0&&s.end<=1440&&s.start<s.end)));
  }
});

test('semester table spans January–June and retains every official group', () => {
  for (const c of official.careers) {
    const months=programmingByMonth(official.modules,c.groups);
    assert.deepEqual(months.map(m=>m.id),['2027-01','2027-02','2027-03','2027-04','2027-05','2027-06']);
    assert.equal(new Set(months.flatMap(m=>m.modules.flatMap(x=>x.groups.map(g=>g.id)))).size,c.groups.length);
  }
});

test('multi-month courses remain active beyond their origin module', () => {
  const long=groups.find(g=>g.verifiable&&g.start<'2027-04-05'&&g.end>'2027-05-31'&&g.moduleId==='m3');
  assert.ok(long);
  assert.ok(groupInModule(long,official.modules[5]));
  const june=programmingByMonth(official.modules,[long]).at(-1);
  assert.ok(june.modules.some(m=>m.groups.some(g=>g.id===long.id)));
});

test('identical subject names with different official codes cannot be selected twice', () => {
  const law=official.careers.find(c=>c.id==='derecho');
  const options=law.groups.filter(g=>g.name==='DERECHO LABORAL');
  assert.ok(new Set(options.map(g=>g.code)).size>1);
  assert.equal(new Set(options.map(g=>g.subjectId)).size,1);
});

test('the interpreted workshops account for all source rows and expose assumptions',()=>{
  const workshops=groups.filter(g=>g.segments);
  assert.equal(workshops.length,8);
  assert.equal(workshops.flatMap(g=>g.sourceRows).length,20);
  assert.ok(workshops.every(g=>g.interpretation&&validGroup(g)));
  assert.deepEqual(groups.filter(g=>!validGroup(g)).map(g=>g.code).sort(),['DER-704','PRA-800','PRA-800']);
  const law=official.careers.find(c=>c.id==='derecho');
  const degree1=law.groups.find(g=>g.code==='TFG-700'&&g.segments);
  assert.equal(degree1.end,'2027-06-26');
  assert.deepEqual(degree1.sourceRows,[1218,1235]);
  const degree2=law.groups.find(g=>g.code==='TFG-800'&&g.segments);
  assert.equal(degree2.segments[1].start,'2027-04-05');
});

test('systems workshop is one choice with distinct schedules in three modules',()=>{
  const career=official.careers.find(c=>c.id==='sistemas');
  const options=career.groups.filter(g=>g.code==='TFG-800');
  assert.equal(options.length,1);
  const group=options[0];
  assert.deepEqual(group.segments.map(s=>[s.moduleId,s.sessions[0].start,s.sessions[0].end]),[
    ['m3',840,1050],['m4',870,1080],['m5',870,1080]
  ]);
  assert.ok(official.modules.slice(2,5).every(m=>groupInModule(group,m)));
  assert.ok(!groupInModule(group,official.modules[5]));
  const months=programmingByMonth(official.modules,[group]);
  for(const id of ['m3','m4','m5'])assert.ok(months.some(m=>m.modules.some(x=>x.module.id===id&&x.groups.some(g=>g.id===group.id))));
  const candidate=(id,start,end,from,to)=>({id,name:id,verifiable:true,start:from,end:to,sessions:[{day:5,start,end,mode:'Presencial'}]});
  assert.match(findConflict(group,[candidate('March',840,870,'2027-03-08','2027-04-04')]),/Cruce/);
  assert.equal(findConflict(group,[candidate('April',840,870,'2027-04-05','2027-05-02')]),null);
  assert.equal(findConflict(group,[candidate('March',1050,1080,'2027-03-08','2027-04-04')]),null);
  assert.match(findConflict(group,[candidate('April',1050,1080,'2027-04-05','2027-05-02')]),/Cruce/);
  assert.match(findConflict(candidate('April',1050,1080,'2027-04-05','2027-05-02'),[group]),/Cruce/);
});
