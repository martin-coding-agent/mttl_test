# Reglas de código

## TypeScript

- Modo `strict: true` siempre. Sin excepciones.
- `any` prohibido. Si es inevitable, comentario en la misma línea con `// reason:`.
- Preferir `type` sobre `interface` para objetos de datos.
- No usar `as` para castear a un tipo más específico sin validación previa.
- Imports: relativos dentro del mismo módulo; `@/` para imports desde la raíz del proyecto.

## Next.js / Backend

- Route Handlers en `app/api/*/route.ts` — solo reciben Request, llaman a `lib/`, devuelven Response.
- Lógica de DB: solo en `lib/db.ts`. Nunca queries SQLite en route handlers directamente.
- Lectura de JSON de tests: solo desde `lib/tests.ts`.
- Si un route handler supera ~80 líneas, extraer la lógica a una función en `lib/`.
- Errores: `return NextResponse.json({ error: '...' }, { status: 4xx })` — no `throw`.

## React / Frontend

- Componentes funcionales siempre. Sin class components.
- Hooks para lógica (fetch, estado, efectos). Componentes solo para presentación.
- Un componente por archivo. Nombre del archivo = nombre del componente.
- Organización: `components/renderers/` para los renderers; `components/ui/` para primitivas compartidas.
- Estado local con `useState`. Sin gestión de estado global (la app es demasiado simple para Zustand).
- No usar `useEffect` para fetch en Server Components — usar `async/await` directamente.

## Renderers (AbstractRenderer, NumericalRenderer, VerbalRenderer)

- Reciben solo props tipados — nunca `any` ni el objeto `question` entero sin tipar.
- Solo renderizan el estímulo — nunca el texto de la pregunta ni las opciones.
- `AbstractRenderer`: SVG puro, sin `<img>`, sin `<canvas>`.
- `NumericalRenderer`: condicional en `stimulus.kind`, cada rama claramente separada.

## Nombrado

- Archivos: `kebab-case.tsx/.ts` (ej: `abstract-renderer.tsx`, `db.ts`)
- Componentes React: `PascalCase` (ej: `AbstractRenderer`)
- Tipos y interfaces: `PascalCase`
- Variables y funciones: `camelCase`
- Constantes globales: `UPPER_SNAKE_CASE`
- Directorios: `kebab-case`

## Formato

- 2 espacios de indentación
- Comillas simples en TS/JS
- Punto y coma obligatorio
- Trailing comma en objetos y arrays multilínea
