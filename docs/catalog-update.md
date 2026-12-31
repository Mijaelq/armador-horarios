# Actualización de programación I-2027

## Fuente y comparación

La fuente oficial entregada por el cliente es **PLANIFICACION GESTION 1-2027.xlsx**. La oferta II-2026 queda intacta como referencia histórica; la proyección de 26 semanas deja de utilizarse en I-2027.

Se leyó la representación tabular del archivo adjunto. La hoja central de primer semestre tiene 91 registros y las planillas detalladas de carrera tienen 549. Todos los registros centrales encuentran cobertura por carrera, semestre, código y turno en las planillas detalladas, o por vigencia en las materias de arquitectura de varios meses. Se priorizaron estas últimas para no duplicar la oferta de primer semestre. La importación inicial tenía 541 opciones y 19 bloqueadas. Tras reconciliar los talleres de grado por módulos, quedan 531 opciones: 520 seleccionables sin esta interpretación adicional, ocho talleres seleccionables con advertencia de interpretación y tres bloqueadas por datos horarios insuficientes. La numeración de líneas de la extracción no equivale a la numeración de filas de Excel.

| Carrera | II-2026 (referencia) | I-2027 oficial |
|---|---:|---:|
| Electromecánica | 112 | 103 |
| Derecho | 80 | 87 |
| Arquitectura | 99 | 60 |
| Ingeniería en Sistemas | 80 | 82 |
| Telecomunicaciones | 14 | 6 |
| Ambiental | 19 | 18 |
| Complementario Electromecánica | 26 | 32 |
| Comercial | 62 | 66 |
| Financiera | 39 | 12 |
| Matemáticas | 41 | 53 |
| Administración de Empresas | 38 | 12 |
| Técnico Superior en Administración y Negocios | 7 | 0 |
| Técnico Superior en Software | 2 | 0 |
| **Total** | **619** | **531** |

133 opciones oficiales no segmentadas coinciden exactamente con alguna opción histórica en nombre normalizado, turno y sesiones semanales (incluyendo modalidad). El indicador no compara los talleres de varios tramos ni implica que las demás opciones necesariamente hayan cambiado de horario.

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

## Talleres de grado por módulo

Solo se utilizaron las filas académicas extraídas del Excel. Se unieron 20 filas de origen en ocho opciones de grupo (Electromecánica: cuatro; Derecho: dos; Sistemas: dos). Una opción tiene un identificador único y una colección de tramos no solapados con fechas y sesiones propias. El horario semanal, la programación mensual, la persistencia de selección y la impresión utilizan los tramos en lugar de extender el horario de un módulo a todo el semestre.

- Electromecánica: vinculación de filas por fecha de inicio, turno y orden de grupo cuando el código de grupo no está informado. En el Taller II opción 2, 12/03 y 13/03 representan el mismo inicio efectivo de clase, sábado 13/03. Los días unidos por guion se interpretan como los días enumerados, siguiendo la convención de la planilla. Los horarios cambian por módulo, sin inventar sesiones.
- Derecho: el año de inicio de abril de Taller II (05/04/2026) y el año de fin de Taller I (26/06/2026) se interpretan como 2027; el código TFG-700 se recupera de la fila de junio. Se conserva el inicio 01/05, aunque anteceda al módulo de mayo.
- Sistemas: Taller II respeta el horario de sábado de cada módulo. Taller I conserva el inicio 06/05 de la fila de mayo; la otra fecha, 03/05, corresponde al inicio del módulo, sin sesiones antes del jueves 06/05.

El informe incluye las filas de origen, los tramos y las notas de interpretación. Las opciones interpretadas pueden seleccionarse con advertencia visible y no se presentan como confirmaciones institucionales. Las selecciones antiguas de talleres sustituidos por las nuevas opciones se deben volver a elegir; el restaurador de selección conserva el resto y rechaza cruces.

## Revisión pendiente con el cliente

- Los dos técnicos superiores carecen de planilla de carrera propia. No se reutilizaron sus horarios históricos ni se asignaron materias por inferencia.
- Quedan tres opciones bloqueadas: Derecho Hidrocarburífero (DER-704, sin horas virtuales), y Práctica Empresarial (PRA-800) en Sistemas y Ambiental (sin horas o días fijos). Las ocho opciones de taller se identifican como interpretaciones y requieren confirmación de fechas y grupos.
- Siete códigos oficiales se utilizan para nombres de materias distintos en Derecho y Complementario Electromecánica. Se conservaron tal como aparecen; para evitar seleccionar la misma materia repetida bajo códigos diferentes, la identidad de selección se deriva de carrera y nombre normalizado.
- Los nombres, teléfonos y correos de docentes no se incluyen en el catálogo ni en la extracción conservada.

## Reproducibilidad

La extracción de columnas estrictamente académicas está en scripts/data/official-2027-rows.json. Ejecutar node scripts/import-official.mjs regenera la oferta oficial a partir de esa extracción y deja la referencia histórica intacta. El informe docs/official-import-report.json incluye los conteos, criterios de coincidencia, códigos discrepantes y líneas de origen de las incidencias.

Para verificar: node --test tests/*.test.mjs y npm run build. Para consultar el sitio en local: npm run dev.
