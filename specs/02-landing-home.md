# SPEC 02 — Landing de inicio y navegación actualizada

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-22
> **Objective:** Portar la landing de `references/templates/home-about/home.jsx` a la ruta `/`, mover la biblioteca a `/juegos` y actualizar la navegación.

---

## Por qué existe esta spec

La SPEC 01 puso la biblioteca en `/`. El nuevo template agrega una landing que debe ser la entrada del sitio. Eso obliga a mover la biblioteca y a corregir todos los enlaces que apuntaban a `/`.

La carpeta `references/templates/home-about/` también trae `about.jsx`. Esa pantalla queda fuera por decisión del usuario.

## Scope

**In:**

- Landing en `/` con las 7 secciones de `home.jsx`: hero, por qué, juegos disponibles, estadísticas, actividad, precios y CTA final.
- Siluetas flotantes del hero e iconos pixel (SVG) de las 4 tarjetas de características.
- Animación de aparición al hacer scroll (`.reveal`) con `IntersectionObserver`.
- Biblioteca movida de `/` a `/juegos`, sin cambios visuales.
- Navbar y panel móvil con el enlace nuevo "Inicio" (`/`). "Biblioteca" pasa a apuntar a `/juegos`.
- Enlaces a `/` de detalle, reproductor y salón actualizados a `/juegos`.
- Login e ingreso como invitado redirigen a `/juegos`.
- `/login?tab=crear` abre el formulario en el tab "CREAR CUENTA".
- CSS de la landing, la actividad y los precios agregado a `app/globals.css`.

**Out of scope (para futuras specs):**

- Pantalla "Acerca de" y formulario de contacto (`about.jsx`), con su CSS y su enlace en el nav.
- CSS del gamepad (`.gp*`, `.score-pop`) presente en el `styles.css` del template. `home.jsx` no lo usa.
- Datos reales en "Últimas puntuaciones" y "Top jugadores · hoy".
- Adaptar los botones de la landing cuando hay sesión iniciada.
- Redirección de URLs antiguas. `/` sigue existiendo y ahora muestra la landing.
- Tests automatizados.

## Data model

No hay persistencia nueva. Se agregan datos mock de la landing en un archivo tipado:

```ts
// lib/home.ts
import type { GameColor } from "@/lib/games";

export type FeatureIconKind = "GAMEPAD" | "FREE" | "TROPHY" | "ROCKET";

export type Feature = {
  icon: FeatureIconKind;
  title: string;
  desc: string;
  color: GameColor;
};

export type RecentScore = {
  player: string;
  game: string;
  score: number;
  ago: string;       // texto fijo: "hace 2 min"
  color: GameColor;
};

export type TopPlayer = { rank: number; player: string; score: number };

export type FaqItem = { question: string; answer: string };

export const FEATURES: Feature[];           // 4 elementos
export const RECENT_SCORES: RecentScore[];  // 7 elementos
export const TOP_PLAYERS: TopPlayer[];      // 5 elementos
export const PLAN_PERKS: string[];          // 6 elementos
export const FAQ: FaqItem[];                // 3 elementos
```

Convenciones:

- Los textos y números se copian literalmente de `home.jsx`.
- Única excepción: la estadística "12+ JUEGOS" muestra `GAMES.length` de `lib/games.ts` (hoy, `8`).
- "Juegos disponibles ahora" usa `GAMES.slice(0, 6)`.
- Los puntajes usan formato `es-ES`, igual que en la SPEC 01.

Rutas resultantes:

| Ruta | Pantalla |
| --- | --- |
| `/` | Landing (nueva) |
| `/juegos` | Biblioteca (antes en `/`) |
| `/juegos/[id]` | Detalle (sin cambio de ruta) |
| `/jugar/[id]` | Reproductor (sin cambio de ruta) |
| `/login` | Auth. Acepta `?tab=crear` |
| `/salon` | Salón de la fama (sin cambio de ruta) |

## Implementation plan

