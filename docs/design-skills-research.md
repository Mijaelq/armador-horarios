# Investigación breve: diseño menos genérico (anti AI slop)

Fecha: 2026-12-29. Se revisaron las fuentes originales de los siguientes proyectos; no se instalaron ni ejecutaron scripts de terceros.

| Skill | Uso recomendado | Fuente |
| --- | --- | --- |
| Impeccable | Primera opción para refinar un producto existente: `critique`, `audit`, `layout`, `distill`, `polish`, `adapt`. Separar diagnóstico de cambios. | [Repositorio y skill](https://github.com/pbakaus/impeccable) |
| Frontend Design (Anthropic) | Definir dirección visual específica y evitar composición genérica; útil al repensar una interfaz, menos como auditor de accesibilidad. | [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) |
| Web Design Guidelines (Vercel) | Auditoría de UX, accesibilidad y código UI. Usar como verificación después del refinamiento. | [SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) |

## Recomendación para el armador

No acumular skills de diseño ni aplicar todas simultáneamente. Proponer Impeccable para crítica y refinamiento, Vercel para auditoría independiente y Frontend Design sólo si se necesita un rediseño mayor. Revisar el contenido de cualquier skill antes de instalarla y fijar su versión para reproducibilidad.

La aplicación es una herramienta académica, no una landing comercial. Debe parecer una agenda institucional contemporánea: tipografía legible, densidad informativa equilibrada, jerarquía basada en fecha y materia, fondos sobrios y un solo color de acción. Evitar tarjetas anidadas innecesarias, sombras decorativas, chips repetidos, gradientes de moda, exceso de esquinas redondeadas y textos promocionales. No introducir fotografías o ilustraciones que distraigan de horarios.

Flujo de trabajo recomendado:
1. Auditar la interfaz actual (escritorio y móvil) y priorizar problemas reales de uso.
2. Definir tokens de diseño y reglas comunes; preservar el comportamiento existente.
3. Simplificar módulos, filtros, selección y agenda; revisar estados vacíos, errores y conflictos.
4. Comprobar contraste, foco visible, lecturas largas, navegación con teclado, reflow en 320–390 px y PDF.
5. Comparar visualmente antes/después y validar con el cliente.

El avance de programación semestral sigue una estructura cronológica con una sola superficie, separadores, controles nativos y sin decoración superflua. El rediseño global se mantiene como tarea distinta y posterior a la confirmación de alcance.
