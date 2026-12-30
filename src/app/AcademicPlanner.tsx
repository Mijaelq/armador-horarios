import { useEffect, useRef, useState } from 'react';
import { loadCatalog } from '../adapters/catalog';
import { load, save, clear } from '../adapters/storage';
import { addOrReplace, restore } from '../application/planner';
import { date, type Group, type Period } from '../domain/types';
import { CatalogBrowser } from '../features/catalog/CatalogBrowser';
import { Schedule } from '../features/schedule/Schedule';
import { SemesterProgramming } from '../features/semester/SemesterProgramming';

function periodLabel(period: Period) {
  return period.status === 'projected' ? 'Provisional' : period.status === 'reference' ? 'Referencia' : period.status === 'pending' ? 'Pendiente' : 'Oficial';
}

export default function AcademicPlanner() {
  const [catalog, setCatalog] = useState<Period[]>([]);
  const [periodId, setPeriod] = useState('2027-I');
  const [careerId, setCareer] = useState('sistemas');
  const [moduleId, setModule] = useState('');
  const [ids, setIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [semester, setSemester] = useState('');
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [error, setError] = useState('');
  const [mobileTab, setMobileTab] = useState<'catalog' | 'schedule'>('catalog');
  const [view, setView] = useState<'planner' | 'semester'>('planner');
  const moduleHeading = useRef<HTMLHeadingElement>(null);
  const focusModule = useRef(false);

  useEffect(() => {
    if (view === 'planner' && focusModule.current) {
      moduleHeading.current?.focus();
      focusModule.current = false;
    }
  }, [view]);

  useEffect(() => {
    loadCatalog().then(periods => {
      const saved = load();
      const period = periods.find(p => p.id === saved?.periodId) ?? periods.find(p => p.id === '2027-I') ?? periods[0];
      const career = period.careers.find(c => c.id === saved?.careerId) ?? period.careers.find(c => c.id === 'sistemas') ?? period.careers[0];
      const restored = restore(saved?.ids ?? [], career?.groups ?? []);
      setPeriod(period.id); setCareer(career?.id ?? ''); setModule(period.modules[0]?.id ?? ''); setIds(restored);
      if (saved && restored.length !== saved.ids.length) setNotice({text:'Algunas materias guardadas ya no están disponibles o tienen conflictos.',error:true});
      setCatalog(periods);
    }).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => { if (catalog.length) save({periodId, careerId, ids}); }, [catalog, periodId, careerId, ids]);

  const period = catalog.find(p => p.id === periodId);
  const career = period?.careers.find(c => c.id === careerId);
  const module = period?.modules.find(m => m.id === moduleId);
  const selected = (career?.groups ?? []).filter(g => ids.includes(g.id));
  const available = (career?.groups ?? []).filter(g => g.moduleId === moduleId);
  const semesters = [...new Set(available.map(g => g.semester))].filter(Boolean).sort((a,b) => Number(a)-Number(b));
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const visible = available.filter(g => (!semester || g.semester === semester) && normalize(`${g.name} ${g.code} ${g.shift}`).includes(normalize(query)));
  const selectedInModule = selected.filter(g => g.moduleId === moduleId);
  const selectedModules = new Set(selected.map(g => g.moduleId)).size;

  function resetFilters() { setSemester(''); setQuery(''); setNotice(null); }
  function openModule(id: string) {
    focusModule.current = true;
    setModule(id); resetFilters(); setMobileTab('catalog'); setView('planner');
  }
  function changePeriod(id: string) {
    const next = catalog.find(p => p.id === id);
    if (!next || (ids.length && !window.confirm('¿Cambiar de periodo y limpiar la selección actual?'))) return;
    setPeriod(id); setCareer(next.careers.find(c => c.id === careerId)?.id ?? next.careers[0]?.id ?? ''); setModule(next.modules[0]?.id ?? ''); setIds([]); resetFilters();
  }
  function changeCareer(id: string) {
    if (ids.length && !window.confirm('¿Cambiar de carrera y limpiar la selección actual?')) return;
    setCareer(id); setIds([]); resetFilters();
  }
  function add(group: Group) {
    const result = addOrReplace(group, selected);
    setNotice({text: result.error ?? `${group.name} añadida al horario.`, error: Boolean(result.error)});
    if (!result.error) setIds(result.ids);
  }
  function reset() {
    if (ids.length && !window.confirm('¿Quitar todas las materias seleccionadas?')) return;
    clear(); setIds([]); setNotice(null);
  }

  if (!period) return <main className="shell" aria-live="polite"><h1>Armador de horarios</h1><p role={error ? 'alert' : 'status'}>{error || 'Cargando oferta académica…'}</p></main>;

  return <>
    <a className="skip-link" href="#planner-main">Ir al contenido principal</a>
    <header className="topbar"><div className="brand"><span className="brand-mark" aria-hidden="true">▦</span><div><strong>Armador</strong><span> de horarios</span></div></div><div className="top-note">Planificación académica</div></header>
    <main className="shell" id="planner-main">
      <section className="intro"><div><h1>{view === 'planner' ? 'Arma tu horario' : 'Consulta el semestre'}</h1><p>{view === 'planner' ? 'Selecciona tus materias y organiza cada módulo sin cruces.' : 'Revisa la oferta académica de cada mes.'}</p></div><button className="primary" disabled={!ids.length} onClick={() => window.print()}><span aria-hidden="true">↓</span> {view === 'planner' ? 'Guardar PDF' : 'Guardar mi horario (PDF)'}</button></section>
      <section className="controls" aria-label="Datos de planificación">
        <label>Periodo académico<select value={periodId} onChange={e => changePeriod(e.target.value)}>{catalog.map(p => <option key={p.id} value={p.id}>{p.name} · {periodLabel(p)}</option>)}</select></label>
        <label>Carrera<select value={careerId} onChange={e => changeCareer(e.target.value)}>{period.careers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="count" aria-live="polite"><strong>{selected.length}</strong><span>materias elegidas<br/><small>{selectedModules} módulos</small></span></div>
      </section>
      {period.status === 'projected' && <div className="info-banner"><strong>Calendario provisional I-2027.</strong> Se conservan los días y horarios de 2026-II. Las fechas están desplazadas 26 semanas y requieren confirmación oficial.</div>}
      {period.status === 'reference' && <div className="info-banner"><strong>Referencia 2026-II.</strong> No corresponde a la oferta oficial del primer periodo de 2027.</div>}
      {!!period.modules.length && <nav className="view-switch" aria-label="Planificación académica"><button aria-pressed={view === 'planner'} onClick={() => setView('planner')}>Armador de horarios</button><button aria-pressed={view === 'semester'} onClick={() => setView('semester')}>Programación semestral</button></nav>}
      {!period.modules.length ? <section className="pending"><h2>Programación pendiente</h2><p>Las materias y fechas del periodo aún no están disponibles.</p><button className="primary" onClick={() => changePeriod('2026-II')}>Explorar oferta de referencia</button></section> : view === 'semester' ? <SemesterProgramming modules={period.modules} groups={career?.groups ?? []} selected={selected} onOpenModule={openModule}/> : <>
        <div className="section-heading"><h2 ref={moduleHeading} tabIndex={-1}>Módulos del periodo</h2><span>{period.modules.length} módulos · selecciona uno</span></div>
        <section className="modules" aria-label="Módulos académicos">{period.modules.map(m => <button key={m.id} type="button" aria-pressed={m.id === moduleId} className={`module ${m.id === moduleId ? 'active' : ''}`} onClick={() => {setModule(m.id); resetFilters();}}><strong>{m.name}</strong><span>Inicio: {date(m.start)}</span><small>{selected.filter(g => g.moduleId === m.id).length} elegidas</small></button>)}</section>
        <div className="mobile-tabs" aria-label="Vista"><button aria-pressed={mobileTab === 'catalog'} className={mobileTab === 'catalog' ? 'active' : ''} onClick={() => setMobileTab('catalog')}>Materias</button><button aria-pressed={mobileTab === 'schedule'} className={mobileTab === 'schedule' ? 'active' : ''} onClick={() => setMobileTab('schedule')}>Mi horario ({ids.length})</button></div>
        {notice && <div role={notice.error ? 'alert' : 'status'} className={`notice ${notice.error ? 'notice-error' : ''}`}><span>{notice.text}</span><button aria-label="Cerrar aviso" onClick={() => setNotice(null)}>×</button></div>}
        <div className={`workspace tab-${mobileTab}`}>
          <section className="catalog panel" aria-label="Catálogo de materias"><div className="panel-heading"><div><h2>Materias disponibles</h2><span>{visible.length} opciones en {module?.name}</span></div></div><div className="filters"><label className="field-label">Buscar materia<input placeholder="Nombre o código" value={query} onChange={e => setQuery(e.target.value)}/></label><label className="field-label">Semestre<select value={semester} onChange={e => setSemester(e.target.value)}><option value="">Todos los semestres</option>{semesters.map(s => <option key={s} value={s}>{s}° semestre</option>)}</select></label></div><CatalogBrowser groups={visible} selected={selected} onAdd={add}/></section>
          <section className="planner panel" aria-label="Mi horario"><div className="panel-heading"><div><h2>Mi horario</h2><span>{module?.name} {module && `· ${date(module.start)} – ${date(module.end)}`}</span></div><button className="text-btn" disabled={!ids.length} onClick={reset}>Limpiar todo</button></div>
            {module && <Schedule groups={selectedInModule} module={module}/>}
            <div className="selection"><h3>Materias seleccionadas <span>{selected.length}</span></h3>{!selected.length ? <p className="subtle">Añade materias para comenzar a construir tu horario.</p> : selected.map(g => <div key={g.id} className="selected-row"><div><strong>{g.name}</strong><small>{period.modules.find(m => m.id === g.moduleId)?.name} · {g.label} · {g.shift} · {date(g.start)}</small></div><button className="text-btn" aria-label={`Quitar ${g.name}`} onClick={() => {setIds(ids.filter(id => id !== g.id)); setNotice(null);}}>Quitar</button></div>)}</div>
          </section>
        </div>
      </>}
      <footer>Horario de planificación personal. No confirma inscripción ni disponibilidad de cupos.</footer>
    </main>
    <section className="print-only"><h1>Horario académico</h1><p>{career?.name} · {period.name} · {periodLabel(period)}</p>{period.status === 'projected' && <p>Fechas provisionales, pendientes de confirmación oficial.</p>}{period.modules.filter(m => selected.some(g => g.moduleId === m.id)).map(m => <section className="print-module" key={m.id}><h2>{m.name} · Inicio {date(m.start)}</h2><Schedule groups={selected.filter(g => g.moduleId === m.id)} module={m}/></section>)}<p>Propuesta personal. No constituye inscripción oficial.</p></section>
  </>;
}
