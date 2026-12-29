# Feature: programación semestral por meses

**Estado:** primera propuesta funcional, pendiente de revisión del cliente. Rama `feature/programacion-semestral`.

## Interpretación del requerimiento

El cliente solicitó una programación semestral por meses. Como todavía no se conoce el formato exacto esperado, la primera versión es una consulta cronológica de la oferta por carrera y periodo, no una planificación oficial nueva ni una modificación del modelo modular.

- La vista enumera los meses cubiertos por las fechas del periodo (enero–junio para I-2027).
- Cada mes muestra los módulos vigentes con fechas completas de inicio y fin; los cruces de mes aparecen en ambos meses.
- Dentro de cada módulo se pueden desplegar las opciones que coinciden con el mes según las fechas de las materias, con código, grupo, turno, semestre y horario. Las fechas heredadas del módulo se indican explícitamente.
- El filtro «Solo mis materias» utiliza la misma selección del armador sin duplicar datos.
- «Abrir módulo» lleva al armador; no altera materias seleccionadas. El PDF existente sigue siendo el horario personal, no una exportación nueva de toda la oferta.

## Arquitectura

- `src/domain/semester.ts`: proyección pura de módulos y grupos por mes, rangos inclusivos y calendario UTC para mantener fechas locales sin desplazamientos de zona horaria.
- `src/features/semester/SemesterProgramming.tsx`: vista de lectura, filtro y navegación.
- `src/features/catalog/GroupTimes.tsx`: presentación compartida de sesiones, validada con la regla existente.
- `AcademicPlanner`: coordina la vista activa; el catálogo, selección, detección de cruces y persistencia son los mismos.

No se añaden dependencias, backend, nuevas fechas ni cambios en el catálogo. El estado provisional de las fechas se conserva hasta la revisión final acordada.

## Criterios de aceptación del avance

1. Cambiar entre armador y programación sin perder la selección.
2. Ver todos los meses, en orden, sin perder opciones que atraviesen un límite mensual.
3. Mostrar detalles originales y horarios por carrera; funcionar con ambos periodos disponibles.
4. Consultar la selección personal y poder volver al módulo desde el calendario.
5. Usar controles nativos con teclado y una disposición vertical en móvil.
6. Compilar la aplicación y ejecutar `node --test tests/semester.test.mjs` (Node 22.18+).

## Confirmación pendiente con el cliente

¿Se refiere a una programación de toda la oferta por carrera y mes, a un calendario personal de materias seleccionadas, o a una tabla institucional con columnas enero, febrero, marzo, abril, mayo y junio? La propuesta cubre las dos primeras ideas; si necesita el formato matricial oficial, solicitar una muestra antes de ampliar la feature.

No se fusiona con `main` hasta validar el formato y terminar la revisión.
