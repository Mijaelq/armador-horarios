/**
 * Specific, auditable reconciliation of degree workshops from the official
 * spreadsheet extraction. Each array is one group, with one row per module.
 * Empty official group labels are kept as local option numbers.
 */
const plans = {
  electromecanica: [
    { code: 'TFG-800', option: 1, rows: [2211, 2231, 2251], note: 'Se vincularon las filas por turno, fecha de inicio y orden de grupo; horario de mayo distinto al de marzo y abril. Confirmar la correspondencia de grupos.' },
    { code: 'TFG-800', option: 2, rows: [2212, 2232, 2252], note: 'Inicio 12/03 en marzo y 13/03 en abril/mayo; la primera sesión del sábado es el 13/03. Asociación de filas por turno, orden y fechas; confirmar grupos.' },
    { code: 'TFG-700', option: 1, rows: [2249, 2268], note: 'Se vinculó el grupo por inicio 05/05 y turno. Se conservan los horarios de mayo y junio; confirmar la correspondencia de grupos.' },
    { code: 'TFG-700', option: 2, rows: [2250, 2269], note: 'Se vinculó el grupo por inicio 06/05 y turno. Se conservan los horarios de mayo y junio; confirmar la correspondencia de grupos.' },
  ],
  derecho: [
    { code: 'TFG-800', option: 1, rows: [1188, 1204, 1221], note: 'El inicio de abril se interpreta como 05/04/2027 en lugar de 05/04/2026, por la secuencia trimestral del archivo.' },
    { code: 'TFG-700', option: 1, rows: [1218, 1235], note: 'Se interpreta el fin 26/06/2026 como 26/06/2027 y se recupera TFG-700 de la fila de junio; inicio 01/05 conservado.' },
  ],
  sistemas: [
    { code: 'TFG-800', option: 1, rows: [3432, 3448, 3472], note: 'Se conserva el horario de sábado 14:00–17:30 en marzo y 14:30–18:00 en abril y mayo, según cada módulo.' },
    { code: 'TFG-700', option: 1, rows: [3465, 3485], note: 'Mayo indica inicio 06/05 y junio 03/05. Se conserva la primera fecha de la planilla de mayo (06/05), que es la primera sesión de jueves.' },
  ],
};

export function degreeWorkshops(careerId, rows, modules, parseSessions, iso, digest) {
  const consumed = new Set();
  const groups = (plans[careerId] ?? []).map(plan => {
    const source = plan.rows.map(line => {
      const row = rows.find(r => r.line === line);
      if (!row || !row.name.includes('TALLER DE GRADO') || (row.code && row.code !== plan.code)) {
        throw Error('Fila de taller inesperada: ' + line);
      }
      if (consumed.has(line)) throw Error('Fila de taller duplicada: ' + line);
      consumed.add(line);
      return row;
    });
    const segments = source.map((row, index) => {
      const module = modules.find(m => m.name.toUpperCase().endsWith(row.month));
      if (!module) throw Error('Módulo de taller desconocido: ' + row.month);
      // Only the two clearly inconsistent years in Derecho are interpreted.
      const from = row.line === 1204 ? '2027-04-05' : iso(row.start);
      const to = [1218, 1235].includes(row.line) ? '2027-06-26' : iso(row.end);
      const presencial = parseSessions(row.pd, row.pt, 'Presencial');
      const virtual = parseSessions(row.vd, row.vt, 'Virtual');
      if (!from || !to || !presencial || !virtual || !(presencial.length || virtual.length)) {
        throw Error('Horario incompleto del taller: ' + row.line);
      }
      // The first row can start before the module (e.g. Derecho on May 1).
      // Later rows repeat the course period; their schedule starts in their own module.
      const start = index === 0 || from > module.start ? from : module.start;
      const end = index === source.length - 1 || to < module.end ? to : module.end;
      if (start > end || !start.startsWith('2027-') || !end.startsWith('2027-')) throw Error('Fechas de taller inválidas: ' + row.line);
      return { moduleId: module.id, start, end, sessions: [...presencial, ...virtual] };
    });
    const first = source[0];
    const number = plan.code === 'TFG-700' ? 'I' : 'II';
    const subjectId = careerId + ':TALLERDEGRADO' + number;
    return {
      id: '2027-I:' + digest([careerId,plan.code,plan.option,'modular']),
      subjectId, code:plan.code, name:first.name, label:'Opción ' + plan.option,
      semester:first.semester, shift:first.shift, moduleId:segments[0].moduleId,
      start:segments[0].start, end:segments.at(-1).end, sessions:[], segments,
      datesFromModule:false, verifiable:true, interpretation:plan.note,
      raw:source.map(r => [r.month,r.start,r.end,r.pd,r.pt,r.vd,r.vt].join(' / ')).join(' | '),
      sourceRows:plan.rows,
    };
  });
  return { groups, consumed };
}
