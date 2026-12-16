"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [fromTop, setFromTop] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respeita a preferência de acessibilidade do sistema
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          } else {
            // Detecta se o elemento saiu por cima (para reanimar ao subir) ou por baixo (ao descer)
            const rect = entry.boundingClientRect;
            setFromTop(rect.top < 0);
            setVisible(false);
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = fromTop
    ? "opacity-0 -translate-y-5 scale-[0.985]"
    : "opacity-0 translate-y-6 scale-[0.985]";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible ? "opacity-100 translate-y-0 scale-100" : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
}
