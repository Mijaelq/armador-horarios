# Modelo de dominio y datos

## 1. Entidades

| Entidad | Campos necesarios | Notas |
| --- | --- | --- |
| Periodo | `id`, `name`, `updatedAt` | `updatedAt` puede ser fecha de publicación de datos. |
| Carrera | `id`, `name`, `periodId` | Puede extenderse con código sólo si la fuente lo ofrece. |
| Materia | `id`, `code`, `name`, `careerId` | El ID debe ser estable dentro del catálogo. |
| Grupo | `id`, `subjectId`, `label`, `sessions[]` | Turno, modalidad, docente y aula son opcionales. |
| Sesión | `day`, `start`, `end` | Horas ISO local `HH:mm`; día normalizado. |
| Planificación | `periodId`, `careerId`, `selectedGroupIds[]` | Persistencia local, no identidad de usuario. |

## 2. Modelo TypeScript conceptual

```ts
type Day = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

interface Session {
  day: Day;
  start: string; // HH:mm
  end: string;   // HH:mm
}

interface Group {
  id: string;
  subjectId: string;
  label: string;
  sessions: Session[];
  modality?: string;
  instructor?: string;
  room?: string;
}

interface Subject {
  id: string;
  code: string;
  name: string;
  careerId: string;
  groups: Group[];
}

interface Career {
  id: string;
  name: string;
  periodId: string;
  subjects: Subject[];
}

interface Period {
  id: string;
  name: string;
  updatedAt: string;
  careers: Career[];
}

interface PlannerSelection {
  version: 1;
  periodId: string;
  careerId: string;
  selectedGroupIds: string[];
}
```

Los tipos son orientativos; se deben ajustar al catálogo real. No duplicar grupos dentro del estado de selección: guardar IDs y resolverlos contra el catálogo.

## 3. Reglas de validación

### 3.1. Validación de sesión

* El día debe estar dentro de los valores admitidos.
* `start` y `end` deben parsearse como horas válidas `HH:mm`.
* Para el MVP, `start < end`; sesiones nocturnas que crucen medianoche requieren regla explícita y no se interpretan automáticamente.
* Sesiones sin día o intervalo completo se marcan como inválidas para comprobación de cruces.

### 3.2. Detección de cruce

Convertir `HH:mm` a minutos desde medianoche y comparar sesiones únicamente si comparten día:

```text
overlap(a, b) = a.start < b.end AND b.start < a.end
```

Así, una sesión que termina a las 10:00 y otra que comienza a las 10:00 no se cruza. El resultado debe incluir las dos materias/grupos, el día y el intervalo de intersección para mostrar un mensaje útil.

### 3.3. Selección de grupo

1. Rechazar IDs que no existan en el catálogo activo.
2. Rechazar un grupo inválido o sin horarios verificables, salvo que el cliente apruebe una forma de selección con advertencia.
3. Rechazar por defecto más de un grupo de la misma materia.
4. Comparar todas las sesiones entrantes con todas las sesiones elegidas.
5. Añadir sólo si no hay conflictos. La regla de una sección por materia y la política de rechazo se mantienen pendientes de aprobación.

## 4. Persistencia local

Clave sugerida: `schedule-planner:v1`. Valor: `PlannerSelection` serializado. Al leer, validar forma, versión e IDs contra el catálogo actual. Si un grupo desapareció o cambió, ignorar esa selección y mostrar un mensaje; no confiar en datos guardados sin validarlos.

La acción “Limpiar planificación” elimina la clave. No guardar horarios calculados: se derivan del catálogo actualizado y los IDs seleccionados.

## 5. Datos del catálogo

* Mantener IDs estables y únicos para periodo, carrera, materia y grupo.
* Normalizar días y horas durante preparación/publicación del catálogo.
* Conservar metadatos opcionales sólo cuando los proporcione la fuente.
* Incluir fecha de actualización y periodo de vigencia.
* Validar el JSON antes de publicarlo y no tratar el contenido de texto libre como intervalo computable.

