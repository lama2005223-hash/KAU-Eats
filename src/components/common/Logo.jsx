/**
 * KAU Eats logo: a location pin that holds a fork and spoon, plus the wordmark.
 * Colours come from CSS variables, so the dark-mode variant is automatic.
 * This is an original mark — not the official university emblem.
 */
export function LogoMark({ size = 36, title }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="64" height="64" rx="18" fill="var(--logo-tile)" />
      <path d="M32 10c-9.4 0-17 7.4-17 16.6C15 39 32 54 32 54s17-15 17-27.4C49 17.4 41.4 10 32 10z" fill="var(--logo-pin)" />
      <path
        d="M27 18v9a3 3 0 0 0 2 2.8V40h2.4V29.8a3 3 0 0 0 2-2.8v-9M29.2 18v7M31.4 18v7"
        stroke="var(--logo-tile)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M37.5 18c-2 0-3 3-3 6s1 4.5 2.3 4.9V40h2.3V18z" fill="var(--color-gold)" />
    </svg>
  );
}

export default function Logo({ size = 36, showText = true }) {
  return (
    <span className="logo" dir="ltr">
      <LogoMark size={size} />
      {showText && (
        <span className="logo-text">
          <span className="logo-kau">KAU</span>
          <span className="logo-eats">Eats</span>
        </span>
      )}
    </span>
  );
}
