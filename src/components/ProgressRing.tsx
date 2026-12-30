import React from 'react';

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  inverted?: boolean;
  label?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 64,
  strokeWidth = 6,
  inverted = false,
  label,
}) => {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || `${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={
            inverted
              ? 'stroke-white/20'
              : 'stroke-[#E1EFE3] dark:stroke-[#233930]'
          }
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-all duration-500 ${
            inverted
              ? 'stroke-[#9CE0C2]'
              : 'stroke-[#006A47] dark:stroke-[#5FD3A2]'
          }`}
        />
      </svg>
      <span
        className={`absolute font-mono font-semibold tabular-nums ${
          size >= 72 ? 'text-sm' : 'text-xs'
        } ${inverted ? 'text-white' : 'text-[#171D19] dark:text-[#ECF4EF]'}`}
      >
        {clamped}%
      </span>
    </div>
  );
};
