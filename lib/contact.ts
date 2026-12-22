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

const REQUIRED: Record<keyof ContactValues, string> = {
  name: "ESCRIBE TU NOMBRE",
  email: "ESCRIBE TU CORREO",
  message: "ESCRIBE UN MENSAJE",
};

// Comprueba solo la forma. Excluye separadores que Resend leería como varias direcciones.
const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  for (const field of ["name", "email", "message"] as const) {
    const value = values[field].trim();
    const limit = CONTACT_LIMITS[field];

    if (!value) errors[field] = REQUIRED[field];
    else if (value.length > limit) errors[field] = `MÁXIMO ${limit} CARACTERES`;
    else if (field === "email" && !EMAIL_PATTERN.test(value))
      errors[field] = "CORREO NO VÁLIDO";
  }

  return errors;
}
