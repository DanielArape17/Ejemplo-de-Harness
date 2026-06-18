# Arquitectura — Qué significa "hacer un buen trabajo"

> Este documento define el estándar técnico de Know-Z.
> Los agentes evalúan el código contra estas reglas.
> Si una regla no aparece aquí, no es obligatoria.

## Principios

1. **Capas claras**

   * `frontend/` → Next.js (UI y UX)
   * `backend/` → Node.js/Express (lógica de negocio)
   * `MongoDB` → persistencia

   No introducir nuevas capas sin justificación en `feature_list.json`.
   Si una nueva capa es aprobada, este documento debe actualizarse.

2. **Responsabilidad única**

   * Frontend presenta.
   * Backend decide.
   * Base de datos almacena.

3. **Interfaces como contrato**

   * Todo intercambio Frontend ↔ Backend usa tipos compartidos en `shared/`.
   * El Frontend nunca asume manualmente la forma de una respuesta API.

4. **TypeScript obligatorio**

   * Todo código nuevo debe estar tipado.
   * Evitar `any` salvo justificación explícita.

5. **Errores explícitos**

   * Usar excepciones o errores tipados.
   * No ocultar errores devolviendo `null`, `undefined` o valores ambiguos.

6. **Fuente única de verdad**

   * MongoDB es la única fuente de verdad persistente.

7. **Logs centralizados**

   * Prohibido `console.log`, `console.warn` y `console.error`.
   * Utilizar únicamente el logger oficial.

8. **Zero Noise UX**

   * Toda interfaz debe minimizar carga cognitiva.
   * Si un elemento no aporta valor, debe eliminarse.

---

## Flujo de Datos

```text
Usuario
 → Frontend
 → Route
 → Controller
 → Service
 → Model
 → MongoDB
```

Prohibido:

```text
Frontend → MongoDB
Frontend → Proveedor IA
Route → MongoDB
Controller → MongoDB
```

---

## Estructura Oficial

```text
backend/
├── routes/
├── controllers/
├── services/
├── middleware/
├── models/

frontend/
├── app/
├── components/
├── hooks/
├── services/
├── lib/

shared/
```

---

## Base de Datos

Todos los modelos persistentes deben soportar:

```ts
timestamps: true
```

Soft delete cuando aplique:

```ts
deleted
deletedAt
deletedBy
```

Si una operación modifica múltiples colecciones debe usar transacciones.

---

## Integraciones IA

Flujo obligatorio:

```text
Frontend
 → Backend Service
 → Proveedor IA
```

Nunca llamar modelos IA directamente desde Frontend.

---

## Calidad

Toda feature debe pasar:

```bash
pnpm run lint
pnpm run build
pnpm test
```

Si falla cualquiera:

```text
feature = blocked
```

---

## Regla Suprema

Una feature solo puede modificar las capas indicadas por sus tags.

Ejemplos:

```json
["frontend"]
["backend"]
["database"]
["frontend","backend"]
```

Si la implementación requiere modificar una capa no incluida:

```text
blocked
```

y debe regresar al Planner.