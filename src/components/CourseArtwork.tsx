import React, { useState } from 'react';
import {
  Code2,
  Briefcase,
  PenTool,
  BarChart3,
  Megaphone,
  Languages,
  ShieldCheck,
  Smartphone,
  Calculator,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { CourseCategory } from '../types';

interface CourseArtworkProps {
  src?: string;
  alt: string;
  category: CourseCategory;
  visualKey?: string;
  className?: string;
  showCaption?: string;
}

const VISUAL_CONFIG: Record<
  string,
  { bg: string; accent: string; ink: string; pattern: 'grid' | 'arcs' | 'bars' | 'rings' | 'lines' }
> = {
  web: { bg: '#0D261D', accent: '#0B8F62', ink: '#E7F2E8', pattern: 'grid' },
  business: { bg: '#163026', accent: '#48A97C', ink: '#F5FBF4', pattern: 'bars' },
  design: { bg: '#E3EEE4', accent: '#006A47', ink: '#171D19', pattern: 'rings' },
  data: { bg: '#122B22', accent: '#27A173', ink: '#F0F7F1', pattern: 'bars' },
  marketing: { bg: '#E6F1E6', accent: '#006A47', ink: '#171D19', pattern: 'arcs' },
  language: { bg: '#005A3C', accent: '#75C3A1', ink: '#F5FBF4', pattern: 'lines' },
  ai: { bg: '#10241C', accent: '#1F9E70', ink: '#EAF5EB', pattern: 'rings' },
  mobile: { bg: '#18362B', accent: '#56B68B', ink: '#F5FBF4', pattern: 'grid' },
  security: { bg: '#0E1F19', accent: '#0B8F62', ink: '#E6F1E8', pattern: 'grid' },
  finance: { bg: '#E8F0E6', accent: '#006A47', ink: '#171D19', pattern: 'bars' },
  branding: { bg: '#DFECE1', accent: '#006A47', ink: '#171D19', pattern: 'arcs' },
  arabic: { bg: '#006A47', accent: '#9CD4BA', ink: '#F5FBF4', pattern: 'arcs' },
};

function CategoryGlyph({ visualKey, category }: { visualKey?: string; category: CourseCategory }) {
  const cls = 'w-7 h-7';
  if (visualKey === 'ai') return <Sparkles className={cls} strokeWidth={1.6} />;
  if (visualKey === 'mobile') return <Smartphone className={cls} strokeWidth={1.6} />;
  if (visualKey === 'security') return <ShieldCheck className={cls} strokeWidth={1.6} />;
  if (visualKey === 'finance') return <Calculator className={cls} strokeWidth={1.6} />;
  if (visualKey === 'branding') return <PenTool className={cls} strokeWidth={1.6} />;
  switch (category) {
    case 'Teknoloojiyad':
      return <Code2 className={cls} strokeWidth={1.6} />;
    case 'Ganacsi':
      return <Briefcase className={cls} strokeWidth={1.6} />;
    case 'Naqshadeyn':
      return <PenTool className={cls} strokeWidth={1.6} />;
    case 'Xog & AI':
      return <BarChart3 className={cls} strokeWidth={1.6} />;
    case 'Suuqgeyn':
      return <Megaphone className={cls} strokeWidth={1.6} />;
    case 'Luqado':
      return <Languages className={cls} strokeWidth={1.6} />;
    default:
      return <BookOpen className={cls} strokeWidth={1.6} />;
  }
}

export const CourseArtwork: React.FC<CourseArtworkProps> = ({
  src,
  alt,
  category,
  visualKey,
  className = 'aspect-[4/3] w-full',
  showCaption,
}) => {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#E7F2E8] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const key =
    visualKey && VISUAL_CONFIG[visualKey]
      ? visualKey
      : category === 'Teknoloojiyad'
        ? 'web'
        : category === 'Ganacsi'
          ? 'business'
          : category === 'Naqshadeyn'
            ? 'design'
            : category === 'Xog & AI'
              ? 'data'
              : category === 'Suuqgeyn'
                ? 'marketing'
                : 'language';

  const cfg = VISUAL_CONFIG[key];

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-6 select-none ${className}`}
      style={{ backgroundColor: cfg.bg, color: cfg.ink }}
      role="img"
      aria-label={alt}
    >
      {/* Subtle bespoke geometric SVG backdrop matching editorial motif */}
      <svg
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        {cfg.pattern === 'grid' && (
          <>
            <path d="M0 60H400M0 120H400M0 180H400M0 240H400" stroke={cfg.accent} strokeWidth="1" />
            <path d="M80 0V300M160 0V300M240 0V300M320 0V300" stroke={cfg.accent} strokeWidth="1" />
            <rect x="240" y="60" width="80" height="60" fill={cfg.accent} fillOpacity="0.35" />
            <rect x="160" y="180" width="80" height="60" fill={cfg.accent} fillOpacity="0.2" />
          </>
        )}
        {cfg.pattern === 'bars' && (
          <>
            <rect x="48" y="180" width="42" height="120" rx="6" fill={cfg.accent} fillOpacity="0.35" />
            <rect x="108" y="135" width="42" height="165" rx="6" fill={cfg.accent} fillOpacity="0.5" />
            <rect x="168" y="95" width="42" height="205" rx="6" fill={cfg.accent} fillOpacity="0.35" />
            <rect x="228" y="145" width="42" height="155" rx="6" fill={cfg.accent} fillOpacity="0.6" />
            <rect x="288" y="60" width="42" height="240" rx="6" fill={cfg.accent} fillOpacity="0.4" />
          </>
        )}
        {cfg.pattern === 'rings' && (
          <>
            <circle cx="310" cy="80" r="95" stroke={cfg.accent} strokeWidth="1.5" />
            <circle cx="310" cy="80" r="65" stroke={cfg.accent} strokeWidth="1.5" />
            <circle cx="310" cy="80" r="35" fill={cfg.accent} fillOpacity="0.25" />
            <circle cx="110" cy="240" r="80" stroke={cfg.accent} strokeWidth="1" strokeDasharray="6 6" />
          </>
        )}
        {cfg.pattern === 'arcs' && (
          <>
            <path d="M-20 260 Q140 60 320 200 T440 80" stroke={cfg.accent} strokeWidth="2.5" />
            <path d="M-20 220 Q160 30 340 160 T440 40" stroke={cfg.accent} strokeWidth="1.2" />
            <circle cx="315" cy="95" r="44" fill={cfg.accent} fillOpacity="0.25" />
          </>
        )}
        {cfg.pattern === 'lines' && (
          <>
            <path d="M30 270 L370 30" stroke={cfg.accent} strokeWidth="1.5" />
            <path d="M30 220 L320 10" stroke={cfg.accent} strokeWidth="1" />
            <path d="M80 290 L380 80" stroke={cfg.accent} strokeWidth="1" />
            <circle cx="295" cy="205" r="55" stroke={cfg.accent} strokeWidth="1.5" />
          </>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${cfg.accent}28`, color: cfg.ink }}
        >
          <CategoryGlyph visualKey={visualKey} category={category} />
        </div>
        <span className="text-xs font-medium tracking-wide opacity-75">{category}</span>
      </div>

      <div className="relative z-10">
        <p className="font-editorial text-lg leading-snug line-clamp-2 max-w-[90%]">
          {showCaption || alt}
        </p>
      </div>
    </div>
  );
};
