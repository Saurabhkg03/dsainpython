interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "w-9 h-9" }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="brandDsaBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#140c1f" />
          <stop offset="50%" stopColor="#1a102b" />
          <stop offset="100%" stopColor="#2a1130" />
        </linearGradient>
        <linearGradient id="brandDsaBorder" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#ec4899" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="brandEdgeLeft" x1="32" y1="18" x2="17" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="brandEdgeRight" x1="32" y1="18" x2="47" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
        <linearGradient id="brandEdgeBase" x1="17" y1="44" x2="47" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="url(#brandDsaBg)"
        stroke="url(#brandDsaBorder)"
        strokeWidth="2.5"
      />
      <path
        d="M18 4H46C53.7 4 60 10.3 60 18V20C60 12.8 53.7 7 46 7H18C10.3 7 4 12.8 4 20V18C4 10.3 10.3 4 18 4Z"
        fill="#ffffff"
        fillOpacity="0.06"
      />

      <line
        x1="32"
        y1="18"
        x2="17"
        y2="44"
        stroke="url(#brandEdgeLeft)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line
        x1="32"
        y1="18"
        x2="47"
        y2="44"
        stroke="url(#brandEdgeRight)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line
        x1="17"
        y1="44"
        x2="47"
        y2="44"
        stroke="url(#brandEdgeBase)"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.65"
      />

      <circle cx="32" cy="18" r="8" fill="#a855f7" />
      <circle cx="32" cy="18" r="3.6" fill="#140c1f" />

      <circle cx="17" cy="44" r="7" fill="#ec4899" />
      <circle cx="17" cy="44" r="3" fill="#140c1f" />

      <circle cx="47" cy="44" r="7" fill="#fb923c" />
      <circle cx="47" cy="44" r="3" fill="#140c1f" />
    </svg>
  );
}
