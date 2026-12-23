# Componentes y contratos

## 1. Vista general

| Componente | Responsabilidad | No debe hacer |
| --- | --- | --- |
| `PlannerPage` | Coordinar página y estado principal | Implementar parsing de horarios o regla de cruce. |
| `CatalogBrowser` | Mostrar búsqueda, filtros, materias y grupos | Guardar duplicados del catálogo o validar conflictos por su cuenta. |
| `GroupCard` | Mostrar detalle de un grupo y acción Añadir | Conocer `localStorage`. |
| `WeeklySchedule` | Renderizar sesiones seleccionadas en vista semanal | Decidir si una selección es válida. |
| `DailyAgenda` | Vista alternativa compacta para móvil | Mantener un estado separado del calendario. |
| `SelectedGroups` | Mostrar selección y acciones de quitar/reemplazar | Implementar exportación. |
| `ConflictNotice` | Explicar resultado del validador | Recalcular reglas de dominio en el componente. |
| `ExportActions` | Disparar PDF/impresión o imagen aprobada | Construir datos fuente distintos a la planificación actual. |
| `PrintSchedule` | Plantilla imprimible de la planificación | Contener lógica de selección. |

## 2. Módulos no visuales

### `domain/schedule-conflicts`

Funciones puras para convertir horas, validar sesión, encontrar conflictos y calcular su intervalo común. Entrada: sesiones con IDs/grupos ya resueltos. Salida: lista de conflictos o resultado válido. Sin dependencias externas.

### `application/planner-actions`

Coordina `addGroup`, `removeGroup`, `replaceGroup` y `restoreSelection`. Recibe catálogo/selección, llama a las reglas del dominio y devuelve un resultado discriminado, por ejemplo éxito con nueva selección o fallo con conflictos.

### `adapters/catalog`

Carga y valida la forma de los datos estáticos. Reporta errores claros de archivo/datos. No aplica reglas visuales.

### `adapters/storage`

Contrato mínimo para leer, guardar y limpiar `PlannerSelection`. Adaptador inicial para `localStorage`; la aplicación puede usar una implementación no persistente cuando la persistencia se desactive.

### `adapters/export`

Primero provee impresión con CSS `@media print`. Sólo añadir generador de imagen al aprobar requisitos de formato. Tanto pantalla como exportación consumen la misma planificación resuelta.

## 3. Límites entre componentes

* Presentación → funciones de aplicación → dominio.
* Aplicación → adaptadores a través de funciones pequeñas.
* Dominio no importa módulos de presentación ni APIs del navegador.
* Ningún componente accede directamente al catálogo por una ruta global; recibe datos o usa el módulo de carga acordado.
* La política de conflicto se implementa una vez en dominio y se explica en la interfaz con datos retornados por esa función.

## 4. Estado y actualización

La planificación seleccionada es la fuente de verdad. Calendario, conteo de grupos y filas de exportación se derivan de esa selección y del catálogo. Los filtros y paneles abiertos son estado de UI. Evitar estados duplicados que puedan quedar desincronizados.

