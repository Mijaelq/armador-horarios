# Actualización de programación I-2027

El cliente indicó que corresponde a la programación **I-2027**, con fechas de inicio de cada módulo. Las fechas concretas y la oferta oficial aún no han sido entregadas. `public/data/catalog.json` contiene un periodo `2027-I` pendiente y una oferta II-2026 de referencia, marcada de forma visible en la interfaz y en el PDF.

Por solicitud posterior, cuando I-2027 está pendiente, la aplicación proyecta la oferta II-2026 desplazando todas las fechas 182 días (26 semanas). Se mantienen las materias, sesiones, días de semana, horas y duración de los módulos. Los IDs de grupo de 2027 tienen un prefijo propio; las selecciones no se mezclan entre periodos. La oferta se presenta como **provisional** tanto en pantalla como en PDF. El catálogo real de 2027 prevalece cuando el responsable lo carga con estado `official`. Esta proyección no constituye un calendario institucional aprobado.

Para publicar I-2027, obtener los datos confirmados y actualizar únicamente el objeto de ese periodo. Cada módulo requiere `id`, `name`, `start` y `end` (ISO `AAAA-MM-DD`). Cada carrera contiene `groups`; cada grupo tiene `id` estable y único, `subjectId` para detectar repetición de materia, `code`, `name`, `label`, `semester`, `shift`, `moduleId`, `start`, `end`, `datesFromModule`, `sessions`, `verifiable` y `raw`. Una sesión tiene `day` (0=lunes, 6=domingo), `start` y `end` en minutos desde medianoche, y `mode`.

Usar fechas de clases reales cuando estén disponibles, o fechas confirmadas del módulo con `datesFromModule: true`. Si el horario no se puede interpretar, indicar `verifiable: false`; no inventar sesiones. Cambiar `status` a `official` sólo cuando corresponda realmente. El catálogo histórico asigna etiquetas locales «Opción n», no códigos oficiales de grupo; cargar el identificador oficial en `label` cuando exista.

Los cruces se producen si dos sesiones coinciden en día, intervalo horario y al menos una fecha de calendario dentro del periodo común de las clases. Los módulos que no coinciden en fechas no generan cruces por tener el mismo horario semanal. El modelo conserva la política preliminar de seleccionar una sola opción por materia en el semestre.

El script `scripts/import-reference.mjs` reproduce el catálogo histórico a partir del HTML guardado de la página anterior. No se usa para construir datos oficiales de I-2027 ni debe ejecutarse sobre un archivo actualizado manualmente sin preservar esos datos primero.
