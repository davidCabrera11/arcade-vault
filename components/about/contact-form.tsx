"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { sendContact } from "@/app/acerca-de/actions";
import {
  validateContact,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact";

const EMPTY: ContactValues = { name: "", email: "", message: "" };

export function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [failed, setFailed] = useState(false);
  const [sentName, setSentName] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [sending, startSending] = useTransition();
  const resetOnLeave = useRef(false);

  const reset = () => {
    resetOnLeave.current = false;
    setValues(EMPTY);
    setWebsite("");
    setErrors({});
    setFailed(false);
    setSentName(null);
  };

  // Next conserva el estado al salir de la ruta. Tras un envío correcto se limpia;
  // un borrador sin enviar se mantiene.
  useLayoutEffect(() => {
    return () => {
      if (resetOnLeave.current) reset();
    };
  }, []);

  const update = (field: keyof ContactValues, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const showErrors = (next: ContactErrors) => {
    setErrors(next);
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setFailed(false);

    const found = validateContact(values);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    startSending(async () => {
      // Sin red, la llamada a la acción lanza una excepción.
      const result = await sendContact({ ...values, website }).catch(
        () => ({ status: "error" }) as const,
      );

      startSending(() => {
        if (result.status === "success") {
          resetOnLeave.current = true;
          setSentName(values.name.trim());
        } else if (result.status === "invalid") {
          showErrors(result.errors);
        } else {
          setFailed(true);
        }
      });
    });
  };

  // Props que enlazan cada campo con su etiqueta y su mensaje de error.
  const fieldProps = (field: keyof ContactValues) => ({
    id: "contact-" + field,
    name: field,
    value: values[field],
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
  });

  const fieldError = (field: keyof ContactValues) =>
    errors[field] && (
      <div id={`contact-${field}-error`} className="field-error">
        {errors[field]}
      </div>
    );

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      onSubmit={onSubmit}
      noValidate
    >
      {sentName === null ? (
        <>
          <div className="field">
            <label htmlFor="contact-name">NOMBRE</label>
            <input
              {...fieldProps("name")}
              onChange={(e) => update("name", e.target.value)}
              placeholder="px_kai"
            />
            {fieldError("name")}
          </div>
          <div className="field">
            <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
            <input
              {...fieldProps("email")}
              type="email"
              onChange={(e) => update("email", e.target.value)}
              placeholder="jugador@vault.gg"
            />
            {fieldError("email")}
          </div>
          <div className="field">
            <label htmlFor="contact-message">MENSAJE</label>
            <textarea
              {...fieldProps("message")}
              rows={5}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Cuéntanos qué tienes en mente…"
            />
            {fieldError("message")}
          </div>
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="contact-website">Sitio web</label>
            <input
              id="contact-website"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          {failed && (
            <div className="form-error" role="alert">
              NO PUDIMOS ENVIAR TU MENSAJE. INTÉNTALO DE NUEVO.
            </div>
          )}
          <button
            className="btn xl press"
            type="submit"
            disabled={sending}
            style={{ width: "100%" }}
          >
            {sending ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      ) : (
        <div className="terminal-success" role="status">
          <div className="term-bar">
            <span className="dot r"></span>
            <span className="dot y"></span>
            <span className="dot g"></span>
            <span className="term-title">{"VAULT-OS // TERMINAL"}</span>
          </div>
          <div className="term-body">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span> ./send_message
              --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success">
              {`> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, ${sentName.toUpperCase()}.`}
              <span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={reset}>
                ENVIAR OTRO MENSAJE
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
