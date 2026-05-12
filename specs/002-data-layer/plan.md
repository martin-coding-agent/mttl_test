# Plan: SPEC-002 Data Layer

## Pasos

1. Crear `db/schema.sql` con el schema completo (ver data-model.md)
2. Crear `lib/db.ts`:
   - Importar `better-sqlite3`
   - Instancia singleton (module-level, se reutiliza entre requests en Next.js)
   - Aplicar schema al crear la instancia
   - Exportar todas las funciones de query listadas en spec.md
3. Crear `lib/tests.ts`:
   - Función `syncTests()` que escanea `tests/` con `fs.readdirSync`
   - Para cada JSON: parsear, validar `id` + `type`, hacer upsert en `tests`
   - Exportar `getTestFile(testId): TestFile` para que las routes carguen preguntas

## Archivos a crear

- `db/schema.sql`
- `lib/db.ts`
- `lib/tests.ts`

## Riesgos

- **SQLite en Next.js App Router**: `better-sqlite3` es síncrono. En route handlers esto está bien (no bloquea el event loop de Node, SQLite es local). No usar en Server Components directamente si hay muchas peticiones concurrentes — el singleton lo mitiga.
- **`syncTests()` al arrancar**: en Next.js no hay un hook de "app startup" oficial. La solución es llamar a `syncTests()` en `lib/db.ts` al inicializar el singleton, de modo que la primera petición a cualquier route lo dispara. Esto es aceptable para una app local.
- **Ruta de `app.db`**: usar `path.join(process.cwd(), 'app.db')` para que funcione tanto en dev como en build.

## Estimación

Complejidad media. ~1h. La parte más cuidadosa es el cálculo del score (comparar `answers` del intento con `correct` de cada pregunta del JSON).
