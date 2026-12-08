import React from "react";

export function OrbitalGridBg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 820"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    >
      {/* Subtle outer globe meridian & latitude dashed orbits (matching OrbitBridge) */}
      <g stroke="#141416" strokeOpacity="0.11" strokeWidth="1" strokeDasharray="3 5">
        <circle cx="720" cy="430" r="560" />
        <ellipse cx="720" cy="430" rx="430" ry="560" />
        <ellipse cx="720" cy="430" rx="285" ry="560" />
        <ellipse cx="720" cy="430" rx="135" ry="560" />
        <ellipse cx="720" cy="430" rx="560" ry="185" />
        <ellipse cx="720" cy="430" rx="560" ry="370" />
        <line x1="160" y1="430" x2="1280" y2="430" />
        <line x1="720" y1="0" x2="720" y2="820" />
      </g>
    </svg>
  );
}

export function SproutAccent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 88"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id="seedGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d59469" />
          <stop offset="65%" stopColor="#a4643f" />
          <stop offset="100%" stopColor="#774124" />
        </radialGradient>
        <linearGradient id="leafLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b9f162" />
          <stop offset="100%" stopColor="#48a82e" />
        </linearGradient>
        <linearGradient id="leafRight" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d4ff79" />
          <stop offset="100%" stopColor="#58bc35" />
        </linearGradient>
      </defs>
      {/* Stem */}
      <path
        d="M46 58 C46 47 45 41 44 33"
        stroke="#52b231"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M44 39 C30 39 18 33 17 24 C27 21 40 26 44 39Z"
        fill="url(#leafLeft)"
      />
      {/* Right leaf */}
      <path
        d="M44 35 C46 21 56 12 66 13 C66 24 57 34 44 35Z"
        fill="url(#leafRight)"
      />
      {/* Warm 3D seed */}
      <ellipse
        cx="50"
        cy="61"
        rx="16"
        ry="11"
        transform="rotate(-26 50 61)"
        fill="url(#seedGrad)"
      />
      <ellipse
        cx="46"
        cy="57"
        rx="5"
        ry="2.5"
        transform="rotate(-26 46 57)"
        fill="#ffffff"
        fillOpacity="0.28"
      />
    </svg>
  );
}

export function HeartAccent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id="heartClay" cx="32%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#ffc5eb" />
          <stop offset="48%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#be2b78" />
        </radialGradient>
      </defs>
      <path
        d="M40 67 C37 64 14 48 14 31 C14 20 22.5 13 32 13 C36.8 13 40 16 40 19.5 C40 16 43.2 13 48 13 C57.5 13 66 20 66 31 C66 48 43 64 40 67Z"
        fill="url(#heartClay)"
      />
      <ellipse
        cx="27"
        cy="26"
        rx="5.5"
        ry="3.2"
        transform="rotate(-32 27 26)"
        fill="#ffffff"
        fillOpacity="0.45"
      />
    </svg>
  );
}

export function DeckEmblem({
  variant,
  className,
}: {
  variant: "student" | "campus" | "industry" | "trust";
  className?: string;
}) {
  if (variant === "student") {
    return (
      <svg aria-hidden="true" viewBox="0 0 120 96" fill="none" className={className}>
        <defs>
          <radialGradient id="stShell" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#c5f87f" />
            <stop offset="65%" stopColor="#62ca47" />
            <stop offset="100%" stopColor="#2f8d2d" />
          </radialGradient>
          <radialGradient id="stCore" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#c9a5ff" />
            <stop offset="60%" stopColor="#7c4dff" />
            <stop offset="100%" stopColor="#4c23bd" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="48" rx="46" ry="38" fill="url(#stShell)" />
        <ellipse cx="60" cy="46" rx="35" ry="28" fill="#fef5ff" fillOpacity="0.86" />
        <circle cx="60" cy="44" r="16" fill="url(#stCore)" />
        <circle cx="55" cy="39" r="4.5" fill="#ffffff" fillOpacity="0.45" />
        <circle cx="33" cy="52" r="5" fill="#fb923c" />
        <circle cx="87" cy="42" r="5.5" fill="#38bdf8" />
        <rect x="44" y="61" width="32" height="6" rx="3" fill="#facc15" />
      </svg>
    );
  }

  if (variant === "campus") {
    return (
      <svg aria-hidden="true" viewBox="0 0 120 96" fill="none" className={className}>
        <defs>
          <radialGradient id="cpDome" cx="32%" cy="25%" r="72%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="55%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </radialGradient>
          <linearGradient id="cpBar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#db2777" />
          </linearGradient>
        </defs>
        <rect x="20" y="22" width="80" height="54" rx="22" fill="url(#cpDome)" />
        <rect x="31" y="34" width="14" height="30" rx="7" fill="#ffffff" fillOpacity="0.92" />
        <rect x="53" y="28" width="14" height="36" rx="7" fill="#fef08a" />
        <rect x="75" y="40" width="14" height="24" rx="7" fill="url(#cpBar)" />
        <ellipse cx="42" cy="28" rx="14" ry="3.5" fill="#ffffff" fillOpacity="0.35" />
      </svg>
    );
  }

  if (variant === "industry") {
    return (
      <svg aria-hidden="true" viewBox="0 0 120 96" fill="none" className={className}>
        <defs>
          <radialGradient id="inOrb" cx="30%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
        </defs>
        <ellipse
          cx="60"
          cy="48"
          rx="44"
          ry="18"
          transform="rotate(-22 60 48)"
          stroke="#ffffff"
          strokeWidth="6"
          strokeOpacity="0.9"
        />
        <circle cx="60" cy="48" r="24" fill="url(#inOrb)" />
        <circle cx="52" cy="40" r="6" fill="#ffffff" fillOpacity="0.45" />
        <circle cx="94" cy="34" r="7.5" fill="#fda4af" />
        <circle cx="27" cy="60" r="6.5" fill="#6ee7b7" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 120 96" fill="none" className={className}>
      <defs>
        <radialGradient id="trShield" cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="60%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065f46" />
        </radialGradient>
      </defs>
      <path
        d="M60 12 L94 24 V47 C94 68 78 81 60 88 C42 81 26 68 26 47 V24 L60 12Z"
        fill="url(#trShield)"
      />
      <path
        d="M46 49 L56 59 L75 39"
        stroke="#ffffff"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx="47" cy="27" rx="10" ry="3.5" transform="rotate(-18 47 27)" fill="#ffffff" fillOpacity="0.32" />
    </svg>
  );
}
