import React from 'react';

/**
 * Traditional 8-point Islamic star (Rub el Hizb) medallion frame.
 */
export function RubElHizbBadge({
  children,
  variant = 'gold',
  size = 'md',
}: {
  children: React.ReactNode;
  variant?: 'gold' | 'forest' | 'cream';
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16' : 'h-13 w-13';

  const fill =
    variant === 'gold'
      ? '#DDA326'
      : variant === 'forest'
        ? '#0A4A35'
        : '#FCF5DF';

  const stroke =
    variant === 'cream' ? '#DDA326' : variant === 'forest' ? '#DDA326' : '#F6DC93';

  return (
    <div className={`relative inline-flex items-center justify-center ${sizeClass}`}>
      <svg
        viewBox="0 0 64 64"
        aria-hidden
        className="absolute inset-0 h-full w-full drop-shadow-xs"
      >
        <rect
          x="13"
          y="13"
          width="38"
          height="38"
          rx="4"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
        <rect
          x="13"
          y="13"
          width="38"
          height="38"
          rx="4"
          transform="rotate(45 32 32)"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
      </svg>
      <div className="relative z-10 flex items-center justify-center">{children}</div>
    </div>
  );
}

/**
 * Ornamental horizontal rule with central Islamic diamond flourish.
 */
export function GoldFlourish({ align = 'center' }: { align?: 'left' | 'center' }) {
  return (
    <div
      className={`flex items-center gap-2.5 ${
        align === 'center' ? 'justify-center' : 'justify-start'
      }`}
    >
      <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#DDA326]" />
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden className="text-[#DDA326]">
        <path
          d="M8 1L10 6L15 8L10 10L8 15L6 10L1 8L6 6Z"
          fill="currentColor"
        />
      </svg>
      <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#DDA326]" />
    </div>
  );
}