1. Leer en `node_modules/next/dist/docs/` las guías de `page` (`searchParams`), `Suspense` con `cacheComponents` y `Link`. Sin cambios de código.
2. Crear `app/juegos/page.tsx`, que renderiza `<Library />` con `metadata` de título "Biblioteca". `app/page.tsx` sigue mostrando la biblioteca de forma temporal. Verificar: `/juegos` muestra las 8 tarjetas.
3. Apuntar a `/juegos` los enlaces a `/` de `app/juegos/[id]/page.tsx`, `components/game-player.tsx` y `components/hall-of-fame.tsx`. Hacer lo mismo con los dos `router.push("/")` de `components/auth-form.tsx`.
4. Actualizar `components/nav.tsx`: agregar "Inicio" (`/`) antes de "Biblioteca" (`/juegos`) en la barra y en el panel móvil. "Inicio" está activo solo si `pathname === "/"`. "Biblioteca" está activo en `/juegos*` y `/jugar*`. El logo sigue apuntando a `/`.
5. Agregar a `components/auth-form.tsx` la prop `initialTab: "in" | "up"`. En `app/login/page.tsx`, leer `searchParams` dentro de `<Suspense>` y pasar `"up"` cuando `tab` es `crear`, o `"in"` en cualquier otro caso. Usar `key={initialTab}` en `AuthForm`. Verificar: `/login` y `/login?tab=crear` abren tabs distintos.
6. Copiar a `app/globals.css` los bloques de `references/templates/home-about/styles.css` que usa la landing: "HOME PAGE" (incluye `.reveal`), "ACTIVITY" y "PRICING". No copiar "ABOUT PAGE" ni "GAMEPAD". Verificar: las pantallas existentes no cambian.
7. Crear `lib/home.ts` con los tipos y datos del modelo. Verificar: `npx tsc --noEmit` sin errores.
8. Crear `components/reveal.tsx` (Client Component). Envuelve una sección, observa su propio nodo con `threshold: 0.12`, agrega la clase `in` una sola vez y desconecta el observer al desmontar.
9. Crear `components/home/floating-silhouettes.tsx` (8 siluetas) y `components/home/feature-icon.tsx` (4 iconos) con los SVG del template.
10. Crear `components/home/hero.tsx` y `components/home/features.tsx`. Reemplazar el contenido de `app/page.tsx` por la landing con estas dos secciones. Verificar: `/` muestra el hero y las 4 tarjetas.
11. Crear `components/home/games-preview.tsx` (6 mini tarjetas como `<Link>` a `/juegos/<id>`) y `components/home/stats.tsx`. Montarlos en `app/page.tsx`.
12. Crear `components/home/activity.tsx` (últimas puntuaciones y top jugadores). Montarlo en `app/page.tsx`.
13. Crear `components/home/pricing.tsx` (plan único y FAQ) y `components/home/final-cta.tsx`. Montarlos en `app/page.tsx`.

Destinos de los botones de la landing:

| Botón | Destino |
| --- | --- |
| EXPLORAR JUEGOS | `/juegos` |
| CREAR CUENTA | `/login?tab=crear` |
| Mini tarjeta de juego | `/juegos/<id>` |
| VER TODOS LOS JUEGOS → | `/juegos` |
| VER SALÓN → | `/salon` |
| EMPEZAR GRATIS → | `/login?tab=crear` |
| INSERTAR MONEDA → | `/juegos` |

