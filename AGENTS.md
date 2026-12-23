# Instrucciones para agentes y colaboradores

Estas instrucciones aplican a futuras tareas de código dentro de esta carpeta y del proyecto que la contenga.

## Antes de modificar

1. Leer `README.md` y los documentos de `docs/` relacionados con la tarea.
2. Revisar el estado actual del repositorio antes de editar archivos.
3. Mantener el alcance del MVP y distinguir los requisitos confirmados de los pendientes.
4. Si un requisito pendiente cambia la arquitectura o una regla de negocio, no inventar la respuesta: dejar la decisión claramente indicada para revisión.

## Reglas de implementación

* Usar React, TypeScript y Vite si no hay una decisión posterior aprobada que los reemplace.
* Mantener el MVP estático y ejecutado en el navegador. No añadir backend, autenticación, base de datos remota, telemetría ni sincronización entre dispositivos sin aprobación explícita en los requisitos.
* Mantener los datos académicos fuera de componentes visuales, en JSON tipado y versionado.
* Mantener la detección de cruces como lógica pura de dominio, separada de React y del almacenamiento.
* Componentes React representan y coordinan interacción; no duplican la regla de conflicto ni parsean formatos arbitrarios de hora.
* Evitar dependencias nuevas cuando una API del navegador cubra el caso de forma sencilla. Para exportación, empezar con impresión a PDF mediante CSS de impresión; añadir una librería sólo si los criterios acordados no se pueden cumplir con esa solución.
* Diseñar primero para pantallas pequeñas. No depender de hover, ancho de escritorio ni color como único indicador.
* No guardar información personal. La planificación local se puede borrar desde la aplicación y no se sincroniza.
* Mostrar que el horario es una propuesta y no confirma inscripción ni cupo.
* No duplicar tipos, transformaciones de catálogo, reglas de negocio ni estilos equivalentes. Extraer abstracciones sólo cuando haya uso real repetido.
* Mantener funciones y módulos pequeños, con nombres que indiquen su propósito. Evitar clases, patrones o capas ceremoniales si una función o módulo sencillo basta.

## Calidad y verificación

* Añadir o cambiar verificaciones sólo cuando formen parte de la tarea solicitada o de los criterios de aceptación acordados.
* Para la regla de cruces, cubrir como mínimo: mismo día con superposición, días distintos, sesiones consecutivas sin superposición, clases de varios días y datos de hora inválidos.
* No afirmar que una verificación fue ejecutada si no se ejecutó.
* Antes de cerrar una tarea, revisar el diff y confirmar que no se incluyeron datos fuente ajenos, credenciales, artefactos temporales o funcionalidades fuera del alcance.

## Reglas de horario

* Comparar intervalos de inicio y fin normalizados, no etiquetas de texto.
* Dos sesiones se cruzan cuando comparten día y `inicioA < finB && inicioB < finA`.
* Si `finA === inicioB` o `finB === inicioA`, se consideran consecutivas, no cruzadas, salvo cambio aprobado.
* Si una sesión tiene datos inválidos o incompletos, no presentarla como libre de conflicto.
* Una planificación acepta como máximo un grupo por materia en la propuesta inicial; esta regla queda pendiente de confirmación del cliente.

## Organización propuesta del código

Consultar `docs/architecture.md`. Mantener el proyecto en capas sencillas: catálogo/dominio, funciones de aplicación, adaptadores de navegador y componentes/interfaz. No crear una estructura extensa por anticipado.

