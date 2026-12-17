import { classNames } from "@/lib/utils";

export default function Logo({
  className,
  compact = false,
  showText = true,
}: {
  className?: string;
  compact?: boolean;
  showText?: boolean;
}) {
  return (
    <span
      className={classNames(
        "logo",
        compact && "logo--compact",
        !showText && "logo--mark-only",
        className,
      )}
      aria-label="ABS & AMDO London"
    >
      <svg className="logo-emblem" viewBox="0 0 120 108" aria-hidden="true">
        <defs>
          <linearGradient
            id="amdoGold"
            x1="20"
            y1="8"
            x2="100"
            y2="104"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#fff2bd" />
            <stop offset="0.28" stopColor="#efc96f" />
            <stop offset="0.52" stopColor="#b07a26" />
            <stop offset="0.74" stopColor="#f6db8b" />
            <stop offset="1" stopColor="#c28b2f" />
          </linearGradient>
        </defs>
        <path
          d="M84.7 29.5A40 40 0 1 1 35.3 29.5"
          fill="none"
          stroke="url(#amdoGold)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M44 29c-4-6-5-12-5-15l11 6L60 8l10 12 11-6c0 3-1 9-5 15Z"
          fill="url(#amdoGold)"
        />
        <rect x="43.5" y="28" width="33" height="4.2" rx="1.6" fill="url(#amdoGold)" />
        <circle cx="39" cy="12.5" r="2.3" fill="#fbe6a4" />
        <circle cx="60" cy="5.8" r="2.5" fill="#fff0bd" />
        <circle cx="81" cy="12.5" r="2.3" fill="#fbe6a4" />
        <path
          d="M36 94 60 35l24 59"
          fill="none"
          stroke="url(#amdoGold)"
          strokeWidth="6.4"
          strokeLinejoin="miter"
        />
        <path d="M47 77h26" stroke="url(#amdoGold)" strokeWidth="5.4" />
        <path
          d="M33 85c12-12 29-14 45-9 10 3 15-4 10-11"
          fill="none"
          stroke="url(#amdoGold)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span className="logo-text">
          <span className="logo-word">ABS &amp; AMDO</span>
          <span className="logo-tag">
            <i className="logo-line" />
            <span>LONDON</span>
            <i className="logo-line" />
          </span>
        </span>
      )}
    </span>
  );
}
