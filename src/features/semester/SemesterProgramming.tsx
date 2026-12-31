import { useState } from 'react';
import { programmingByMonth } from '../../domain/semester';
import { date, type Group, type Module } from '../../domain/types';
import { GroupTimes } from '../catalog/GroupTimes';
import './semester.css';

export function SemesterProgramming({ modules, groups, selected, onOpenModule }: {
  modules: Module[];
  groups: Group[];
  selected: Group[];
  onOpenModule: (id: string) => void;
}) {
  const [onlySelected, setOnlySelected] = useState(false);
  const months = programmingByMonth(modules, onlySelected ? selected : groups);
  return <section className="semester-programming" aria-labelledby="semester-title">
    <div className="semester-heading">
      <div><h2 id="semester-title">Calendario por meses</h2><p>Fechas y oferta por módulo.</p></div>
      <label className="semester-filter"><input type="checkbox" checked={onlySelected} onChange={e => setOnlySelected(e.target.checked)}/> Solo mis materias</label>
    </div>
    {onlySelected && !selected.length && <p className="semester-empty" role="status">Todavía no tienes materias seleccionadas. Puedes agregarlas desde el armador.</p>}
    {!months.length && <p className="semester-empty">No hay fechas de módulos disponibles para este periodo.</p>}
    <div className="semester-months">
      {months.map(month => <section className="semester-month" key={month.id} aria-labelledby={`month-${month.id}`}>
        <h3 id={`month-${month.id}`}>{month.label}</h3>
        <div className="semester-module-list">
          {!month.modules.length && <p className="semester-empty">Sin módulos programados.</p>}
          {month.modules.map(({module, groups: options}) => <article className="semester-module" data-module={module.id} key={module.id}>
            <div className="semester-module-heading">
              <div><h4>{module.name}</h4><p>{date(module.start)} – {date(module.end)}</p>
                <span className="semester-dates">{module.end < month.start ? 'Materias de larga duración del módulo' : module.start > month.end ? 'Materias que comienzan antes del módulo' : module.start < month.start ? 'Continúa del mes anterior' : 'Inicia este mes'}{module.start <= month.end && module.end > month.end ? ' · continúa el siguiente mes' : ''}</span>
              </div>
              <button className="text-btn" aria-label={`Abrir ${module.name} en el armador`} onClick={() => onOpenModule(module.id)}>Abrir módulo</button>
            </div>
            {options.length ? <details className="semester-details"><summary>{options.length} {onlySelected ? (options.length === 1 ? 'materia seleccionada' : 'materias seleccionadas') : (options.length === 1 ? 'opción de materia' : 'opciones de materia')} en este mes</summary>
              <ul className="semester-options">{options.map(group => <li key={group.id}>
                <div><strong>{group.name}</strong><small>{group.code} · {group.label} · {group.shift}{group.semester ? ` · ${group.semester}° semestre` : ''}</small><GroupTimes group={group} className="semester-times" moduleId={module.id}/></div>
                <div className="semester-option-date"><span>{group.segments ? "Vigencia total: " : ""}{date(group.start)} – {date(group.end)}</span>{group.datesFromModule && <small>Fechas del módulo; por confirmar</small>}</div>
              </li>)}</ul>
            </details> : <p className="semester-empty">{onlySelected ? 'Sin materias seleccionadas en este mes.' : 'Sin opciones de materia con fechas en este mes.'}</p>}
          </article>)}
        </div>
      </section>)}
    </div>
    <p className="semester-note">Los módulos y materias que abarcan dos meses aparecen en ambos. Las fechas mostradas corresponden a su vigencia completa.</p>
  </section>;
}
