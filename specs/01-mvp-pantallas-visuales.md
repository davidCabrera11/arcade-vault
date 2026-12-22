# SPEC 01 — MVP visual de Arcade Vault (todas las pantallas)

> **Status:** Implementado
> **Depends on:** Ninguna
> **Date:** 2026-11-20
> **Objective:** Portar a Next.js (App Router) las 5 pantallas de `references/templates/` (biblioteca, detalle, reproductor, auth, salón de la fama) como MVP solo visual, con datos mock y sin ningún juego real.

---

## Por qué existe esta spec

`references/templates/` contiene un prototipo SPA en React UMD + Babel (estado + hash JSON). El proyecto es Next.js 16 con App Router. Esta spec traduce el prototipo a rutas reales y componentes TypeScript, sin cambiar el diseño. El tema CSS y las fuentes ya fueron portados (`app/globals.css`, `app/layout.tsx`); esta spec no los vuelve a tocar salvo ajustes puntuales.

## Scope

**In:**

- Rutas App Router: `/` (biblioteca), `/juegos/[id]` (detalle), `/jugar/[id]` (reproductor), `/login` (auth), `/salon` (salón de la fama).
- Navbar (con menú móvil) y footer compartidos desde `app/layout.tsx`.
- Datos mock tipados en `lib/games.ts`: 8 juegos, categorías y `seededScores` (generador determinista).
- Sesión simulada en cliente: usuario en `localStorage` (`av_user`), modo invitado, cerrar sesión.
- Reproductor simulado: HUD, puntaje que sube solo, pausa, FIN, modal "Fin del juego", guardar puntuación en `localStorage` (`av_scores`).
- Biblioteca con búsqueda por nombre y filtro por categoría, con estado vacío.
- UI en español, números con formato `es-ES`.
- Responsive según el CSS existente (menú hamburguesa en móvil).

**Out of scope (para futuras specs):**

- Cualquier juego real (lógica, canvas, input de teclado/táctil).
- Backend, base de datos, autenticación real, OAuth con Google/GitHub (botones inertes).
- Mostrar en el salón o el detalle las puntuaciones guardadas en `av_scores` (se guardan, no se leen).
- Reescribir el CSS a Tailwind.
- Tests automatizados (no hay runner configurado).
- Contador de créditos funcional (queda como texto fijo `CRÉDITOS · 03`).

## Data model

```ts
// lib/games.ts
export type GameColor = "cyan" | "magenta" | "green" | "yellow";
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string;        // slug: "bloque-buster", "caida", "serpentina", "gloton",
                     // "invasores", "rocas", "ranaria", "duelo-pixel"
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string;     // clase CSS existente: "cover-bricks", "cover-tetro", ...
  color: GameColor;
  best: number;
  plays: string;     // ya formateado: "12.4K"
};

export type ScoreRow = { rank: number; name: string; score: number; date: string };

export const GAMES: Game[];
export const CATS: ["TODOS", ...Category[]];
export function seededScores(seed: number, count?: number): ScoreRow[];
```

```ts
// Persistencia (localStorage, solo cliente)
// av_user   → { name: string } | ausente      (nombre en mayúsculas, máx. 10 chars)
// av_scores → Array<{ game: string; score: number; name: string; at: number }>
```

Convenciones:

- Los contenidos de `GAMES` se copian literalmente de `references/templates/data.jsx`.
- Las semillas de `seededScores` se mantienen idénticas al template (`id.length * 17 + 3` en detalle, `id.length * 23 + 7` en salón) para que los rankings coincidan.
- Las páginas dinámicas con `id` inexistente devuelven `notFound()`.

## Implementation plan

1. Leer en `node_modules/next/dist/docs/` las guías de routing, `params` async, Client Components y `cacheComponents`. Anotar restricciones que afecten a `app/juegos/[id]` y al uso de `localStorage`. Sin cambios de código.
2. Crear `lib/games.ts` con tipos, `GAMES`, `CATS` y `seededScores`. Verificar: `npm run lint` y `npx tsc --noEmit` sin errores.
3. Crear `components/session-provider.tsx` (Client Component: contexto con `user`, `login`, `logout`; lee/escribe `av_user` con try/catch). Envolver `children` en `app/layout.tsx`.
4. Crear `components/nav.tsx` (logo, enlaces Biblioteca/Salón, créditos, botón sesión, hamburguesa + panel móvil con backdrop) y `components/footer.tsx`. Montarlos en `app/layout.tsx` con `<main className="av-main">`. Verificar: navbar y footer visibles en `/`.
5. Biblioteca: `components/game-card.tsx` (tilt 3D con mouse, enlace a `/juegos/[id]`), `components/library.tsx` (hero, búsqueda, chips, grid, estado vacío) y `app/page.tsx`. Verificar: filtrar por texto y categoría.
6. Detalle: `app/juegos/[id]/page.tsx` con portada, tags, descripción, stats, botones "Jugar ahora" / "Volver al Vault" y leaderboard top 10. `notFound()` si el id no existe.
7. Auth: `app/login/page.tsx` y `components/auth-form.tsx` (tabs entrar/crear cuenta, campo correo solo en "crear", invitado, botones sociales inertes). Al enviar: `login` + redirigir a `/`. Navbar muestra el nombre y permite cerrar sesión.
8. Salón: `app/salon/page.tsx` y `components/hall-of-fame.tsx` (tabs por juego, podio top 3, tabla, fila "Tu mejor marca" solo con sesión).
9. Reproductor: `app/jugar/[id]/page.tsx` y `components/game-player.tsx` (HUD, intervalo de puntaje, pausa, FIN, modal con input de iniciales, guardar en `av_scores`, jugar de nuevo, volver). Salir limpia el intervalo.
10. Pulido: revisar `metadata` por ruta (títulos), `npm run lint` y `npm run build` sin errores; eliminar el scaffold sobrante de `app/page.tsx`.

