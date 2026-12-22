## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Usa Spec Driven Design

Basado en /spec y /spec-impl

Siguiendo las buenas practicas recomendadas aquí:
https://github.com/Klerith/fernando-skills

## Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
```

## Commands

- `npm run dev` — dev server (Turbopack) at http://localhost:3000
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`). No test runner is configured yet.

## Variables de entorno

El formulario de contacto de `/acerca-de` envía correos con [Resend](https://resend.com). Copia el archivo de ejemplo y completa los valores:

```bash
cp .env.example .env.local
```

| Variable | Contenido |
| --- | --- |
| `RESEND_API_KEY` | API key de Resend |
| `CONTACT_TO_EMAIL` | Bandeja que recibe los mensajes |
| `CONTACT_FROM_EMAIL` | Remitente. En modo pruebas: `Arcade Vault <onboarding@resend.dev>` |

- En modo pruebas (sin dominio propio verificado), `CONTACT_TO_EMAIL` debe ser el correo de tu cuenta de Resend. Con cualquier otro, Resend rechaza el envío con un error 403.
- Sin estas variables el proyecto compila y funciona, pero el formulario muestra un error al enviar.
- `.env.local` no se versiona. No pongas claves reales en `.env.example`.
