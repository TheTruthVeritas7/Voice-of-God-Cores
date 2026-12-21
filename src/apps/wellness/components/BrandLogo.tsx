import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-9 h-9 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
};

/**
 * Shared 1:1 dark-mode Veritas 7 Final Logo badge.
 * Uses Veritas 7 Final Logo.webp with strict fallback to Veritas7FinalLogo.webp (zero SVG/cross-shield fallback).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`${SIZE_CLASSES[size]} bg-[#354353] border border-white/15 flex items-center justify-center shrink-0 aspect-square overflow-hidden ${className}`}
    >
      <img
        src="/Veritas 7 Final Logo.webp?v=20261220"
        alt="Veritas 7 Final Logo"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain aspect-square block"
        onError={(e) => {
          const target = e.currentTarget;
          if (!target.src.includes('Veritas7FinalLogo.webp')) {
            target.src = '/Veritas7FinalLogo.webp?v=20261220';
          }
        }}
      />
    </div>
  );
};
