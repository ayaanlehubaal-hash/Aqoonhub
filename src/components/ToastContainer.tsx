import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 end-4 sm:end-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)]"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const tone =
          toast.type === 'success'
            ? 'bg-[#006A47]/95 text-white border-[#0B8F62]/60 shadow-[0_18px_36px_-12px_rgba(0,106,71,0.45)]'
            : toast.type === 'error'
              ? 'bg-[#991B1B]/95 text-white border-[#B91C1C]/60 shadow-[0_18px_36px_-12px_rgba(153,27,27,0.45)]'
              : 'bg-[#13201A]/95 text-white border-[#274034] shadow-[0_18px_36px_-12px_rgba(0,0,0,0.4)]';

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in backdrop-blur-md flex items-start gap-3 px-4 py-3.5 rounded-2xl border ${tone}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-sm leading-snug flex-1 font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Xir fariinta"
              className="p-0.5 opacity-75 hover:opacity-100 rounded-md transition-opacity shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
