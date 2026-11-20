"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type User = { name: string };

type SessionContextValue = {
  user: User | null;
  login: (name: string) => void;
  logout: () => void;
};

const STORAGE_KEY = "av_user";

const SessionContext = createContext<SessionContextValue | null>(null);

function readUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      "name" in parsed &&
      typeof parsed.name === "string"
    ) {
      return { name: parsed.name };
    }
  } catch {
    // localStorage bloqueado o JSON inválido: se trata como sin sesión.
  }
  return null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  // Primer render sin sesión (igual que el servidor) para evitar errores de
  // hidratación; `av_user` se lee en el efecto.
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leer localStorage solo es posible tras hidratar
    setUser(readUser());
  }, []);

  const login = useCallback((name: string) => {
    const next: User = { name: name.trim().toUpperCase().slice(0, 10) };
    setUser(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Sin persistencia: la sesión vive solo en memoria.
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nada que limpiar.
    }
  }, []);

  const value = useMemo(
    () => ({ user, login, logout }),
    [user, login, logout],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession debe usarse dentro de <SessionProvider>");
  }
  return ctx;
}
