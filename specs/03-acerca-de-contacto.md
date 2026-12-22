# SPEC 03 — Pantalla "Acerca de" y envío de correo de contacto

> **Status:** Implementado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-22
> **Objective:** Portar `references/templates/home-about/about.jsx` a la ruta `/acerca-de` con un formulario de contacto que envía correos reales mediante Resend.

---

## Por qué existe esta spec

La SPEC 02 dejó fuera `about.jsx` y su enlace en el nav. Esta spec los incorpora.

En el template el envío es simulado: siempre muestra éxito. Aquí el envío es real, así que aparecen estados que el template no define: enviando, error de validación y error de envío. También es el primer código de servidor con secretos del proyecto.

## Scope

**In:**

- Pantalla `/acerca-de` con las 3 partes de `about.jsx`: hero con misión y 3 destacados, divisor de píxeles y contacto.
- Enlace "Acerca de" en la navbar y en el panel móvil, después de "Salón de la Fama".
- Formulario con NOMBRE, CORREO ELECTRÓNICO y MENSAJE.
- Validación en cliente y en servidor con las mismas reglas.
- Envío con Resend desde una Server Action. Un solo correo, al equipo, con `replyTo` del visitante.
- Estados del formulario: inicial, inválido, enviando, error de envío y éxito (terminal del template).
- Honeypot y longitud máxima por campo.
- Variables de entorno y archivo `.env.example`.
- Bloque "ABOUT PAGE" del CSS del template, más los estilos de los estados nuevos.

**Out of scope (para futuras specs):**

- Verificar un dominio propio en Resend y usarlo como remitente.
- Correo de confirmación al visitante.
- Rate limit por IP y captcha.
- Guardar los mensajes en una base de datos o en `localStorage`.
- Precargar NOMBRE con el usuario de la sesión.
- Plantilla HTML del correo.
- Tests automatizados.

## Data model

No hay persistencia. Las reglas y los tipos del formulario viven en un módulo que comparten cliente y servidor:

```ts
// lib/contact.ts
export type ContactValues = {
  name: string;
  email: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export type ContactResult =
  | { status: "success" }
  | { status: "invalid"; errors: ContactErrors }
  | { status: "error" };

export const CONTACT_LIMITS = { name: 60, email: 254, message: 2000 } as const;

export function validateContact(values: ContactValues): ContactErrors;
```

```ts
// app/acerca-de/actions.ts ("use server")
// `website` es el honeypot.
export async function sendContact(
  values: ContactValues & { website: string },
): Promise<ContactResult>;
```

Mensajes de validación:

| Caso | Texto |
| --- | --- |
| NOMBRE vacío | `ESCRIBE TU NOMBRE` |
| CORREO vacío | `ESCRIBE TU CORREO` |
| CORREO con formato inválido | `CORREO NO VÁLIDO` |
| MENSAJE vacío | `ESCRIBE UN MENSAJE` |
| Campo sobre el límite | `MÁXIMO <n> CARACTERES` |

Mensaje de error de envío: `NO PUDIMOS ENVIAR TU MENSAJE. INTÉNTALO DE NUEVO.`

Variables de entorno (en `.env.local`, solo servidor, sin prefijo `NEXT_PUBLIC_`):

| Variable | Contenido |
| --- | --- |
| `RESEND_API_KEY` | API key de Resend |
| `CONTACT_TO_EMAIL` | Bandeja que recibe los mensajes. En modo pruebas debe ser el correo de la cuenta de Resend |
| `CONTACT_FROM_EMAIL` | Remitente. En modo pruebas: `Arcade Vault <onboarding@resend.dev>` |

Contenido del correo:

- `subject`: `[Arcade Vault] Mensaje de <nombre>`.
- `replyTo`: el correo del visitante.
- `text`: nombre, correo y mensaje en texto plano.

Convenciones:

- Los valores se validan y se envían con `trim()` aplicado.
- Los saltos de línea del nombre se reemplazan por espacios antes de usarlo en el asunto.
- Los textos de la pantalla se copian literalmente de `about.jsx`.
- El servidor no confía en el cliente: recibe `unknown` en la práctica y rechaza valores que no sean `string`.

## Implementation plan

**Requisito previo (usuario):** crear una cuenta en Resend y generar una API key. Los pasos 1 a 6 no la necesitan.

