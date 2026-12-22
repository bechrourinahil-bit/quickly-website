import React from 'react';

interface QuicklyLogoProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const QuicklyLogo: React.FC<QuicklyLogoProps> = ({ className = '', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-6 h-6 rounded-[7px]' : 'w-7 h-7 rounded-lg';
  const textSize = size === 'sm' ? 'text-[15px]' : 'text-[17px]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}>
      <span
        className={`${iconSize} bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-sm shadow-violet-600/20`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2.5L4.5 13.5H11.5L10.5 21.5L19.5 10.5H12.5L13 2.5Z" />
        </svg>
      </span>
      <span className={`font-display font-extrabold tracking-[-0.03em] text-slate-900 dark:text-white ${textSize}`}>
        QUICKLY
      </span>
    </span>
  );
};