## Acceptance criteria

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] `/` muestra las 7 secciones en este orden: hero, por qué, juegos disponibles, estadísticas, actividad, precios, CTA final.
- [ ] El hero muestra el título "EL ARCADE CLÁSICO ESTÁ DE VUELTA" y 8 siluetas flotantes.
- [ ] "¿POR QUÉ ARCADE VAULT?" muestra 4 tarjetas, cada una con su icono pixel.
- [ ] "JUEGOS DISPONIBLES AHORA" muestra 6 mini tarjetas; clic en CAÍDA navega a `/juegos/caida`.
- [ ] La estadística de juegos muestra `8`, igual a `GAMES.length`.
- [ ] "ACTIVIDAD EN VIVO" muestra 7 puntuaciones recientes y 5 jugadores en el top.
- [ ] "PRECIOS" muestra un plan de `$0` con 6 beneficios y 3 preguntas frecuentes.
- [ ] Cada botón de la landing navega al destino de la tabla anterior.
- [ ] Las secciones debajo del hero aparecen al hacer scroll y no vuelven a ocultarse al subir.
- [ ] `/juegos` muestra la biblioteca con 8 tarjetas, búsqueda y filtros funcionando.
- [ ] La navbar y el panel móvil muestran "Inicio", "Biblioteca" y "Salón de la Fama", en ese orden.
- [ ] Ni la navbar ni el panel móvil muestran "Acerca de".
- [ ] En `/` solo "Inicio" está activo. En `/juegos`, `/juegos/caida` y `/jugar/caida` solo "Biblioteca" está activo.
- [ ] El enlace "VOLVER AL VAULT" del detalle navega a `/juegos`.
- [ ] Los enlaces de reproductor y salón que antes iban a `/` navegan a `/juegos`.
- [ ] Enviar el formulario de `/login` redirige a `/juegos`; "JUGAR COMO INVITADO" también.
- [ ] `/login?tab=crear` abre con el campo de correo visible; `/login` abre sin él.
- [ ] Ir de `/login` a `/` y pulsar "CREAR CUENTA" abre el tab "CREAR CUENTA".
- [ ] Con sesión iniciada, la landing muestra los mismos botones que sin sesión.
- [ ] En un ancho de 375 px, `/` no tiene scroll horizontal.
- [ ] `/` y `/juegos` no producen errores de hidratación ni errores en consola.
- [ ] `app/globals.css` no contiene clases `.about*`, `.contact*` ni `.gp*`.

## Decisiones

- **Sí:** landing en `/` y biblioteca en `/juegos`. La landing es la entrada del sitio y `/juegos` encaja con `/juegos/[id]`.
- **No:** biblioteca en `/biblioteca`. Separaría el listado de sus páginas de detalle.
- **No:** landing en `/inicio`. Dejaría de ser la entrada del sitio.
- **Sí:** omitir "Acerca de" en el nav. Su pantalla no existe todavía y el enlace daría 404.
- **No:** mostrar "Acerca de" deshabilitado. Agrega ruido sin función.
- **Sí:** redirigir a `/juegos` tras el login. Conserva el comportamiento de la SPEC 01: el usuario llega a los juegos.
- **Sí:** `/login?tab=crear` para los botones de registro. El botón promete crear cuenta y debe abrir ese tab.
- **Sí:** estadística de juegos con `GAMES.length`. El "12+" del template contradice la biblioteca.
- **Sí:** botones iguales con y sin sesión. La landing queda estática y no parpadea al cargar.
- **Sí:** actividad con datos mock fijos. Es coherente con el MVP visual.
- **No:** mezclar `av_scores` en la actividad. Agrega lógica de cliente y tiempos relativos; va con el ranking real.
- **Sí:** secciones como Server Components, con `Reveal` como único Client Component nuevo. Envía menos JavaScript al navegador.
- **Sí:** copiar solo los bloques de CSS en uso. El resto entra con la spec que lo necesite.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Leer `searchParams` fuera de `<Suspense>` puede romper el build con `cacheComponents` | El paso 5 aísla la lectura dentro de `<Suspense>`. `npm run build` lo confirma. |
| El formulario de auth conserva el tab anterior al navegar entre `/login` y `/login?tab=crear` | `key={initialTab}` fuerza un formulario nuevo cuando cambia el tab inicial. |
| `.reveal` deja las secciones invisibles si JavaScript no carga | Riesgo aceptado: es el comportamiento del template. El hero no usa `.reveal` y siempre se ve. |
| El CSS nuevo pisa clases existentes | Copiar solo bloques nuevos, sin duplicar reglas ya presentes, y revisar las pantallas de la SPEC 01 en el paso 6. |
| Queda algún enlace a `/` que debía ir a la biblioteca | Buscar `href="/"` y `push("/")` en `app/` y `components/`. Solo deben quedar el logo e "Inicio". |

## Qué **no** está en esta spec

- Pantalla "Acerca de", formulario de contacto y su enlace en el nav.
- CSS del gamepad del template.
- Actividad y ranking con datos reales.
- Landing adaptada a la sesión del usuario.
- Tests automatizados.

Cada punto, si se aborda, va en su propia spec.