1. Leer en `node_modules/next/dist/docs/01-app/02-guides/` las guías `forms.md`, `server-actions.md`, `data-security.md`, `environment-variables.md` y `preserving-ui-state.md`. Sin cambios de código.
2. Copiar a `app/globals.css` el bloque "ABOUT PAGE" de `references/templates/home-about/styles.css`, incluidos `pxblink`, `shake`, `.btn.press` y `.terminal-success`. No copiar "GAMEPAD". Verificar: las pantallas existentes no cambian.
3. Crear `components/about/highlight-icon.tsx` (iconos HEART, BROWSER y PLANT) y `components/about/about-hero.tsx` (kicker, título, misión y 3 destacados). Crear `app/acerca-de/page.tsx` con `metadata` de título "Acerca de" y el hero. Verificar: `/acerca-de` muestra el hero.
4. Agregar "Acerca de" (`/acerca-de`) a `components/nav.tsx`, en la barra y en el panel móvil, después de "Salón de la Fama". Está activo cuando `pathname` empieza por `/acerca-de`.
5. Crear `components/about/about-divider.tsx` (24 píxeles animados) y montarlo en la página con el `Reveal` existente.
6. Crear `lib/contact.ts` con tipos, límites y `validateContact`. Verificar: `npx tsc --noEmit` sin errores.
7. Instalar `resend`. Crear `.env.example` con las 3 variables y sin valores secretos. Agregar `!.env.example` a `.gitignore`, porque hoy `.env*` lo ignora. Documentar las variables en `README.md`.
8. Crear `app/acerca-de/actions.ts` con `sendContact`. El orden interno es:
   1. Si el honeypot tiene contenido, devolver `success` sin enviar.
   2. Validar. Si hay errores, devolver `invalid`.
   3. Si falta alguna variable de entorno, registrar el nombre de la variable con `console.error` y devolver `error`.
   4. Crear el cliente de Resend y enviar. Si la respuesta trae `error`, o la llamada lanza una excepción, registrarlo con `console.error` y devolver `error`.
   5. Devolver `success`.
9. Crear `components/about/contact-form.tsx` (Client Component) con campos controlados, honeypot, validación, sacudida, estado de envío, error y terminal de éxito. Agregar a `app/globals.css` los estilos `.field-error`, `.form-error` y `.hp-field`.
10. Crear `components/about/contact.tsx` (texto introductorio, 3 avisos y formulario) y montarlo en la página con `Reveal`. Verificar: con `.env.local` configurado, un envío llega a la bandeja.

Comportamiento del formulario:

| Estado | Qué se ve |
| --- | --- |
| Inicial | Campos vacíos y botón "▶  ENVIAR MENSAJE" |
| Inválido | Sacudida de 400 ms y un mensaje bajo cada campo inválido. No se llama al servidor |
| Enviando | Botón deshabilitado con el texto "ENVIANDO…" |
| Error de envío | Mensaje de error sobre el botón. Los campos conservan su contenido |
| Éxito | Terminal del template con el nombre en mayúsculas y el botón "ENVIAR OTRO MENSAJE" |

Detalles de accesibilidad:

- Cada `label` se asocia a su campo con `htmlFor`.
- Los campos inválidos llevan `aria-invalid` y `aria-describedby` hacia su mensaje.
- El error de envío usa `role="alert"` y la terminal de éxito usa `role="status"`.
- El honeypot lleva `tabIndex={-1}`, `autoComplete="off"` y un contenedor con `aria-hidden`.
- El formulario usa `noValidate` para mostrar los mensajes propios en lugar de los del navegador.

## Acceptance criteria

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] `npm run build` termina sin errores aunque no exista `.env.local`.
- [ ] `/acerca-de` muestra el título "ACERCA DE ARCADE VAULT", la misión y 3 destacados con icono.
- [ ] El divisor muestra 24 píxeles animados.
- [ ] El título de la pestaña del navegador incluye "Acerca de".
- [ ] La navbar y el panel móvil muestran "Inicio", "Biblioteca", "Salón de la Fama" y "Acerca de", en ese orden.
- [ ] En `/acerca-de` solo "Acerca de" está activo.
- [ ] Enviar el formulario vacío lo sacude y muestra 3 mensajes, uno por campo, sin petición al servidor.
- [ ] Enviar con el correo `abc` muestra solo `CORREO NO VÁLIDO`.
- [ ] Un mensaje de 2001 caracteres muestra `MÁXIMO 2000 CARACTERES`.
- [ ] Durante el envío, el botón está deshabilitado y muestra "ENVIANDO…".
- [ ] Un envío válido llega a la bandeja de `CONTACT_TO_EMAIL` con nombre, correo y mensaje.
- [ ] Responder a ese correo dirige la respuesta al correo del visitante.
- [ ] Tras un envío correcto con nombre `kai`, la terminal muestra "GRACIAS, KAI."
- [ ] "ENVIAR OTRO MENSAJE" vuelve al formulario con los 3 campos vacíos.
- [ ] Con una `RESEND_API_KEY` inválida aparece el mensaje de error de envío y los campos conservan su contenido.
- [ ] Sin `RESEND_API_KEY` aparece el mismo mensaje y la consola del servidor nombra la variable que falta.
- [ ] Con la red del navegador desconectada, enviar muestra el mensaje de error y no rompe la pantalla.
- [ ] Llamar a `sendContact` con el honeypot lleno devuelve `success` y no llega ningún correo.
- [ ] Llamar a `sendContact` con datos inválidos devuelve `invalid` y no llega ningún correo.
- [ ] El honeypot no es visible ni alcanzable con la tecla Tab.
- [ ] Con sesión iniciada, el campo NOMBRE aparece vacío.
- [ ] El valor de `RESEND_API_KEY` no aparece en `.next/static`.
- [ ] `git status` muestra `.env.example` como archivo versionable y no muestra `.env.local`.
- [ ] En un ancho de 375 px, `/acerca-de` no tiene scroll horizontal.
- [ ] En un ancho de 800 px, la navbar con 4 enlaces no se desborda.
- [ ] `/acerca-de` no produce errores de hidratación ni errores en consola.
- [ ] `app/globals.css` no contiene clases `.gp*`.

