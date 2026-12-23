import React, { useId } from 'react';

function Logo({ dark = false, showTagline = false, compact = false }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `sxBg-${uid}`;
  const peakId = `sxPeak-${uid}`;

  return (
    <span className={`brand-logo ${dark ? 'dark' : ''} ${compact ? 'compact' : ''}`}>
      <svg
        className="logo-mark"
        width={compact ? '32' : '38'}
        height={compact ? '32' : '38'}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="55%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id={peakId} x1="8" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#c7d2fe" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill={`url(#${bgId})`} />
        {/* Summit Peak */}
        <path
          d="M8.5 28L18.5 11.5L24.5 21.2L27 17.5L32.5 28"
          stroke={`url(#${peakId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* X Innovation Cross Mark */}
        <path
          d="M14.5 28L25.5 18.5M25.5 28L18.5 21.5"
          stroke="#38bdf8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      <span className="brand-text-group">
        <span className="brand-wordmark">
          Summit<span className="brand-x">X</span>Shop
        </span>
        {showTagline && <span className="brand-tagline">Shop Beyond Limits.</span>}
      </span>
    </span>
  );
}

export default Logo;
