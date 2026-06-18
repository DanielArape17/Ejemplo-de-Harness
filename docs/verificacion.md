# Verificación — Cómo demostrar que el trabajo funciona

> Regla de oro: **el agente no dice "funciona", lo demuestra**.
> Toda feature termina con evidencia ejecutable, no con afirmaciones.

## Niveles de verificación

### Nivel 1 — Tests unitarios (obligatorio)

Toda función pública o componente clave en `backend/` o `frontend/` tiene al menos un test que:

1. Cubre el camino feliz.
2. Cubre al menos un camino de error si la función puede fallar.

Comando para backend:
```bash
cd backend && pnpm test
```
Comando para frontend:
```bash
cd frontend && pnpm test
```

### Nivel 2 — Test de integración (obligatorio para endpoints de API y vistas complejas)

Las features que añaden rutas al backend se verifican ejecutando llamadas reales contra un entorno de prueba (ej. usando `supertest`). Las features de UI (frontend en Next.js) deben contar con pruebas de integración adecuadas (ej. React Testing Library).

Ejemplo de test de endpoint:
```typescript
import request from 'supertest';
import app from '../src/app';

describe('POST /api/notes', () => {
  it('debería crear una nueva nota y devolver el id', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ title: 'hola', body: 'mundo' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
  });
});
```

### Nivel 3 — Smoke test manual (opcional pero recomendado)

Antes de cerrar la sesión, comprueba que el sistema funciona extremo a extremo:

```bash
# Ejemplo: probar un endpoint localmente
curl -X POST http://localhost:3000/api/notes -H "Content-Type: application/json" -d '{"title":"test", "body":"x"}'
```

## Anti-patrones (no hacer)

- ❌ "He añadido la ruta, debería funcionar." → falta test ejecutable.
- ❌ Test que solo verifica que la función no lanza excepción. → tiene que comprobar el resultado concreto (ej. un DTO o Status HTTP).
- ❌ `mock` completo de Mongoose en todas partes. → al menos los tests de integración deben conectarse a una DB en memoria.
- ❌ Marcar la feature como `done` sin pasar el validador final `.agents/init.ts`.

## Verificación final antes de cerrar

```bash
pnpm dlx tsx .agents/init.ts    # debe terminar con [OK] Entorno listo
```

Si el init script está rojo, **no** marques nada como `done`. Anota el bloqueo en `.agents/progress/current.md` con estado `blocked` en `.agents/feature_list.json`.
