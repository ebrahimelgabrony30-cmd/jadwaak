import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
  };

  const textClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  return (
    <div className="flex items-center gap-3 select-none" id="jadwak-brand-logo">
      {/* SVG Icon */}
      <div className={`relative ${sizeClasses[size]} flex-shrink-0 flex items-center justify-center`}>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 via-teal-500/30 to-cyan-500/20 rounded-2xl blur-[2px]" />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full relative drop-shadow-[0_4px_12px_rgba(16,185,129,0.35)]"
        >
          <defs>
            <linearGradient id="logo-bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
            <linearGradient id="emerald-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <linearGradient id="cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <linearGradient id="accent-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Squircle Base with Border */}
          <rect
            x="3"
            y="3"
            width="58"
            height="58"
            rx="16"
            fill="url(#logo-bg-grad)"
            stroke="url(#accent-stroke)"
            strokeWidth="1.75"
          />

          {/* Grid subtle lines */}
          <line x1="14" y1="46" x2="50" y2="46" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.6" />
          <line x1="14" y1="34" x2="50" y2="34" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.4" />

          {/* Dynamic Financial Bars */}
          <rect x="15" y="34" width="6" height="12" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <rect x="24" y="27" width="6" height="19" rx="2" fill="url(#emerald-grad)" fillOpacity="0.4" />
          <rect x="33" y="19" width="6" height="27" rx="2" fill="url(#emerald-grad)" fillOpacity="0.75" />
          <rect x="42" y="11" width="6" height="35" rx="2" fill="url(#emerald-grad)" />

          {/* Ascending Trend Line */}
          <path
            d="M 16 38 Q 26 31 34 22 T 48 10"
            fill="none"
            stroke="url(#cyan-grad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* AI / Success Sparkle Nodes */}
          <circle cx="48" cy="10" r="3" fill="#38bdf8" />
          <path
            d="M 48 4 L 49.5 8.5 L 54 10 L 49.5 11.5 L 48 16 L 46.5 11.5 L 42 10 L 46.5 8.5 Z"
            fill="#67e8f9"
          />
          
          {/* Subtle Currency / Geometric Symbol in Lower Center */}
          <circle cx="21" cy="46" r="1.5" fill="#10b981" />
        </svg>
      </div>

      {/* Brand Text */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`font-extrabold tracking-tight bg-gradient-to-l from-emerald-400 via-teal-300 to-cyan-200 bg-clip-text text-transparent ${textClasses[size]}`}>
              جَدْوَاك
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-sans tracking-wide">
              JADWAK
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium -mt-0.5">
            حاسبة الجدوى والتحليل المالي
          </span>
        </div>
      )}
    </div>
  );
};
