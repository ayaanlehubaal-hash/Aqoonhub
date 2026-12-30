import React, { useState } from 'react';
import { Bookmark, Star, Clock, BookOpen, ShoppingCart } from 'lucide-react';
import { Course, LanguageItem, countCourseLessons } from '../types';
import { getLanguageDisplay } from '../data/translations';
import { CourseArtwork } from './CourseArtwork';

interface CourseCardProps {
  course: Course;
  languagesList?: LanguageItem[];
  onOpen: (courseId: string) => void;
  isSaved?: boolean;
  onToggleSave?: (courseId: string) => void;
  onOpenInstructor?: (instructorName: string) => void;
  onAddToCart?: (course: Course) => void;
  progressPercent?: number;
  displayRating?: number;
  actionSlot?: React.ReactNode;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  languagesList = [],
  onOpen,
  isSaved = false,
  onToggleSave,
  onOpenInstructor,
  onAddToCart,
  progressPercent,
  displayRating,
  actionSlot,
}) => {
  const [popping, setPopping] = useState(false);
  const lessonsCount = countCourseLessons(course);
  const courseLangCodes =
    course.languages && course.languages.length > 0
      ? course.languages
      : [course.primaryLanguage || 'so'];
  const langLabel = courseLangCodes
    .map((code) => getLanguageDisplay(code, languagesList))
    .join(' · ');
  const ratingShown = typeof displayRating === 'number' ? displayRating : course.rating;

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPopping(true);
    window.setTimeout(() => setPopping(false), 320);
    onToggleSave?.(course.id);
  };

  return (
    <article className="group bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl overflow-hidden flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#006A47]/35 dark:hover:border-[#6EE0B0]/35 hover:shadow-[0_22px_42px_-18px_rgba(0,106,71,0.24)] dark:hover:shadow-[0_22px_42px_-18px_rgba(0,0,0,0.6)]">
      <button
        type="button"
        onClick={() => onOpen(course.id)}
        className="text-start block relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006A47] focus-visible:ring-inset"
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <CourseArtwork
            src={course.thumbnail}
            alt={course.title}
            category={course.category}
            visualKey={course.visualKey}
            className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D1F18]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        />
      </button>

      <div className="p-6 flex-1 flex flex-col gap-3">
        {/* Clean unboxed inline metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#4E5D53] dark:text-[#A3B8AC]">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-semibold text-[#006A47] dark:text-[#6EE0B0]">{course.category}</span>
            <span aria-hidden="true">·</span>
            <span>{course.level}</span>
            {course.featured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#A8720C] dark:text-[#F3B749] font-semibold">La Xulay</span>
              </>
            )}
          </div>
          {onToggleSave && (
            <button
              type="button"
              onClick={handleBookmarkClick}
              aria-label={isSaved ? 'Ka saar kuwa kaydsan' : 'Kaydi koorsada'}
              className={`p-1.5 -m-1.5 rounded-xl transition-all shrink-0 active:scale-90 ${
                isSaved
                  ? 'text-[#006A47] dark:text-[#6EE0B0] bg-[#E7F2E8] dark:bg-[#1A3328]'
                  : 'text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#006A47] dark:hover:text-[#6EE0B0] hover:bg-[#F5FBF4] dark:hover:bg-[#182B22]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${popping ? 'animate-bookmark-pop' : ''}`}
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpen(course.id)}
          className="text-start focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-editorial text-[1.18rem] leading-[1.28] font-semibold text-[#171D19] dark:text-[#ECF4EF] group-hover:text-[#006A47] dark:group-hover:text-[#6EE0B0] transition-colors line-clamp-2">
            {course.title}
          </h3>
        </button>

        <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed line-clamp-2">
          {course.shortDescription}
        </p>

        <div className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] truncate">
          {onOpenInstructor ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenInstructor(course.instructorName);
              }}
              className="hover:text-[#006A47] dark:hover:text-[#6EE0B0] hover:underline transition-colors font-medium"
            >
              {course.instructorName}
            </button>
          ) : (
            <span className="font-medium">{course.instructorName}</span>
          )}
          <span aria-hidden="true"> · </span>
          <span className="text-[#006A47] dark:text-[#6EE0B0] font-medium">{langLabel}</span>
        </div>

        {/* Inline progress bar when shown on Student Dashboard */}
        {typeof progressPercent === 'number' && (
          <div className="pt-1">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#4E5D53] dark:text-[#A3B8AC]">Horumarka</span>
              <span className="font-mono tabular-nums font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                {progressPercent}%
              </span>
            </div>
            <div className="h-2 w-full bg-[#E7F2E8] dark:bg-[#1E332A] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#006A47] to-[#0B8F62] dark:from-[#0B8F62] dark:to-[#6EE0B0] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-[#EBF2EB] dark:border-[#20332A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              <Star className="w-3.5 h-3.5 text-[#C98A18]" fill="#C98A18" />
              {ratingShown.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              {lessonsCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {course.duration}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
              {course.price === 0 ? (
                <span className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                  Bilaash
                </span>
              ) : (
                <>
                  <span className="text-base font-bold text-[#171D19] dark:text-[#ECF4EF]">
                    ${course.price}
                  </span>
                  {course.originalPrice && course.originalPrice > course.price && (
                    <span className="text-xs text-[#728277] dark:text-[#7E9689] line-through">
                      ${course.originalPrice}
                    </span>
                  )}
                </>
              )}
            </div>
            {onAddToCart && course.price > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(course);
                }}
                aria-label={`Ku dar gaadhiga: ${course.title}`}
                title="Ku dar gaadhiga"
                className="p-2 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-[#006A47] dark:text-[#6EE0B0] hover:bg-[#006A47] hover:text-white hover:border-[#006A47] dark:hover:bg-[#0B8F62] dark:hover:text-white active:scale-95 transition-all"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {actionSlot && <div className="pt-2">{actionSlot}</div>}
      </div>
    </article>
  );
};
