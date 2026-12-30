import React from 'react';
import { Loader2 } from 'lucide-react';

export const SkeletonCardGrid: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    role="status"
    aria-label="Waa la soo rarayaa..."
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl overflow-hidden shadow-[0_8px_24px_-16px_rgba(0,106,71,0.12)]"
      >
        <div className="aspect-[4/3] skeleton-shimmer" />
        <div className="p-6 space-y-3.5">
          <div className="h-3 w-28 rounded-md skeleton-shimmer" />
          <div className="h-5 w-4/5 rounded-md skeleton-shimmer" />
          <div className="h-4 w-full rounded-md skeleton-shimmer" />
          <div className="h-4 w-2/3 rounded-md skeleton-shimmer" />
          <div className="pt-4 border-t border-[#EBF2EB] dark:border-[#22362C] flex justify-between">
            <div className="h-4 w-24 rounded-md skeleton-shimmer" />
            <div className="h-4 w-14 rounded-md skeleton-shimmer" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const SpinnerBlock: React.FC<{ label?: string }> = ({ label = 'Fadlan sug...' }) => (
  <div
    className="flex flex-col items-center justify-center gap-3.5 py-16 text-[#006A47] dark:text-[#6EE0B0]"
    role="status"
    aria-live="polite"
  >
    <div className="w-12 h-12 rounded-2xl bg-[#E7F2E8] dark:bg-[#192D24] flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin" />
    </div>
    <span className="text-sm font-medium text-[#4E5D53] dark:text-[#A3B8AC]">{label}</span>
  </div>
);

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-[0_12px_32px_-20px_rgba(0,106,71,0.16)]">
    {icon && (
      <div className="w-14 h-14 rounded-2xl bg-[#E7F2E8] dark:bg-[#192D24] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center mx-auto">
        {icon}
      </div>
    )}
    <h3 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
      {title}
    </h3>
    <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {actionLabel && onAction && (
      <div className="pt-2">
        <button
          type="button"
          onClick={onAction}
          className="px-6 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] active:scale-[0.98] text-white text-sm font-semibold shadow-[0_8px_20px_-8px_rgba(0,106,71,0.5)] transition-all"
        >
          {actionLabel}
        </button>
      </div>
    )}
  </div>
);
