# Armador de horarios — SDD

## Ejecutar la aplicación

Desde esta carpeta, con Node.js y npm instalados:

```sh
npm install
npm run dev
```

Abrir la URL que muestra Vite. Para preparar la publicación estática: `npm run build`; el resultado queda en `dist/`.

La programación I-2027 utiliza una proyección provisional del catálogo II-2026, con las mismas materias y horarios y las fechas desplazadas 26 semanas. La fecha institucional definitiva se debe confirmar y cargar como oferta oficial. Para actualizarla, consultar [docs/catalog-update.md](docs/catalog-update.md).

Paquete inicial de diseño de software para el MVP del armador de horarios académicos.

## Alcance de diseño

Aplicación web adaptable para consultar una oferta académica estática, seleccionar grupos, detectar cruces de día y hora, visualizar una planificación semanal y descargarla. No contempla cuentas, inscripción oficial, sincronización ni backend propio en el MVP.

## Documentos

| Documento | Contenido |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Instrucciones para futuras tareas de implementación asistida por agentes. |
| [docs/architecture.md](docs/architecture.md) | Arquitectura lógica, límites y estructura inicial del proyecto. |
| [docs/domain-model.md](docs/domain-model.md) | Modelo de dominio, tipos de datos y validación de cruces. |
| [docs/components.md](docs/components.md) | Responsabilidades y dependencias entre componentes. |
| [docs/flows.md](docs/flows.md) | Flujos principales de selección, conflicto, guardado y exportación. |
| [docs/decisions.md](docs/decisions.md) | Decisiones de diseño y asuntos pendientes de confirmar. |
| [docs/implementation-plan.md](docs/implementation-plan.md) | Etapas sugeridas para construir el MVP sin ampliar el alcance. |
| [docs/feature-semester-programming.md](docs/feature-semester-programming.md) | Alcance preliminar y criterios de la programación semestral por meses. |
| [docs/design-skills-research.md](docs/design-skills-research.md) | Investigación y recomendaciones para mejorar el diseño y la accesibilidad. |

## Relación con requerimientos

Este SDD parte del documento de requerimientos `armador_horarios_requerimientos.md`, versión 0.1. Los requisitos todavía propuestos o pendientes de confirmación se mantienen como decisiones abiertas aquí; este diseño no los convierte en reglas institucionales aprobadas.

## Principios de diseño

* **SOLID:** asignar una responsabilidad clara a cada módulo; depender de contratos sencillos en los límites sustituibles, como almacenamiento y exportación. No introducir capas o abstracciones sin una necesidad concreta.
* **KISS:** preferir una aplicación cliente estática, una fuente de datos JSON y reglas explícitas.
* **DRY:** definir los tipos y la regla de conflicto una sola vez; reutilizarlos en la vista, la validación y la exportación.
* **YAGNI:** dejar autenticación, API, administración y sincronización fuera hasta que exista un requerimiento aprobado que las justifique.

