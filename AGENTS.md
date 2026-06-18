# AGENTS.md — Mapa de navegación para el ecosistema Know-Z

> Este archivo es el **punto de entrada** para cualquier agente que trabaje en este
> repositorio. NO es una biblia de reglas: es un **mapa**. Lee solo lo que
> necesites cuando lo necesites (divulgación progresiva), guiándote por los `tags` de tu tarea.

---

## 1. Antes de empezar (Obligatorio)

1. **Líder/Orquestador:** Evalúa el proyecto y decide a quién delegar. Nadie actúa sin la orden del Líder.
2. **Si vas a escribir código (Implementador/QA):** Ejecuta `.agents/init.ts` (o el validador correspondiente) y verifica que compila sin errores. Si falla antes de que empieces, **detente** y reporta el bloqueo.
3. Lee `.agents/progress/current.md` para entender en qué estado quedó la última sesión.

## 2. Mapa del Monorepo

| Archivo / Carpeta | Qué contiene | Cuándo leerlo |
| :--- | :--- | :--- |
| `.agents/feature_list.json` | Lista de tareas atómicas con estado (`pending`, `in_progress`, `done`) | Siempre, al empezar una iteración. |
| `.agents/progress/current.md` | Estado de la sesión actual y bloqueos. | Siempre, al empezar o al bloquearse. |
| `.agents/progress/review.md` | Veredicto y correcciones solicitadas por el QA. | Si el QA rechaza una implementación. |
| `.agents/progress/history.md`| Bitácora *append-only* de sesiones anteriores. | Si necesitas contexto histórico del sprint. |
| `iaThinking/` | ROADMAP macro, filosofía de diseño ("Zero Noise UX") y reglas de negocio del ante-proyecto. | **Planner:** Siempre. **Implementador:** Solo al requerir contexto profundo. |
| `backend/models/` & `backend/routes/`| Código fuente de la API (Node.js, Express, Mongoose). | **Implementador/QA:** Si la tarea tiene el tag `[backend]` o `[database]`. |
| `frontend/` | Interfaz de usuario (Next.js 16, Tailwind 4). | **Implementador/QA:** Si la tarea tiene el tag `[frontend]`. |

## 3. Reglas Duras (No Negociables)

- **GESTOR DE PAQUETES EXCLUSIVO:** Utiliza SIEMPRE y ÚNICAMENTE `pnpm` para instalar dependencias, ejecutar scripts o cualquier tarea de Node. Tienes estrictamente prohibido usar `npm`, `npx`, `yarn` o similares. (Si necesitas ejecutar un paquete sin instalarlo, usa `pnpm dlx` en lugar de `npx`).
- **Foco por Etiquetas (Aislamiento Bidireccional):** Nunca cruces los límites de los `tags` asignados a tu tarea. Un cambio en `[frontend]` no autoriza tocar `backend/`, y viceversa.
- **Filosofía de Diseño:** Todo desarrollo visual debe respetar el sistema de Tailwind 4 (usando variables CSS para soportar Dark Mode) y elementos UI/UX definidos (ej. Bento grids o Glassmorphism) documentados en `iaThinking/`.
- **Cero Código Huérfano:** El tipado estricto en TypeScript es obligatorio. Se prohíbe el uso de `any`.
- **Teléfono Descompuesto:** Los agentes NUNCA se pasan código fuente o largos reportes a través del chat del Orquestador. Todo resultado se escribe en la carpeta `.agents/progress/` y solo se devuelve una línea de estado (`done -> ...`, `APPROVED -> ...`, etc.).

## 4. Ciclo de Vida de una Tarea (Lifecycle)

El trabajo fluye estrictamente en este orden:

1. **Planificación:** El Planner lee el ROADMAP y llena `feature_list.json`. **El Planner NO debe incluir `commit` ni `git` en los criterios de aceptación ni en la descripción de las features** — los commits los hace el humano.
2. **Asignación:** El Implementador toma la tarea de menor `id` con status `pending`, cambia a `in_progress`, y anota su plan en `current.md`.
3. **Desarrollo:** El Implementador escribe el código, los tests, y verifica que `.agents/init.ts` termine en verde.
4. **Pausa para Auditoría:** El Implementador **NO hace commit**. **NO marca la tarea como `done`**. Actualiza `current.md` con el resultado y notifica al Líder pidiendo revisión. **El humano (usuario) es el único que ejecuta `git commit` y `git push`.**
5. **Evaluación (QA):** El QA lee los cambios en el árbol de trabajo (sin commitear), ejecuta los tests y emite su veredicto en `review.md`.
6. **Cierre/Corrección:** - Si es `APPROVED`, el humano revisa los cambios, hace el commit, y luego el Líder marca como `done` y se limpia `current.md`.
   - Si es `CHANGES_REQUESTED`, el Implementador debe corregir los errores listados. **El commit de la corrección también lo hace el humano.**

## 5. Cierre de sesión (Limpieza de Entorno)

Antes de emitir tu mensaje final de éxito (`done ->` o `APPROVED ->`), debes cumplir este checklist de limpieza:

1. **Verificación final:** Ejecuta `.agents/init.ts` y asegúrate de que tanto el frontend como el backend terminan en verde.
2. **Limpieza de código:** Elimina cualquier `console.log()` de depuración, comentarios de código muerto o `TODOs` sin contexto. No dejes archivos temporales.
3. **Gestión de la bitácora:** Si la tarea es finalizada o aprobada, asegúrate de mover el resumen de la tarea desde `progress/current.md` hacia el final de `progress/history.md`.
4. **Reinicio del espacio:** Vacía `progress/current.md` dejando solo la plantilla base, listo para que el próximo agente lo utilice sin arrastrar basura de la sesión anterior.

## 6. Si te bloqueas

- Relee la sección relevante en la carpeta `iaThinking/`. Si tu duda es sobre la estructura de un dato, revisa los modelos en `backend/models/` para entender el esquema original, pero **nunca** adivines ni asumas.
- **NUNCA INVENTES:** Si una herramienta no hace lo que esperas, si te topas con un error extraño de TypeScript, o si sientes que estás "pensando demasiado" o dando vueltas en círculo probando cosas sin éxito, **PARA INMEDIATAMENTE**.
- No intentes crear *workarounds* (parches sucios) para forzar que algo funcione. 
- Documenta el error detalladamente y tus dudas exactas en `progress/current.md`, detén cualquier cambio en el código fuente, y emite el comando `blocked ->` para detener la sesión y pedirme ayuda. Yo entraré a destrabar el problema.