## Acceptance criteria

- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] `/` muestra 8 tarjetas de juego con portada, categoría, mejor puntuación y botón JUGAR.
- [ ] Escribir "caída" en el buscador deja solo la tarjeta CAÍDA.
- [ ] Elegir el chip PUZZLE muestra solo CAÍDA; una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Clic en una tarjeta navega a `/juegos/<id>` y la URL cambia.
- [ ] `/juegos/<id>` muestra título, descripción larga, 3 stats y 10 filas de puntuaciones con #01–#03 resaltadas.
- [ ] `/juegos/no-existe` muestra la página 404 de Next.
- [ ] "JUGAR AHORA" navega a `/jugar/<id>` y "VOLVER AL VAULT" a `/`.
- [ ] En `/jugar/<id>` el puntaje aumenta cada ~220 ms; PAUSA lo detiene y muestra el overlay "EN PAUSA"; REANUDAR lo retoma.
- [ ] FIN abre el modal con la puntuación final; GUARDAR PUNTUACIÓN muestra "PUNTUACIÓN GUARDADA_" y agrega una entrada a `localStorage.av_scores`.
- [ ] JUGAR DE NUEVO reinicia puntaje, vidas y nivel; SALIR navega a `/juegos/<id>`.
- [ ] En `/login`, el tab "CREAR CUENTA" muestra el campo de correo y el tab "INICIAR SESIÓN" lo oculta.
- [ ] Enviar el formulario con usuario `kai` guarda `av_user = {"name":"KAI"}` y redirige a `/`; la navbar muestra `KAI ▾`.
- [ ] Con sesión, clic en el nombre cierra sesión y la navbar vuelve a mostrar "Iniciar Sesión".
- [ ] "JUGAR COMO INVITADO" redirige a `/` sin `av_user`.
- [ ] Recargar la página conserva la sesión.
- [ ] `/salon` muestra tabs de 8 juegos, podio con 3 posiciones y tabla de 12 filas; cambiar de tab cambia los datos.
- [ ] En `/salon` la fila "TU MEJOR MARCA" aparece solo con sesión iniciada.
- [ ] En ancho < 768 px los enlaces de la navbar se ocultan y la hamburguesa abre el panel móvil.
- [ ] Ninguna pantalla produce errores de hidratación ni errores en consola.

## Decisiones

- **Sí:** rutas reales del App Router. URLs compartibles, prefetch y SSR; el hash JSON del template es un patrón de SPA.
- **No:** copiar el SPA con un único componente `App`. Pierde las ventajas de Next.
- **Sí:** reutilizar `app/globals.css` ya portado, conservando las clases del template. Máxima fidelidad visual con esfuerzo mínimo.
- **No:** reescribir a Tailwind. Más trabajo y riesgo de divergir del diseño.
- **Sí:** sesión mock en `localStorage` como el template. Permite ver los estados con/sin sesión sin backend.
- **No:** auth real u OAuth. Requiere backend y va en otra spec.
- **Sí:** reproductor con simulación de puntaje. Permite ver HUD, pausa y modal de guardado sin implementar juegos.
- **Sí:** guardar `av_scores` aunque nadie lo lea todavía. Deja listo el flujo para la spec que implemente el ranking real.
- **Sí:** datos mock en `lib/games.ts` tipado. Un único origen para biblioteca, detalle y salón.
- **Sí:** la UI se mantiene en español, igual que los textos del template.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` obliga a tratar `params` y APIs dinámicas de forma distinta a lo habitual | Paso 1 lee la documentación antes de escribir código; si hace falta, `<Suspense>` o `generateStaticParams` para `/juegos/[id]` y `/jugar/[id]`. |
| Leer `localStorage` en el primer render causa errores de hidratación | `SessionProvider` lee `av_user` en un `useEffect`; hasta entonces la navbar renderiza el estado "sin sesión". |
| `localStorage` bloqueado (modo privado) | Todas las lecturas y escrituras van en `try/catch`; la app funciona sin persistir. |
| El `id` de la URL no existe | `notFound()` en detalle y reproductor. |
| El intervalo del reproductor sigue corriendo al salir | Limpiar el intervalo en el cleanup del `useEffect`. |

## Qué **no** está en esta spec

- Ningún juego jugable (lógica, canvas, controles).
- Backend, base de datos o auth real; OAuth con Google/GitHub.
- Lectura de `av_scores` para ranking, y ranking global real.
- Reescritura del CSS a Tailwind.
- Tests automatizados.
- Créditos funcionales.

Cada punto, si se aborda, va en su propia spec.
