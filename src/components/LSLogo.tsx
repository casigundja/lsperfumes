import React from "react";

interface LSLogoProps {
  variant?: "full" | "icon" | "horizontal" | "compact";
  theme?: "dark" | "light";
  className?: string;
}

export function LSLogoIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cap */}
      <rect
        x="26"
        y="6"
        width="28"
        height="11"
        rx="2"
        stroke="#D4AF37"
        strokeWidth="3"
      />
      {/* Neck */}
      <path
        d="M32 17V25H48V17"
        stroke="#D4AF37"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Collar line */}
      <line
        x1="28"
        y1="25"
        x2="52"
        y2="25"
        stroke="#D4AF37"
        strokeWidth="2.5"
      />
      {/* Bottle body */}
      <rect
        x="11"
        y="28"
        width="58"
        height="62"
        rx="10"
        stroke="#D4AF37"
        strokeWidth="3.2"
      />
      {/* Monogram LS */}
      <text
        x="40"
        y="71"
        textAnchor="middle"
        fill="#D4AF37"
        fontFamily="var(--font-cormorant), Georgia, serif"
        fontSize="36"
        fontWeight="500"
        letterSpacing="1"
      >
        LS
      </text>
    </svg>
  );
}

export function LSLogo({
  variant = "horizontal",
  theme = "dark",
  className = "",
}: LSLogoProps) {
  const titleColor = theme === "dark" ? "text-[#D4AF37]" : "text-[#0B0B0B]";
  const subColor = theme === "dark" ? "text-[#D4AF37]/75" : "text-[#6B5F4F]";

  if (variant === "icon") {
    return <LSLogoIcon className={className || "w-9 h-9"} />;
  }

  if (variant === "full") {
    return (
      <div className={`inline-flex flex-col items-center ${className}`}>
        <LSLogoIcon className="w-14 h-16 mb-2" />
        <span
          className={`font-display text-2xl tracking-[0.22em] font-medium leading-none whitespace-nowrap ${titleColor}`}
        >
          LS PERFUMES
        </span>
        <span
          className={`mt-1.5 text-[10px] tracking-[0.38em] uppercase whitespace-nowrap ${subColor}`}
        >
          ANGOLA
        </span>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
        <LSLogoIcon className="w-7 h-9 shrink-0" />
        <div className="flex flex-col min-w-0">
          <span
            className={`font-display text-lg tracking-[0.16em] font-medium leading-none whitespace-nowrap ${titleColor}`}
          >
            LS PERFUMES
          </span>
          <span
            className={`mt-1 text-[9px] tracking-[0.26em] uppercase whitespace-nowrap ${subColor}`}
          >
            PAINEL ADMIN
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <LSLogoIcon className="w-8 h-10 shrink-0" />
      <div className="flex flex-col">
        <span
          className={`font-display text-lg sm:text-xl tracking-[0.16em] font-medium leading-none whitespace-nowrap ${titleColor}`}
        >
          LS PERFUMES
        </span>
        <span
          className={`mt-1 text-[8px] sm:text-[9px] tracking-[0.22em] uppercase whitespace-nowrap ${subColor}`}
        >
          Elegância em cada essência
        </span>
      </div>
    </div>
  );
}
