import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

// Node's native TS runner requires explicit extensions; Vite resolves these automatically.
registerHooks({resolve(specifier,context,nextResolve){
  return nextResolve(specifier==='./types' ? './types.ts' : specifier,context);
}});
const {findConflict,validGroup,occursOnDay}=await import('../src/domain/conflicts.ts');
const session=(day,start,end)=>({day,start,end,mode:'Presencial'});
const group=(id,sessions,start='2027-01-25',end='2027-02-07')=>({id,name:id,verifiable:true,start,end,sessions});

test('same day overlapping classes are rejected',()=>{
  assert.match(findConflict(group('a',[session(0,540,720)]),[group('b',[session(0,600,780)])]),/Cruce/);
});
test('different days and consecutive classes are accepted',()=>{
  const a=group('a',[session(0,540,720)]);
  assert.equal(findConflict(a,[group('b',[session(1,540,720)])]),null);
  assert.equal(findConflict(a,[group('b',[session(0,720,800)])]),null);
});
test('multi-day schedules detect overlapping second session',()=>{
  assert.match(findConflict(group('a',[session(0,540,720),session(3,540,720)]),[group('b',[session(3,600,700)])]),/Jueves/);
});
test('invalid hours cannot be selected',()=>{
  const bad=group('a',[session(0,720,540)]);
  assert.equal(validGroup(bad),false);
  assert.match(findConflict(bad,[]),/verificar/);
});
test('weekly overlap outside the shared dates does not cause a conflict',()=>{
  const a=group('a',[session(0,540,720)],'2027-01-25','2027-01-31');
  const b=group('b',[session(0,540,720)],'2027-01-31','2027-02-07');
  assert.equal(findConflict(a,[b]),null);
  assert.equal(occursOnDay('2027-01-31','2027-01-31',0),false);
});

test('malformed or overlapping schedule segments are rejected',()=>{
  const base=group('a',[session(0,540,720)]);
  const part={moduleId:'m1',start:base.start,end:base.end,sessions:base.sessions};
  assert.equal(validGroup({...base,segments:[]}),false);
  assert.equal(validGroup({...base,segments:[part,part]}),false);
  assert.equal(validGroup({...base,segments:[{...part,end:'2027-02-08'}]}),false);
  assert.equal(validGroup({...base,segments:[{...part,sessions:[]}]}),false);
});
