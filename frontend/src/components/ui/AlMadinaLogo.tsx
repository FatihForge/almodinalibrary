import React from 'react';

interface LogoProps {
  variant?: 'default' | 'light';
  compact?: boolean;
}

export function AlMadinaLogo({ variant = 'default', compact = false }: LogoProps) {
  const isLight = variant === 'light';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Custom Emerald & Gold Arch-Book Vector Mark */}
      <svg
        width={compact ? 36 : 40}
        height={compact ? 36 : 40}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-xs"
      >
        <path
          d="M24 3C16.5 9.5 8 13.5 8 24V40C8 42.2 9.8 44 12 44H36C38.2 44 40 42.2 40 40V24C40 13.5 31.5 9.5 24 3Z"
          fill={isLight ? '#064E3B' : '#047857'}
          stroke="#E5A923"
          strokeWidth="2"
        />
        <path
          d="M24 9C22.2 9 20.8 10.4 20.8 12.2C20.8 13.7 21.8 14.9 23.2 15.3C22 15 21.3 13.9 21.3 12.6C21.3 11 22.6 9.8 24.2 9.8C24.7 9.8 25.1 9.9 25.5 10.1C25 9.4 24.5 9 24 9Z"
          fill="#FDE047"
        />
        <circle cx="26.2" cy="11.6" r="1.1" fill="#FDE047" />
        <path
          d="M24 21C20.5 21 17 22.4 14.5 24.2V35.5C17 33.8 20.5 32.8 24 32.8C27.5 32.8 31 33.8 33.5 35.5V24.2C31 22.4 27.5 21 24 21Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
        <path d="M24 21V32.8" stroke="#E5A923" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      {/* Clean Brand Wordmark */}
      <div className="leading-none">
        <span
          className={`block font-bold tracking-tight ${
            compact ? 'text-[17px]' : 'text-lg sm:text-xl'
          } ${isLight ? 'text-white' : 'text-[#047857]'}`}
        >
          আল-মদিনা
        </span>
        <span
          className={`mt-0.5 block text-[10px] font-bold tracking-[0.14em] uppercase ${
            isLight ? 'text-[#FDE047]' : 'text-[#D49514]'
          }`}
        >
          Library &amp; Shop
        </span>
      </div>
    </div>
  );
}
