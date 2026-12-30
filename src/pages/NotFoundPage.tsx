import React from 'react';
import { ArrowLeft, BookOpen, Compass } from 'lucide-react';
import { PageRoute } from '../types';

interface NotFoundPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
    <div className="w-16 h-16 rounded-2xl bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center mx-auto">
      <Compass className="w-8 h-8" aria-hidden="true" />
    </div>
    <p className="font-mono text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] tracking-widest">
      404
    </p>
    <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
      Boggan lama helin
    </h1>
    <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] max-w-md mx-auto leading-relaxed">
      Waan ka xunnahay, ciwaanka aad raadinayso ma jiro ama waa la raray. Waxaad ku noqon kartaa bogga hore ama sahamin kartaa koorsooyinka.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        Ku noqo Bogga Hore
      </button>
      <button
        type="button"
        onClick={() => onNavigate('courses')}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] bg-white dark:bg-[#14221C] text-[#171D19] dark:text-[#ECF4EF] hover:border-[#006A47]/40 text-sm font-semibold transition-colors"
      >
        <BookOpen className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" aria-hidden="true" />
        Eeg Koorsooyinka
      </button>
    </div>
  </div>
);
