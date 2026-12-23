# Arquitectura del sistema

## 1. Objetivo

Definir una arquitectura pequeña para el MVP descrito en el SDD: una aplicación web que lee una oferta empaquetada, permite seleccionar grupos, valida cruces localmente y exporta una propuesta de horario.

## 2. Decisión arquitectónica

Usar una **Single Page Application estática** con React, TypeScript y Vite. El catálogo se publica como datos JSON junto con el frontend. La planificación se mantiene en el estado de la aplicación y, si la persistencia se incluye en el MVP, se guarda en `localStorage` del navegador. No hay API propia ni base de datos remota.

```mermaid
flowchart LR
  User["Estudiante"] --> UI["Interfaz React"]
  UI --> App["Casos de uso"]
  App --> Domain["Dominio y validación"]
  App --> Catalog["Catálogo JSON"]
  App --> Store["Almacenamiento local"]
  UI --> Export["Adaptador de exportación"]
  Export --> Browser["Impresión / descarga del navegador"]
```

## 3. Capas y responsabilidades

### 3.1. Presentación

Componentes y páginas React. Muestran la oferta, el resumen de selección, errores de conflicto, el calendario y las acciones de exportación. Gestionan interacción y estado de vista, pero no contienen la regla de comparación de horarios.

### 3.2. Aplicación

Funciones que coordinan acciones de usuario: cargar oferta, añadir o quitar grupo, restaurar planificación y preparar exportación. Verifican reglas de selección y llaman a dominio o adaptadores. No contienen detalles de CSS ni acceden directamente a `localStorage` desde componentes.

### 3.3. Dominio

Tipos de periodo, carrera, materia, grupo, sesión y planificación. Incluye funciones puras para validar datos y detectar conflictos. No depende de React, Vite ni APIs del navegador.

### 3.4. Adaptadores

Lectura del catálogo, persistencia local y exportación/impresión. Cada adaptador es pequeño y sustituible por su interfaz de función. La sustitución futura por un backend no se construye ahora.

## 4. Flujo de datos

1. Vite sirve los archivos estáticos y la aplicación carga el catálogo JSON.
2. La capa de aplicación valida el catálogo al cargar y entrega datos listos para filtrar.
3. La interfaz presenta opciones y envía acciones de añadir/quitar grupo.
4. La capa de aplicación solicita al dominio que valide unicidad de materia y cruces de sesión.
5. Si la operación es válida, actualiza la planificación en memoria y el adaptador local, si está habilitado.
6. La interfaz refleja el nuevo horario y el resumen.
7. La exportación usa una vista imprimible de la misma planificación validada.

## 5. Estructura de carpetas sugerida

```text
src/
  app/                 # composición de aplicación y rutas simples, si hacen falta
  domain/              # tipos y reglas puras
  application/         # casos de uso y coordinación
  adapters/
    catalog/           # catálogo JSON y lectura/validación
    storage/           # persistencia local
    export/            # impresión/PDF y, si se aprueba, imagen
  features/
    catalog/           # exploración, búsqueda y selección de grupos
    schedule/          # calendario y resumen de planificación
  shared/              # sólo UI realmente compartida
  styles/              # tokens y estilos globales/responsive
public/data/           # archivos JSON de oferta publicados
```

La estructura es una guía, no una obligación de crear todas las carpetas desde el primer commit. Si el MVP es pequeño, se deben crear módulos sólo cuando aparezca su responsabilidad.

## 6. Estado de la interfaz

Mantener una única planificación fuente de verdad en memoria:

* `catalog`: oferta validada de periodo/carrera.
* `selectedGroupIds`: grupos seleccionados de la planificación actual.
* `filters`: consulta y filtros de la pantalla.
* `validationMessage`: resultado actual de una acción inválida, sin duplicar un estado derivable de la selección.

La lista de sesiones del calendario se deriva de `selectedGroupIds` y el catálogo. No guardar por separado datos que pueden derivarse de esas fuentes.

## 7. Responsive design

En escritorio, usar vista semanal con columnas por día y eje vertical por hora. En móvil, ofrecer una agenda por día o un selector de día con desplazamiento vertical; el detalle de la materia debe seguir siendo accesible. Mantener botones de selección cerca del detalle del grupo. La vista imprimible puede tener una composición distinta a la pantalla.

## 8. Seguridad y privacidad

El MVP no gestiona identidad ni envía horarios personales a un servidor. `localStorage` sólo contiene los IDs necesarios para recuperar la planificación. No almacenar nombre, correo, teléfono ni otros datos personales. Publicar los archivos JSON como contenido público, sin secretos.

## 9. Límites y evolución

La arquitectura puede crecer si se aprueba un panel para editar catálogo o sincronizar planes. En ese momento se definirían API, persistencia remota, autenticación si es necesaria y reglas de acceso. Ninguno de esos elementos forma parte de esta arquitectura MVP.

