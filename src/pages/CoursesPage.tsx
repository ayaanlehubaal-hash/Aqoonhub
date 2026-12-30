import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  X,
  Clock,
  Star,
} from 'lucide-react';
import {
  Course,
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  CourseCategory,
  CourseLevel,
  CourseReview,
  LanguageItem,
  getCourseEffectiveRating,
  parseCourseDurationHours,
} from '../types';
import { TranslateFn } from '../data/translations';
import { CourseCard } from '../components/CourseCard';

interface CoursesPageProps {
  courses: Course[];
  languagesList: LanguageItem[];
  t: TranslateFn;
  initialSearch: string;
  initialCategory: CourseCategory | 'Dhammaan';
  savedCourseIds: string[];
  reviews?: CourseReview[];
  recentSearches?: string[];
  onRecordSearch?: (q: string) => void;
  onToggleSave: (courseId: string) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenInstructor?: (instructorName: string) => void;
  onAddToCart?: (course: Course) => void;
}

type PriceFilter = 'all' | 'free' | 'paid';
type RatingFilter = 'all' | '4.5' | '4.8';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';
type SortOption = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'newest';

export const CoursesPage: React.FC<CoursesPageProps> = ({
  courses,
  languagesList,
  t,
  initialSearch,
  initialCategory,
  savedCourseIds,
  reviews = [],
  recentSearches = [],
  onRecordSearch,
  onToggleSave,
  onOpenCourse,
  onOpenInstructor,
  onAddToCart,
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [searchFocused, setSearchFocused] = useState(false);
  const [category, setCategory] = useState<CourseCategory | 'Dhammaan'>(initialCategory);
  const [level, setLevel] = useState<CourseLevel | 'Dhammaan'>('Dhammaan');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('all');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const activeLanguages = languagesList.filter((l) => l.active);

  const ratingMap = useMemo(() => {
    const map = new Map<string, number>();
    courses.forEach((c) => {
      map.set(c.id, getCourseEffectiveRating(c, reviews).rating);
    });
    return map;
  }, [courses, reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.shortDescription.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchesCategory = category === 'Dhammaan' || c.category === category;
      const matchesLevel = level === 'Dhammaan' || c.level === level;
      const matchesPrice =
        priceFilter === 'all' ||
        (priceFilter === 'free' && c.price === 0) ||
        (priceFilter === 'paid' && c.price > 0);

      const effRating = ratingMap.get(c.id) ?? c.rating;
      const matchesRating =
        ratingFilter === 'all' || effRating >= Number(ratingFilter);

      const hours = parseCourseDurationHours(c.duration);
      const matchesDuration =
        durationFilter === 'all' ||
        (durationFilter === 'short' && hours < 12) ||
        (durationFilter === 'medium' && hours >= 12 && hours <= 16) ||
        (durationFilter === 'long' && hours > 16);

      const courseLangs = new Set<string>([
        c.primaryLanguage || 'so',
        ...(c.languages || []),
      ]);
      for (const lvl of c.levels) {
        if (lvl.language) courseLangs.add(lvl.language);
        for (const sec of lvl.sections) {
          if (sec.language) courseLangs.add(sec.language);
          for (const les of sec.lessons) {
            if (les.language) courseLangs.add(les.language);
            if (les.subtitles) les.subtitles.forEach((s) => courseLangs.add(s));
          }
        }
      }
      const matchesLanguage = languageFilter === 'all' || courseLangs.has(languageFilter);

      return (
        matchesQuery &&
        matchesCategory &&
        matchesLevel &&
        matchesPrice &&
        matchesRating &&
        matchesDuration &&
        matchesLanguage
      );
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'rating':
        sorted.sort(
          (a, b) => (ratingMap.get(b.id) ?? b.rating) - (ratingMap.get(a.id) ?? a.rating)
        );
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => b.studentsCount - a.studentsCount);
        break;
    }
    return sorted;
  }, [
    courses,
    search,
    category,
    level,
    languageFilter,
    priceFilter,
    ratingFilter,
    durationFilter,
    sortBy,
    ratingMap,
  ]);

  const activeChips: { key: string; label: string; onClear: () => void }[] = [];
  if (search.trim()) {
    activeChips.push({
      key: 'search',
      label: `"${search.trim()}"`,
      onClear: () => setSearch(''),
    });
  }
  if (category !== 'Dhammaan') {
    activeChips.push({
      key: 'category',
      label: category,
      onClear: () => setCategory('Dhammaan'),
    });
  }
  if (level !== 'Dhammaan') {
    activeChips.push({
      key: 'level',
      label: `Heer: ${level}`,
      onClear: () => setLevel('Dhammaan'),
    });
  }
  if (languageFilter !== 'all') {
    const langObj = languagesList.find((l) => l.code === languageFilter);
    activeChips.push({
      key: 'lang',
      label: langObj ? `${langObj.flag} ${langObj.nativeName}` : languageFilter,
      onClear: () => setLanguageFilter('all'),
    });
  }
  if (priceFilter !== 'all') {
    activeChips.push({
      key: 'price',
      label: priceFilter === 'free' ? t('priceFree') : t('pricePaid'),
      onClear: () => setPriceFilter('all'),
    });
  }
  if (ratingFilter !== 'all') {
    activeChips.push({
      key: 'rating',
      label: `★ ${ratingFilter}+`,
      onClear: () => setRatingFilter('all'),
    });
  }
  if (durationFilter !== 'all') {
    const dLabel =
      durationFilter === 'short'
        ? '< 12 saac'
        : durationFilter === 'medium'
        ? '12–16 saac'
        : '16+ saac';
    activeChips.push({
      key: 'duration',
      label: dLabel,
      onClear: () => setDurationFilter('all'),
    });
  }

  const resetFilters = () => {
    setSearch('');
    setCategory('Dhammaan');
    setLevel('Dhammaan');
    setLanguageFilter('all');
    setPriceFilter('all');
    setRatingFilter('all');
    setDurationFilter('all');
    setSortBy('popular');
  };

  const selectCls =
    'px-3.5 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47] dark:focus:border-[#34D399]';

  const renderFilterControls = (stacked = false) => (
    <div className={stacked ? 'space-y-4' : 'flex flex-wrap items-center gap-2.5'}>
      <div className={stacked ? 'space-y-1.5' : ''}>
        {stacked && (
          <label className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
            Luqad
          </label>
        )}
        <select
          aria-label={t('allLanguages')}
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className={`${selectCls} ${stacked ? 'w-full' : ''}`}
        >
          <option value="all">{t('allLanguages')}</option>
          {activeLanguages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.flag} {lang.nativeName}
            </option>
          ))}
        </select>
      </div>

      <div className={stacked ? 'space-y-1.5' : ''}>
        {stacked && (
          <label className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
            Heerka
          </label>
        )}
        <select
          aria-label={t('allLevels')}
          value={level}
          onChange={(e) => setLevel(e.target.value as CourseLevel | 'Dhammaan')}
          className={`${selectCls} ${stacked ? 'w-full' : ''}`}
        >
          <option value="Dhammaan">{t('allLevels')}</option>
          {COURSE_LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className={stacked ? 'space-y-1.5' : ''}>
        {stacked && (
          <label className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
            Qiimaha
          </label>
        )}
        <select
          aria-label={t('allPrices')}
          value={priceFilter}
          onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
          className={`${selectCls} ${stacked ? 'w-full' : ''}`}
        >
          <option value="all">{t('allPrices')}</option>
          <option value="free">{t('priceFree')}</option>
          <option value="paid">{t('pricePaid')}</option>
        </select>
      </div>

      <div className={stacked ? 'space-y-1.5' : ''}>
        {stacked && (
          <label className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
            Qiimeynta
          </label>
        )}
        <select
          aria-label={t('allRatings')}
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value as RatingFilter)}
          className={`${selectCls} ${stacked ? 'w-full' : ''}`}
        >
          <option value="all">{t('allRatings')}</option>
          <option value="4.5">★ 4.5+</option>
          <option value="4.8">★ 4.8+</option>
        </select>
      </div>

      <div className={stacked ? 'space-y-1.5' : ''}>
        {stacked && (
          <label className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
            Muddada
          </label>
        )}
        <select
          aria-label={t('allDurations')}
          value={durationFilter}
          onChange={(e) => setDurationFilter(e.target.value as DurationFilter)}
          className={`${selectCls} ${stacked ? 'w-full' : ''}`}
        >
          <option value="all">{t('allDurations')}</option>
          <option value="short">Gaaban (&lt; 12 saac)</option>
          <option value="medium">Dhexdhexaad (12–16 saac)</option>
          <option value="long">Dheer (16+ saac)</option>
        </select>
      </div>

      <div className={stacked ? 'space-y-1.5' : ''}>
        {stacked && (
          <label className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
            Kala saar
          </label>
        )}
        <select
          aria-label="Kala saar"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className={`${selectCls} ${stacked ? 'w-full' : ''}`}
        >
          <option value="popular">{t('sortPopular')}</option>
          <option value="rating">{t('sortRating')}</option>
          <option value="price-asc">{t('sortPriceAsc')}</option>
          <option value="price-desc">{t('sortPriceDesc')}</option>
          <option value="newest">{t('sortNewest')}</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            {t('coursesTitle')}
          </h1>
          <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
            {t('coursesSubtitle')}
          </p>
        </div>
        <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums shrink-0">
          <span className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            {filtered.length}
          </span>{' '}
          {t('coursesFound')}
        </p>
      </div>

      {/* Category Segmented Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 aqoon-scroll">
        {(['Dhammaan', ...COURSE_CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#006A47] text-white'
                  : 'bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF] hover:border-[#006A47]/40'
              }`}
            >
              {cat === 'Dhammaan' ? t('allCategories') : cat}
            </button>
          );
        })}
      </div>

      {/* Search + Desktop Filters + Mobile Filter Button */}
      <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-4 space-y-3">
        <div className="flex items-stretch gap-3">
          <div className="relative flex-1 min-w-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (search.trim() && onRecordSearch) onRecordSearch(search.trim());
                setSearchFocused(false);
              }}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#E5EEE5] dark:border-[#24382F]"
            >
              <Search className="w-4 h-4 text-[#4E5D53] dark:text-[#A3B8AC] shrink-0" />
              <input
                type="search"
                value={search}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchCoursePlaceholder')}
                className="w-full bg-transparent text-sm text-[#171D19] dark:text-[#ECF4EF] placeholder-[#6B7A70] dark:placeholder-[#7D9487] focus:outline-none"
              />
            </form>

            {searchFocused && !search.trim() && recentSearches.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-[#6B7A70] dark:text-[#8BA396]">
                  <Clock className="w-3 h-3" />
                  {t('recentSearches')}:
                </span>
                {recentSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearch(item);
                      setSearchFocused(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] hover:bg-[#D5E9D7] dark:hover:bg-[#234033] font-medium"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#006A47] text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t('filtersBtn')}</span>
            {activeChips.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-white text-[#006A47] text-[11px] font-bold tabular-nums">
                {activeChips.length}
              </span>
            )}
          </button>
        </div>

        {/* Desktop Filter Bar */}
        <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 pt-1">
          {renderFilterControls(false)}
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7] hover:bg-[#E7F2E8] dark:hover:bg-[#1C3027] rounded-xl transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t('clearAllFilters')}
            </button>
          )}
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] text-xs font-medium hover:bg-[#D5E9D7] dark:hover:bg-[#234033] transition-colors"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="lg:hidden text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7] px-2 py-1 hover:underline"
            >
              {t('clearAllFilters')}
            </button>
          </div>
        )}
      </div>

      {/* Course Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] flex items-center justify-center mx-auto">
            <Star className="w-5 h-5" />
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            {t('noCoursesTitle')}
          </h2>
          <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] max-w-md mx-auto">
            Isku day eray kale ama ka saar qaar ka mid ah shaandheeyayaasha si aad u aragto dhammaan koorsooyinka diyaarka ah.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {t('showAllCourses')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              languagesList={languagesList}
              displayRating={ratingMap.get(course.id) ?? course.rating}
              onOpen={onOpenCourse}
              isSaved={savedCourseIds.includes(course.id)}
              onToggleSave={onToggleSave}
              onOpenInstructor={onOpenInstructor}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0D1F18]/65 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t('filtersBtn')}
        >
          <button
            type="button"
            aria-label="Xir"
            onClick={() => setDrawerOpen(false)}
            className="flex-1"
          />
          <div className="w-[88vw] max-w-sm bg-white dark:bg-[#14221C] h-full flex flex-col shadow-2xl border-s border-[#DCE6DC] dark:border-[#24382F]">
            <div className="px-5 py-4 border-b border-[#DCE6DC] dark:border-[#24382F] flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                {t('filtersBtn')}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-[#4E5D53] dark:text-[#A3B8AC] hover:bg-[#E7F2E8] dark:hover:bg-[#1C3027]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {renderFilterControls(true)}
            </div>
            <div className="p-4 border-t border-[#DCE6DC] dark:border-[#24382F] flex items-center gap-2.5 bg-[#F5FBF4] dark:bg-[#0F1B15]">
              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  setDrawerOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]"
              >
                {t('clearAllFilters')}
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#006A47] text-white text-sm font-semibold tabular-nums"
              >
                Muuji ({filtered.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
