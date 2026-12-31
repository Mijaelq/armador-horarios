import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { programmingByMonth, groupInModule } from '../src/domain/semester.ts';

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
  assert.equal(groups.length,541);
  assert.equal(groups.filter(g=>g.verifiable).length,522);
  assert.equal(new Set(groups.map(g=>g.id)).size,groups.length);
  assert.equal(report.centralAdded,0);
  assert.equal(official.careers.filter(c=>c.groups.length===0).length,2);
  assert.deepEqual(groups.flatMap(g=>g.sourceRows).sort((a,b)=>a-b),
    source.filter(r=>r.section>=1140).map(r=>r.line).sort((a,b)=>a-b));
  for(const g of groups.filter(g=>g.verifiable)){
    assert.equal(g.datesFromModule,false);
    assert.ok(g.sessions.length);
    assert.ok(g.sessions.every(s=>s.day>=0&&s.day<=6&&s.start>=0&&s.end<=1440&&s.start<s.end));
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
