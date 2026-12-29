import React from "react";

interface Props {
  provider: string;
  className?: string;
}

const PNG_LOGOS: Record<string, string> = {
  bca: "/logos/bca.png",
  mandiri: "/logos/mandiri.png",
  bri: "/logos/bri.png",
  bni: "/logos/bni.png",
  bsi: "/logos/bsi.png",
  seabank: "/logos/seabank.png",
  jago: "/logos/jago.png",
  gopay: "/logos/gopay.png",
  ovo: "/logos/ovo.png",
  dana: "/logos/dana.png",
  shopeepay: "/logos/shopeepay.png",
};

/** Logo PNG resmi masing-masing bank & e-wallet Indonesia. */
export function BankLogo({ provider, className = "h-6 w-6" }: Props) {
  const key = provider.split(":")[0].toLowerCase();
  const src = PNG_LOGOS[key];

  if (src) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-white p-0.5 shadow-sm ring-1 ring-black/[0.06] ${className}`}
      >
        <img src={src} alt={provider} className="h-full w-full object-contain" loading="lazy" />
      </span>
    );
  }

  if (key === "tunai") {
    return (
      <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
        <rect width="40" height="40" rx="10" fill="#0F766E" />
        <rect x="8.5" y="12.5" width="23" height="15" rx="3.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#1C1C1E" />
      <rect x="9.5" y="13" width="21" height="14" rx="3" stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}