## Decisiones

- **Sí:** Resend. Tiene SDK para Node y solo requiere una API key.
- **No:** SMTP con Nodemailer. Más configuración y límites de la cuenta personal.
- **No:** Formspree o similar. Menos control del formato y un tercero recibe los datos.
- **Sí:** remitente de pruebas `onboarding@resend.dev`. No hay dominio propio todavía.
- **Sí:** remitente y destinatario en variables de entorno. Pasar a un dominio propio no exige tocar código.
- **Sí:** ruta `/acerca-de`. Coincide con el enlace del nav y con las demás rutas en español.
- **No:** ruta `/about`. Mezcla idiomas en las URLs.
- **Sí:** Server Action. La API key queda en el servidor y no hace falta un endpoint propio.
- **No:** Route Handler `/api/contact`. Ningún otro cliente lo necesita.
- **Sí:** validación propia en `lib/contact.ts`. Son 3 campos.
- **No:** librería de validación como Zod. Dependencia innecesaria para este tamaño.
- **Sí:** límites de 60, 254 y 2000 caracteres. Cubren un uso normal y acotan el abuso.
- **Sí:** honeypot que responde éxito. El bot no aprende que fue detectado.
- **No:** rate limit o captcha. Requieren servicios externos; van en otra spec.
- **Sí:** error de envío en el propio formulario. El usuario no pierde lo escrito y puede reintentar.
- **No:** terminal en rojo para el error. Oculta el formulario y agrega un paso.
- **Sí:** sacudida más mensaje por campo. El template no indica qué campo falla.
- **Sí:** correo solo al equipo. Sin dominio verificado, Resend no entrega a terceros.
- **Sí:** correo en texto plano. Evita inyectar HTML del visitante.
- **No:** precargar NOMBRE con la sesión. El formulario queda independiente de la sesión simulada.
- **Sí:** esta spec reemplaza el criterio de la SPEC 02 que pedía no mostrar "Acerca de" en el nav.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| En modo pruebas, Resend rechaza con 403 cualquier destinatario distinto del correo de la cuenta | `.env.example` y `README.md` lo indican. El error se registra en el servidor. |
| Un ataque dirigido agota la cuota de Resend | Riesgo aceptado mientras no haya rate limit. El honeypot y los límites solo frenan bots simples. Revisar antes de publicar. |
| Resend acepta el correo pero no llega a la bandeja | Revisar spam y el panel de Resend. La terminal de éxito significa "aceptado por Resend", no "entregado". |
| Crear el cliente de Resend sin API key puede fallar al importar el módulo | El paso 8 crea el cliente dentro de la acción, después de comprobar las variables. |
| Con `cacheComponents`, Next puede conservar el estado del formulario al salir y volver | Riesgo aceptado: conserva un borrador. El paso 1 confirma el comportamiento. "ENVIAR OTRO MENSAJE" siempre limpia los campos. |
| `.reveal` deja el contacto invisible si JavaScript no carga | Riesgo aceptado, igual que en la SPEC 02. El formulario también requiere JavaScript. |

## Qué **no** está en esta spec

- Dominio propio verificado en Resend.
- Correo de confirmación al visitante.
- Rate limit y captcha.
- Almacenamiento de los mensajes.
- Precarga del nombre desde la sesión.
- Plantilla HTML del correo.
- Tests automatizados.

Cada punto, si se aborda, va en su propia spec.
