# Decisiones de diseño

## Acordadas para este diseño preliminar

| ID | Decisión | Razón | Consecuencia |
| --- | --- | --- | --- |
| D-01 | Aplicación estática con React, TypeScript y Vite | Se ajusta a herramienta pequeña, sin cuenta ni backend potente | Catálogo empaquetado; publicación estática. |
| D-02 | Datos de oferta en JSON estructurado | Lectura rápida y actualización reproducible sin base de datos | Se necesita normalizar y validar el archivo antes de publicar. |
| D-03 | Regla de cruces como lógica pura | Fácil de explicar y reutilizar entre interacción y otras vistas | Requiere horarios estructurados, no sólo texto. |
| D-04 | Persistencia opcional con `localStorage` | Permite retomar en el mismo navegador sin cuenta | No sincroniza; puede desaparecer al limpiar el navegador. |
| D-05 | PDF por impresión del navegador en el primer corte | Reduce dependencias y complejidad | El usuario puede ver el diálogo de impresión; descarga silenciosa no garantizada. |
| D-06 | Mobile-first y vista de agenda posible | El uso desde celular es un objetivo explícito | La vista escritorio y la impresión pueden tener composiciones distintas. |

## Pendientes de decisión del cliente

| ID | Pregunta abierta | Valor propuesto para MVP |
| --- | --- | --- |
| P-01 | ¿Qué periodo y carreras entran en el catálogo? | Cargar sólo oferta confirmada para un periodo inicial. |
| P-02 | ¿Se permite más de un grupo por materia? | Uno por materia. |
| P-03 | ¿Qué hacer al detectar cruce? | Rechazar la incorporación y explicar el conflicto. |
| P-04 | ¿PDF o PDF e imagen? | PDF obligatorio; PNG opcional tras validar calidad. |
| P-05 | ¿Guardar el horario localmente? | Sí, con acción para borrar; sin sincronización. |
| P-06 | ¿Reglas adicionales de matrícula? | Ninguna hasta recibir especificación oficial. |
| P-07 | ¿Exportación PDF directa sin diálogo? | No; usar impresión del navegador inicialmente. |

## Cómo actualizar decisiones

Cuando el cliente resuelva una pregunta, moverla a “Acordadas”, actualizar los documentos relacionados y registrar el motivo. No añadir backend o complejidad para resolver un pendiente que no se haya aprobado.

