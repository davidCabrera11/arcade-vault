"use server";

import { Resend } from "resend";
import {
  validateContact,
  type ContactResult,
  type ContactValues,
} from "@/lib/contact";

const ENV_VARS = [
  "RESEND_API_KEY",
  "CONTACT_TO_EMAIL",
  "CONTACT_FROM_EMAIL",
] as const;

// La acción es un POST público: los tipos no garantizan lo que llega.
// Lo que no sea string queda vacío y no pasa la validación.
function readField(input: unknown, field: string): string {
  if (typeof input !== "object" || input === null) return "";
  const value = (input as Record<string, unknown>)[field];
  return typeof value === "string" ? value.trim() : "";
}

// `website` es el honeypot.
export async function sendContact(
  values: ContactValues & { website: string },
): Promise<ContactResult> {
  // Responde éxito para que el bot no sepa que fue detectado.
  if (readField(values, "website")) return { status: "success" };

  const contact: ContactValues = {
    name: readField(values, "name"),
    email: readField(values, "email"),
    message: readField(values, "message"),
  };

  const errors = validateContact(contact);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const missing = ENV_VARS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[contacto] Faltan variables: ${missing.join(", ")}`);
    return { status: "error" };
  }

  // Sin saltos de línea: el nombre va en el asunto.
  const name = contact.name.replace(/[\r\n]+/g, " ");

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL!,
      to: process.env.CONTACT_TO_EMAIL!,
      replyTo: contact.email,
      subject: `[Arcade Vault] Mensaje de ${name}`,
      text: `Nombre: ${name}\nCorreo: ${contact.email}\n\n${contact.message}`,
    });

    if (error) {
      console.error("[contacto] Resend rechazó el envío:", error);
      return { status: "error" };
    }
  } catch (error) {
    console.error("[contacto] Falló el envío:", error);
    return { status: "error" };
  }

  return { status: "success" };
}
