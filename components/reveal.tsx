"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  // En estado, no en classList: así sobrevive a re-renders y al volver a la ruta.
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShown(true);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <section ref={ref} className={className + " reveal" + (shown ? " in" : "")}>
      {children}
    </section>
  );
}
