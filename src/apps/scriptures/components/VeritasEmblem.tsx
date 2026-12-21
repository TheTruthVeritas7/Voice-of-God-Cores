/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

interface VeritasEmblemProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  className?: string;
}

export const VeritasEmblem: React.FC<VeritasEmblemProps> = ({
  size = 'md',
  showLabel = false,
  className = ''
}) => {
  const [imageError, setImageError] = useState(false);
  const [sourceIndex, setSourceIndex] = useState(0);

  const sources = [
    '/Veritas 7 Final Logo.webp',
    '/Veritas7FinalLogo.webp'
  ];

  const dimensionMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-14 h-14 sm:w-16 sm:h-16',
    xl: 'w-24 h-24 sm:w-28 sm:h-28'
  };

  const imgSize = dimensionMap[size] || dimensionMap.md;

  const handleImgError = () => {
    if (sourceIndex < sources.length - 1) {
      setSourceIndex((prev) => prev + 1);
    } else {
      setImageError(true);
    }
  };

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`relative ${imgSize} aspect-square shrink-0 rounded-full p-[2px] bg-gradient-to-tr from-[#8A0303] via-[#D4AF37] to-[#8A0303] shadow-md shadow-black/40 overflow-hidden ring-1 ring-[#D4AF37]/50`}
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-[#0D1117] flex items-center justify-center">
          {!imageError ? (
            <img
              src={sources[sourceIndex]}
              alt="Veritas 7 Final Logo"
              className="w-full h-full object-cover rounded-full aspect-square"
              onError={handleImgError}
            />
          ) : (
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full text-[#D4AF37] p-1"
              fill="none"
              stroke="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="50" cy="50" r="46" stroke="#D4AF37" strokeWidth="2.5" strokeDasharray="4 2" />
              <circle cx="50" cy="50" r="38" stroke="#DC143C" strokeWidth="2" />
              <circle cx="50" cy="50" r="28" stroke="#D4AF37" strokeWidth="1.5" />
              <line x1="50" y1="20" x2="50" y2="76" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
              <line x1="32" y1="38" x2="68" y2="38" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
              {/* V7 Mark: Stylized chevron below cross */}
              <path
                d="M38 52 L50 68 L62 52"
                stroke="#DC143C"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="50" cy="38" r="3" fill="#D4AF37" />
            </svg>
          )}
        </div>
      </div>

      {showLabel && (
        <div className="flex flex-col text-left">
          <span className="font-title text-xs sm:text-sm font-bold tracking-wide text-[#F0F6FC]">
            The Voice of God
          </span>
          <span className="text-[10px] font-mono tracking-wider text-[#D4AF37]">
            Veritas 7 • UCUG ©
          </span>
        </div>
      )}
    </div>
  );
};
