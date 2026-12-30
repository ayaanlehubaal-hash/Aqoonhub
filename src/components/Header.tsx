import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Bookmark,
  BookOpen,
  CheckCheck,
  ChevronDown,
  Clock,
  Globe,
  HelpCircle,
  Home,
  Megaphone,
  Menu,
  Moon,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react';
import {
  COURSE_CATEGORIES,
  Course,
  CourseCategory,
  LanguageItem,
  NotificationItem,
  PageRoute,
  UserProfile,
} from '../types';
import { TranslateFn } from '../data/translations';

interface HeaderProps {
  currentPage: PageRoute;
  user: UserProfile | null;
  courses: Course[];
  languages: LanguageItem[];
  activeLang: string;
  isDark: boolean;
  notifications: NotificationItem[];
  recentSearches: string[];
  wishlistCount: number;
  cartCount?: number;
  t: TranslateFn;
  onChangeLang: (code: string) => void;
  onToggleDark: () => void;
  onNavigate: (page: PageRoute) => void;
  onOpenCourse: (courseId: string) => void;
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (cat: CourseCategory) => void;
  onClearRecentSearches: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onOpenWishlist: () => void;
  onLogout: () => void;
}

export const AqoonHubMark: React.FC<{ inverted?: boolean }> = ({ inverted = false }) => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect width="28" height="28" rx="8" fill={inverted ? '#F5FBF4' : '#006A47'} />
    <path
      d="M7.5 19.5L14 7.5L20.5 19.5"
      stroke={inverted ? '#006A47' : '#F5FBF4'}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.2 15.8H17.8"
      stroke={inverted ? '#0B8F62' : '#9CE0C2'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

const NOTIF_ICONS: Record<NotificationItem['type'], React.ReactNode> = {
  course: <BookOpen className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" />,
  quiz: <HelpCircle className="w-4 h-4 text-[#0B8F62] dark:text-[#6EE0B0]" />,
  certificate: <Award className="w-4 h-4 text-[#C98A18]" />,
  admin: <Megaphone className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" />,
  enrolment: <CheckCheck className="w-4 h-4 text-[#0B8F62] dark:text-[#6EE0B0]" />,
};

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  user,
  courses,
  languages,
  activeLang,
  isDark,
  notifications,
  recentSearches,
  wishlistCount,
  cartCount = 0,
  t,
  onChangeLang,
  onToggleDark,
  onNavigate,
  onOpenCourse,
  onSearchSubmit,
  onSelectCategory,
  onClearRecentSearches,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenWishlist,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const langRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const activeLanguages = languages.filter((l) => l.active);
  const currentLangItem =
    languages.find((l) => l.code === activeLang) || activeLanguages[0] || languages[0];

  const userNotifications = useMemo(() => {
    if (!user) return [];
    return notifications
      .filter((n) => n.userId === 'all' || n.userId === user.uid)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [notifications, user]);

  const unreadCount = useMemo(() => {
    if (!user) return 0;
    return userNotifications.filter((n) => !(n.readBy || []).includes(user.uid)).length;
  }, [userNotifications, user]);

  // Live search suggestions across courses, categories, and instructors
  const suggestions = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return { courses: [], categories: [], instructors: [] };

    const matchingCourses = courses
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.instructorName.toLowerCase().includes(q) ||
          c.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchingCategories = COURSE_CATEGORIES.filter((cat) =>
      cat.toLowerCase().includes(q)
    ).slice(0, 3);

    const instructorsSet = Array.from(
      new Set(
        courses
          .map((c) => c.instructorName)
          .filter((name) => name.toLowerCase().includes(q))
      )
    ).slice(0, 3);

    return {
      courses: matchingCourses,
      categories: matchingCategories,
      instructors: instructorsSet,
    };
  }, [searchValue, courses]);

  const hasAnySuggestion =
    suggestions.courses.length > 0 ||
    suggestions.categories.length > 0 ||
    suggestions.instructors.length > 0;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: { label: string; page: PageRoute }[] = [
    { label: t('navHome'), page: 'home' },
    { label: t('navCourses'), page: 'courses' },
    { label: t('navBundles'), page: 'bundles' },
    { label: t('navInstructors'), page: 'instructors' },
    { label: t('navBlog'), page: 'blog' },
  ];

  const mobileExtraLinks: { label: string; page: PageRoute }[] = [
    { label: t('navLiveClasses'), page: 'live-classes' },
    { label: t('navFaq'), page: 'faq' },
    { label: t('navAbout'), page: 'about' },
    { label: t('navContact'), page: 'contact' },
  ];

  if (user) {
    navItems.push({
      label: user.role === 'admin' ? t('navAdmin') : t('navStudent'),
      page: user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard',
    });
  }

  const handleNav = (page: PageRoute) => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
    onNavigate(page);
  };

  const submitSearch = (q: string) => {
    const trimmed = q.trim();
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setSearchValue(trimmed);
    onSearchSubmit(trimmed);
  };

  const renderSuggestionsBody = () => {
    const q = searchValue.trim();
    if (!q) {
      return (
        <div className="p-3 space-y-2">
          <div className="flex items-center justify-between px-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7A70] dark:text-[#89A295]">
              {t('recentSearches')}
            </span>
            {recentSearches.length > 0 && (
              <button
                type="button"
                onClick={onClearRecentSearches}
                className="text-[11px] font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
              >
                {t('clearRecent')}
              </button>
            )}
          </div>
          {recentSearches.length === 0 ? (
            <p className="text-xs text-[#6B7A70] dark:text-[#89A295] px-2 py-2">
              Qor magac koorso, qayb, ama macallin si aad u sahamiso.
            </p>
          ) : (
            <div className="space-y-0.5">
              {recentSearches.slice(0, 5).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => submitSearch(term)}
                  className="w-full px-2.5 py-2 rounded-lg text-start text-sm text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1E332A] flex items-center gap-2 transition-colors"
                >
                  <Clock className="w-3.5 h-3.5 text-[#6B7A70] shrink-0" />
                  <span className="truncate">{term}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (!hasAnySuggestion) {
      return (
        <div className="p-5 text-center space-y-2">
          <p className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
            {t('noSearchSuggestions')}
          </p>
          <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">
            Isku day eray kale sida “React”, “Excel”, ama “Carabi”.
          </p>
        </div>
      );
    }

    return (
      <div className="p-2.5 space-y-3 max-h-[380px] overflow-y-auto aqoon-scroll">
        {suggestions.courses.length > 0 && (
          <div className="space-y-1">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7A70] dark:text-[#89A295]">
              Koorsooyinka
            </p>
            {suggestions.courses.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSearchFocused(false);
                  setMobileSearchOpen(false);
                  setSearchValue('');
                  onOpenCourse(c.id);
                }}
                className="w-full px-2.5 py-2 rounded-lg text-start hover:bg-[#F5FBF4] dark:hover:bg-[#1E332A] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF] truncate">
                    {c.title}
                  </p>
                  <p className="text-xs text-[#6B7A70] dark:text-[#89A295] truncate">
                    {c.category} · {c.instructorName}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#006A47] dark:text-[#6EE0B0] shrink-0">
                  {c.price === 0 ? 'Bilaash' : `$${c.price}`}
                </span>
              </button>
            ))}
          </div>
        )}

        {suggestions.categories.length > 0 && (
          <div className="space-y-1 pt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7A70] dark:text-[#89A295]">
              Qaybaha
            </p>
            <div className="flex flex-wrap gap-1.5 px-2 pb-1">
              {suggestions.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSearchFocused(false);
                    setMobileSearchOpen(false);
                    setSearchValue('');
                    onSelectCategory(cat);
                  }}
                  className="px-3 py-1 rounded-lg bg-[#E7F2E8] dark:bg-[#1E332A] text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:bg-[#D5E9D7] dark:hover:bg-[#274337] transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {suggestions.instructors.length > 0 && (
          <div className="space-y-1 pt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7A70] dark:text-[#89A295]">
              Macallimiinta
            </p>
            {suggestions.instructors.map((inst) => (
              <button
                key={inst}
                type="button"
                onClick={() => submitSearch(inst)}
                className="w-full px-2.5 py-1.5 rounded-lg text-start text-sm text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1E332A] flex items-center gap-2 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#006A47] dark:text-[#6EE0B0] shrink-0" />
                <span className="truncate">{inst}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t('skipToContent')}
      </a>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#F5FBF4]/88 dark:bg-[#0A130F]/88 backdrop-blur-xl border-b border-[#DCE6DC] dark:border-[#20332A] shadow-[0_10px_30px_-20px_rgba(0,106,71,0.22)]'
            : 'bg-[#F5FBF4]/72 dark:bg-[#0A130F]/72 backdrop-blur-md border-b border-[#DCE6DC]/60 dark:border-[#20332A]/60'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 lg:gap-5 transition-all duration-300 ${
            scrolled ? 'h-[60px]' : 'h-[68px]'
          }`}
        >
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="inline-flex items-center gap-2 text-[#171D19] dark:text-[#ECF4EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006A47] rounded-lg"
          >
            <AqoonHubMark />
            <span className="font-editorial text-xl font-bold tracking-tight">AqoonHub</span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Hagitaanka ugu muhiimsan"
            className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-[#4E5D53] dark:text-[#A8BCB0]"
          >
            {navItems.map((item) => {
              const active =
                currentPage === item.page ||
                (item.page === 'courses' && currentPage === 'course-detail') ||
                (item.page === 'instructors' && currentPage === 'instructor-detail') ||
                (item.page === 'blog' && currentPage === 'blog-detail');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#006A47] dark:text-[#6EE0B0] font-semibold'
                      : 'hover:text-[#171D19] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute start-0 end-0 -bottom-[20px] h-[2px] rounded-full bg-[#006A47] dark:bg-[#6EE0B0] origin-center transition-transform duration-200 ${
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-75 opacity-60'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Desktop Global Search with Live Suggestions */}
          <div ref={searchRef} className="hidden xl:block relative flex-1 max-w-xs">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(searchValue);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#15241E] border border-[#DCE6DC] dark:border-[#24382F] focus-within:border-[#006A47] dark:focus-within:border-[#6EE0B0] transition-colors"
            >
              <Search className="w-4 h-4 text-[#6B7A70] dark:text-[#89A295] shrink-0" />
              <input
                type="search"
                value={searchValue}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={t('globalSearchPlaceholder')}
                aria-label={t('globalSearchPlaceholder')}
                className="w-full bg-transparent text-xs text-[#171D19] dark:text-[#ECF4EF] placeholder-[#6B7A70] dark:placeholder-[#7A9487] focus:outline-none"
              />
            </form>

            {searchFocused && (
              <div className="absolute start-0 mt-2 w-80 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl shadow-[0_18px_40px_-14px_rgba(0,106,71,0.22)] z-50 overflow-hidden">
                {renderSuggestionsBody()}
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search icon button for tablet/mobile */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Raadi koorsooyin"
              className="xl:hidden p-2 rounded-lg text-[#4E5D53] dark:text-[#A8BCB0] hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] hover:text-[#006A47] dark:hover:text-[#6EE0B0] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Cart Shortcut */}
            <button
              type="button"
              onClick={() => handleNav('checkout')}
              aria-label={`${t('cartLabel')}${cartCount > 0 ? ` (${cartCount})` : ''}`}
              title={t('cartLabel')}
              className="relative p-2 rounded-lg text-[#4E5D53] dark:text-[#A8BCB0] hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] hover:text-[#006A47] dark:hover:text-[#6EE0B0] transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#006A47] dark:bg-[#0B8F62] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Wishlist / Saved Shortcut */}
            {user && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={t('wishlistLabel')}
                className="hidden sm:inline-flex relative p-2 rounded-lg text-[#4E5D53] dark:text-[#A8BCB0] hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] hover:text-[#006A47] dark:hover:text-[#6EE0B0] transition-colors"
              >
                <Bookmark className="w-4 h-4" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#006A47] dark:bg-[#0B8F62] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {/* Profile Settings Shortcut */}
            {user && (
              <button
                type="button"
                onClick={() => handleNav('profile')}
                aria-label={t('navProfile')}
                title={t('navProfile')}
                className="hidden lg:inline-flex p-2 rounded-lg text-[#4E5D53] dark:text-[#A8BCB0] hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] hover:text-[#006A47] dark:hover:text-[#6EE0B0] transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}

            {/* Notifications Bell */}
            {user && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((p) => !p)}
                  aria-label={t('notificationsLabel')}
                  aria-expanded={notifOpen}
                  className="relative p-2 rounded-lg text-[#4E5D53] dark:text-[#A8BCB0] hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] hover:text-[#006A47] dark:hover:text-[#6EE0B0] transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute end-0 mt-2 w-[300px] sm:w-[360px] bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl shadow-[0_18px_40px_-14px_rgba(0,106,71,0.22)] z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#EBF2EB] dark:border-[#24382F] flex items-center justify-between gap-2 bg-[#F5FBF4] dark:bg-[#101B16]">
                      <span className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                        {t('notificationsLabel')}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllNotificationsRead}
                          className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
                        >
                          {t('markAllRead')}
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto aqoon-scroll divide-y divide-[#EBF2EB] dark:divide-[#20332A]">
                      {userNotifications.length === 0 ? (
                        <p className="text-xs text-[#6B7A70] dark:text-[#89A295] text-center py-8 px-4">
                          {t('noNotifications')}
                        </p>
                      ) : (
                        userNotifications.slice(0, 12).map((n) => {
                          const isRead = (n.readBy || []).includes(user.uid);
                          return (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                onMarkNotificationRead(n.id);
                                setNotifOpen(false);
                                if (n.courseId) onOpenCourse(n.courseId);
                              }}
                              className={`w-full text-start px-4 py-3 flex items-start gap-3 transition-colors ${
                                isRead
                                  ? 'bg-transparent hover:bg-[#F5FBF4] dark:hover:bg-[#192B23]'
                                  : 'bg-[#E7F2E8]/55 dark:bg-[#173026]/70 hover:bg-[#E7F2E8] dark:hover:bg-[#1E3B2F]'
                              }`}
                            >
                              <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#1A2D25] border border-[#DCE6DC] dark:border-[#24382F] flex items-center justify-center shrink-0 mt-0.5">
                                {NOTIF_ICONS[n.type]}
                              </div>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] leading-snug">
                                    {n.title}
                                  </p>
                                  {!isRead && (
                                    <span className="w-2 h-2 rounded-full bg-[#006A47] dark:bg-[#6EE0B0] shrink-0 mt-1" />
                                  )}
                                </div>
                                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] line-clamp-2 leading-relaxed">
                                  {n.message}
                                </p>
                                <p className="text-[10px] text-[#6B7A70] dark:text-[#7E9689] tabular-nums pt-0.5">
                                  {new Date(n.createdAt).toLocaleDateString('so-SO')}
                                </p>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? t('lightModeLabel') : t('darkModeLabel')}
              title={isDark ? t('lightModeLabel') : t('darkModeLabel')}
              className="p-2 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] bg-white dark:bg-[#15241E] text-[#171D19] dark:text-[#ECF4EF] hover:border-[#006A47]/40 dark:hover:border-[#6EE0B0]/40 transition-colors shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F3B749]" /> : <Moon className="w-4 h-4 text-[#006A47]" />}
            </button>

            {/* Language Switcher */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-expanded={langMenuOpen}
                aria-label="Dooro luqadda"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] bg-white dark:bg-[#15241E] hover:border-[#006A47]/40 dark:hover:border-[#6EE0B0]/40 text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-[#006A47] dark:text-[#6EE0B0]" />
                <span>{currentLangItem?.flag}</span>
                <span className="hidden 2xl:inline">
                  {currentLangItem?.nativeName || activeLang.toUpperCase()}
                </span>
                <span className="2xl:hidden uppercase">{activeLang}</span>
                <ChevronDown className="w-3 h-3 text-[#4E5D53] dark:text-[#A8BCB0]" />
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 mt-2 w-48 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-xl shadow-[0_14px_30px_-10px_rgba(0,106,71,0.22)] py-1.5 z-50"
                >
                  {activeLanguages.map((lang) => {
                    const selected = lang.code === activeLang;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onChangeLang(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-start text-sm flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-[#E7F2E8] dark:bg-[#1A352A] text-[#006A47] dark:text-[#6EE0B0] font-semibold'
                            : 'text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#192B23]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0 truncate">
                          <span>{lang.flag}</span>
                          <span className="truncate">{lang.nativeName}</span>
                        </span>
                        <span className="text-[10px] font-mono uppercase text-[#6B7A70] dark:text-[#89A295] shrink-0">
                          {lang.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center">
              {user ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-3.5 py-2 text-xs lg:text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] border border-[#006A47]/25 dark:border-[#6EE0B0]/30 hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {t('navLogout')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="px-4 py-2 text-xs lg:text-sm font-semibold text-white bg-[#006A47] hover:bg-[#0B8F62] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {t('navLogin')}
                </button>
              )}
            </div>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Xir liiska' : 'Fur liiska'}
              className="md:hidden p-2 rounded-lg text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] transition-colors shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#DCE6DC] dark:border-[#22352C] bg-white dark:bg-[#121F1A] px-4 py-4 space-y-1">
            {[...navItems, ...mobileExtraLinks, ...(user ? [{ label: t('navProfile'), page: 'profile' as PageRoute }] : [])].map((item) => {
              const active =
                currentPage === item.page ||
                (item.page === 'courses' && currentPage === 'course-detail') ||
                (item.page === 'instructors' && currentPage === 'instructor-detail') ||
                (item.page === 'blog' && currentPage === 'blog-detail');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`w-full text-start px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#E7F2E8] dark:bg-[#1A352A] text-[#006A47] dark:text-[#6EE0B0] font-semibold'
                      : 'text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#192B23]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('checkout')}
              className="w-full text-start px-3 py-3 rounded-lg text-sm font-medium text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#192B23] flex items-center justify-between"
            >
              <span>{t('navCheckout')}</span>
              {cartCount > 0 && (
                <span className="text-xs font-mono font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                  {cartCount}
                </span>
              )}
            </button>
            <div className="pt-3 mt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="w-full py-3 rounded-lg text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] border border-[#006A47]/30 dark:border-[#6EE0B0]/30 hover:bg-[#E7F2E8] dark:hover:bg-[#1B2F26] transition-colors"
                >
                  {t('navLogout')} ({user.name.split(' ')[0]})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="w-full py-3 rounded-lg text-sm font-semibold text-white bg-[#006A47] hover:bg-[#0B8F62] transition-colors"
                >
                  {t('navLogin')}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile / Tablet Global Search Overlay */}
      {mobileSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D1F18]/70 backdrop-blur-sm flex items-start justify-center p-4 pt-14"
          role="dialog"
          aria-modal="true"
          aria-label={t('globalSearchPlaceholder')}
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl shadow-2xl overflow-hidden">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(searchValue);
              }}
              className="flex items-center gap-2.5 px-4 py-3 border-b border-[#EBF2EB] dark:border-[#24382F]"
            >
              <Search className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0] shrink-0" />
              <input
                autoFocus
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={t('globalSearchPlaceholder')}
                className="flex-1 bg-transparent text-sm text-[#171D19] dark:text-[#ECF4EF] placeholder-[#6B7A70] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                aria-label="Xir raadinta"
                className="p-1 rounded-lg text-[#4E5D53] dark:text-[#A8BCB0] hover:bg-[#E7F2E8] dark:hover:bg-[#1E332A]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
            {renderSuggestionsBody()}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Hagitaanka mobilka"
        className="md:hidden no-print fixed bottom-0 inset-x-0 z-40 bg-white/92 dark:bg-[#0C1712]/92 backdrop-blur-xl border-t border-[#DCE6DC] dark:border-[#20332A] px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-8px_24px_-16px_rgba(0,106,71,0.2)]"
      >
        <button
          type="button"
          onClick={() => handleNav('home')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            currentPage === 'home'
              ? 'text-[#006A47] dark:text-[#6EE0B0] font-semibold'
              : 'text-[#6B7A70] dark:text-[#89A295]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>{t('navHome')}</span>
        </button>
        <button
          type="button"
          onClick={() => handleNav('courses')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            currentPage === 'courses' || currentPage === 'course-detail'
              ? 'text-[#006A47] dark:text-[#6EE0B0] font-semibold'
              : 'text-[#6B7A70] dark:text-[#89A295]'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>{t('navCourses')}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium text-[#6B7A70] dark:text-[#89A295]"
        >
          <Search className="w-5 h-5" />
          <span>Raadi</span>
        </button>
        <button
          type="button"
          onClick={() => (user ? onOpenWishlist() : handleNav('auth'))}
          className="relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium text-[#6B7A70] dark:text-[#89A295]"
        >
          <Bookmark className="w-5 h-5" />
          {user && wishlistCount > 0 && (
            <span className="absolute top-0 end-2 min-w-[14px] h-3.5 px-0.5 rounded-full bg-[#006A47] text-white text-[9px] font-bold flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
          <span>{t('wishlistLabel')}</span>
        </button>
        <button
          type="button"
          onClick={() =>
            handleNav(
              user ? (user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard') : 'auth'
            )
          }
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            currentPage === 'student-dashboard' ||
            currentPage === 'admin-dashboard' ||
            currentPage === 'auth'
              ? 'text-[#006A47] dark:text-[#6EE0B0] font-semibold'
              : 'text-[#6B7A70] dark:text-[#89A295]'
          }`}
        >
          <User className="w-5 h-5" />
          <span>{user ? (user.role === 'admin' ? t('navAdmin') : t('navStudent')) : t('navLogin')}</span>
        </button>
      </nav>
    </>
  );
};
