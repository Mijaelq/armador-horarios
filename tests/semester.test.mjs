import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,nextResolve){ return nextResolve(specifier==='./types' ? './types.ts' : specifier,context); }});
const { programmingByMonth } = await import('../src/domain/semester.ts');
import { projectFirstPeriod } from '../src/domain/project-period.ts';

const mod = (id, start, end) => ({id, name: id, start, end});
const group = (id, moduleId, start, end) => ({id, moduleId, start, end, name: id, label: 'Opción 1'});

test('a module and group crossing a month boundary appear in both months without altering dates', () => {
  const modules = [mod('m1', '2027-01-25', '2027-02-07'), mod('m2', '2027-02-08', '2027-02-28')];
  const groups = [group('a', 'm1', '2027-01-25', '2027-02-01'), group('b', 'm2', '2027-02-08', '2027-02-28')];
  const snapshot = JSON.stringify({modules, groups});
  const result = programmingByMonth(modules, groups);
  assert.deepEqual(result.map(m => m.id), ['2027-01', '2027-02']);
  assert.deepEqual(result.map(m => m.modules.flatMap(x => x.groups.map(g => g.id))), [['a'], ['a', 'b']]);
  assert.equal(JSON.stringify({modules, groups}), snapshot);
});

test('empty months remain visible and year boundaries work', () => {
  const result = programmingByMonth([mod('m2', '2028-02-01', '2028-02-29'), mod('m1', '2027-12-28', '2027-12-31')], []);
  assert.deepEqual(result.map(m => m.id), ['2027-12', '2028-01', '2028-02']);
  assert.equal(result[1].modules.length, 0);
  assert.equal(result[2].end, '2028-02-29');
});

test('selected-only input does not affect the modules and only shows selected options', () => {
  const modules = [mod('m1', '2027-01-25', '2027-02-07')];
  const options = [group('a', 'm1', '2027-01-25', '2027-01-26')];
  const months = programmingByMonth(modules, options);
  assert.equal(months[0].modules[0].groups.length, 1);
  assert.equal(months[1].modules[0].groups.length, 0);
  assert.equal(programmingByMonth(modules, [])[0].modules[0].groups.length, 0);
  assert.deepEqual(programmingByMonth([], options), []);
});

test('real projected catalog spans Jan–Jun and retains dates for all careers', () => {
  const data = JSON.parse(readFileSync(new URL('../public/data/catalog.json', import.meta.url), 'utf8'));
  const period = projectFirstPeriod(data.find(p => p.id === '2026-II'));
  for (const career of period.careers) {
    const months = programmingByMonth(period.modules, career.groups);
    assert.deepEqual(months.map(m => m.id), ['2027-01','2027-02','2027-03','2027-04','2027-05','2027-06']);
    const visibleIds = new Set(months.flatMap(m => m.modules.flatMap(x => x.groups.map(g => g.id))));
    assert.equal(visibleIds.size, career.groups.length, career.name);
  }
});

test('invalid calendar dates are not presented as confirmed programming', () => {
  const modules = [mod('m1', '2027-02-01', '2027-02-28'), mod('bad', '2027-02-30', '2027-03-05')];
  const result = programmingByMonth(modules, [group('bad', 'm1', '2027-02-30', '2027-03-01')]);
  assert.equal(result.length, 1);
  assert.equal(result[0].modules.length, 1);
  assert.equal(result[0].modules[0].groups.length, 0);
});
