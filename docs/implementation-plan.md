# Plan de implementación sugerido

## Etapa 0 — Confirmar insumos

* Aprobar catálogo inicial y reglas pendientes críticas.
* Confirmar formato de sesiones: días, horas, fechas y datos opcionales.
* Acordar criterio de aceptación de PDF y si se requiere PNG.

## Etapa 1 — Base de aplicación y datos

* Crear React + TypeScript + Vite.
* Definir tipos de dominio y esquema de catálogo.
* Cargar una muestra pequeña de datos aprobados.
* Mostrar carrera, materia, grupo y sesiones en una interfaz básica.

## Etapa 2 — Selección y conflictos

* Implementar validación pura de sesiones.
* Añadir/quitar/reemplazar grupos.
* Mostrar conflicto con materias, día e intervalo coincidente.
* Mantener el calendario y resumen derivados de la selección.

## Etapa 3 — Responsive y persistencia

* Diseñar pantallas móviles primero y escritorio después.
* Añadir agenda diaria móvil o alternativa acordada.
* Implementar persistencia local y acción para limpiar si fue aprobada.
* Manejar datos guardados incompatibles con catálogo actualizado.

## Etapa 4 — Exportación y publicación

* Crear estilo imprimible y confirmar guardado a PDF.
* Añadir PNG sólo si fue aprobado y se cumplen criterios de legibilidad.
* Mostrar periodo, actualización y nota de propuesta no oficial.
* Publicar como sitio estático y documentar actualización del catálogo.

## Criterio de salida del MVP

El MVP estará listo para revisión cuando se pueda cargar la oferta aprobada, armar un horario sin cruces, recibir una explicación ante cruces, utilizar las funciones principales en móvil y guardar un PDF legible que coincida con la selección. La persistencia local y la exportación a imagen dependen de su aprobación final.

## Exclusiones para evitar crecimiento no aprobado

No agregar en estas etapas: login, perfiles, base de datos en la nube, sincronización, administración de oferta desde UI, reserva de cupos, notificaciones, pagos, chat, analítica ni inscripción oficial. Registrar cualquiera de estas necesidades como cambio de alcance.

