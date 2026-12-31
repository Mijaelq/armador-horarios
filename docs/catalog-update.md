# Actualización de programación I-2027

## Fuente y comparación

La fuente oficial entregada por el cliente es **PLANIFICACION GESTION 1-2027.xlsx**. La oferta II-2026 queda intacta como referencia histórica; la proyección de 26 semanas deja de utilizarse en I-2027.

Se leyó la representación tabular del archivo adjunto. La hoja central de primer semestre tiene 91 registros y las planillas detalladas de carrera tienen 549. Todos los registros centrales encuentran cobertura por carrera, semestre, código y turno en las planillas detalladas, o por vigencia en las materias de arquitectura de varios meses. Se priorizaron estas últimas para no duplicar la oferta de primer semestre. Tras eliminar ocho registros repetidos quedan 541 opciones: 522 con fechas y sesiones verificables mediante las reglas de la aplicación y 19 no seleccionables por inconsistencias de origen. La numeración de líneas de la extracción no equivale a la numeración de filas de Excel.

| Carrera | II-2026 (referencia) | I-2027 oficial |
|---|---:|---:|
| Electromecánica | 112 | 108 |
| Derecho | 80 | 90 |
| Arquitectura | 99 | 60 |
| Ingeniería en Sistemas | 80 | 84 |
| Telecomunicaciones | 14 | 6 |
| Ambiental | 19 | 18 |
| Complementario Electromecánica | 26 | 32 |
| Comercial | 62 | 66 |
| Financiera | 39 | 12 |
| Matemáticas | 41 | 53 |
| Administración de Empresas | 38 | 12 |
| Técnico Superior en Administración y Negocios | 7 | 0 |
| Técnico Superior en Software | 2 | 0 |
| **Total** | **619** | **541** |

138 opciones oficiales coinciden exactamente con alguna opción histórica en nombre normalizado, turno y sesiones semanales (incluyendo modalidad); este indicador es conservador y no implica que las otras 403 hayan cambiado necesariamente de horario, ya que puede incluir denominaciones distintas y ofertas nuevas.

## Fechas oficiales

| Módulo | Inicio | Fin |
|---|---|---|
| 1 | 25/01/2027 | 07/02/2027 |
| 2 | 08/02/2027 | 07/03/2027 |
| 3 | 08/03/2027 | 04/04/2027 |
| 4 | 05/04/2027 | 02/05/2027 |
| 5 | 03/05/2027 | 30/05/2027 |
| 6 | 31/05/2027 | 27/06/2027 |

Se eligió la tabla general cuyas fechas se corresponden con las planillas detalladas; el archivo también presenta una tabla alternativa con otras fechas. Las fechas particulares de una materia prevalecen sobre las del módulo; para fechas inválidas se conserva el texto original, se muestra la vigencia del módulo como orientación y se impide seleccionarla. Las asignaturas de larga duración aparecen en los módulos en los que están activas y se validan por fechas reales.

## Revisión pendiente con el cliente

- Los dos técnicos superiores carecen de planilla de carrera propia. No se reutilizaron sus horarios históricos ni se asignaron materias por inferencia.
- Las 19 opciones por confirmar incluyen fechas con año 2026, códigos ausentes, frecuencias no interpretables o variantes de una asignatura de varios módulos con horarios/fechas incompatibles.
- Siete códigos oficiales se utilizan para nombres de materias distintos en Derecho y Complementario Electromecánica. Se conservaron tal como aparecen; para evitar seleccionar la misma materia repetida bajo códigos diferentes, la identidad de selección se deriva de carrera y nombre normalizado.
- Los nombres, teléfonos y correos de docentes no se incluyen en el catálogo ni en la extracción conservada.

## Reproducibilidad

La extracción de columnas estrictamente académicas está en scripts/data/official-2027-rows.json. Ejecutar node scripts/import-official.mjs regenera la oferta oficial a partir de esa extracción y deja la referencia histórica intacta. El informe docs/official-import-report.json incluye los conteos, criterios de coincidencia, códigos discrepantes y líneas de origen de las incidencias.

Para verificar: node --test tests/*.test.mjs y npm run build. Para consultar el sitio en local: npm run dev.
