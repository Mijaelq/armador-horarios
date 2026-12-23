# Flujos del sistema

## 1. Arranque de la aplicación

1. Cargar catálogo estático y metadatos de periodo.
2. Validar estructura básica del catálogo.
3. Leer selección local si se habilitó persistencia.
4. Validar IDs guardados contra la oferta vigente.
5. Mostrar carrera/periodo y planificación restaurada o pantalla vacía.
6. Si la oferta no se puede cargar, mostrar error comprensible y no habilitar exportación como si hubiera datos válidos.

## 2. Añadir grupo

```mermaid
flowchart TD
  A["Estudiante pulsa Añadir"] --> B["Resolver grupo del catálogo"]
  B --> C{"¿Datos de sesión válidos?"}
  C -- "No" --> X["Mostrar que no se puede verificar"]
  C -- "Sí" --> D{"¿Ya hay grupo de la materia?"}
  D -- "Sí" --> Y["Solicitar reemplazo o quitar"]
  D -- "No" --> E["Comparar sesiones"]
  E --> F{"¿Hay cruce?"}
  F -- "Sí" --> Z["Mostrar día, intervalo y grupos"]
  F -- "No" --> G["Actualizar selección y calendario"]
```

La regla de máximo un grupo por materia requiere confirmación. Si se aprueba combinar grupos, sustituir esa validación por las restricciones oficiales.

## 3. Reemplazar grupo

1. Mantener la selección previa durante la validación.
2. Retirar temporalmente el grupo anterior en una copia de trabajo.
3. Validar el grupo nuevo frente al resto de la selección.
4. Si es válido, confirmar la nueva selección.
5. Si no es válido, conservar el estado anterior y mostrar el conflicto.

## 4. Quitar grupo

1. Quitar el ID de la selección.
2. Derivar nuevamente calendario y resumen.
3. Persistir la selección, si la función local está habilitada.

## 5. Guardar y recuperar

Guardar tras un cambio válido. Al recuperar, validar versión e IDs; no restaurar horarios textuales de almacenamiento como autoridad. Si el almacenamiento está bloqueado o falla, mantener el uso en memoria y avisar sólo cuando sea necesario.

## 6. Exportar PDF

1. Resolver planificación y datos de presentación desde catálogo vigente.
2. Abrir la vista imprimible o invocar diálogo de impresión.
3. Aplicar estilo de impresión con márgenes, orientación y colores legibles.
4. El usuario elige “Guardar como PDF” en el navegador.
5. Incluir datos identificativos de periodo/carrera, fecha de generación y nota de que es propuesta.

Este mecanismo evita incorporar una dependencia de PDF en la primera entrega. Si el cliente necesita un botón que genere PDF sin diálogo de impresión, registrar y evaluar ese requisito por separado.

## 7. Exportar imagen (opcional)

Si el cliente aprueba el formato, tomar el componente de horario como origen de imagen. Validar tamaño, fuentes cargadas, contraste, escala y que la imagen no corte clases. No crear imagen desde toda la página si eso incluye controles o información irrelevante.

