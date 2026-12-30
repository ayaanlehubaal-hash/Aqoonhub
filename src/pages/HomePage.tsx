import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  ChevronDown,
  Code2,
  Briefcase,
  PenTool,
  BarChart3,
  Megaphone,
  Languages,
  Check,
  Play,
  Flame,
  Layers,
  Radio,
  Users,
  Newspaper,
  Star,
  Award,
  Globe,
  TrendingUp,
} from 'lucide-react';
import {
  Course,
  COURSE_CATEGORIES,
  CourseCategory,
  CourseReview,
  EnrolmentRecord,
  LanguageItem,
  PageRoute,
  UserProfile,
  calculateStreakDays,
  findLessonLocation,
  getAllCourseLessons,
  getCourseEffectiveRating,
} from '../types';
import { TranslateFn } from '../data/translations';
import { MEDIA_ASSETS } from '../data/seedCourses';
import { CourseCard } from '../components/CourseCard';
import { ProgressRing } from '../components/ProgressRing';
import { AnimatedCounter, RevealSection } from '../components/MotionPrimitives';

interface HomePageProps {
  courses: Course[];
  languagesList: LanguageItem[];
  t: TranslateFn;
  savedCourseIds: string[];
  user?: UserProfile | null;
  enrolments?: EnrolmentRecord[];
  reviews?: CourseReview[];
  onToggleSave: (courseId: string) => void;
  onOpenCourse: (courseId: string) => void;
  onResumeCourse?: (course: Course, lessonId: string) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenAuthSignup?: () => void;
  onSearchCourses: (query: string) => void;
  onSelectCategory: (cat: CourseCategory) => void;
  onOpenInstructor?: (instructorName: string) => void;
  onAddToCart?: (course: Course) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const CATEGORY_ICONS: Record<CourseCategory, React.ReactNode> = {
  Teknoloojiyad: <Code2 className="w-5 h-5" strokeWidth={1.7} />,
  Ganacsi: <Briefcase className="w-5 h-5" strokeWidth={1.7} />,
  Naqshadeyn: <PenTool className="w-5 h-5" strokeWidth={1.7} />,
  'Xog & AI': <BarChart3 className="w-5 h-5" strokeWidth={1.7} />,
  Suuqgeyn: <Megaphone className="w-5 h-5" strokeWidth={1.7} />,
  Luqado: <Languages className="w-5 h-5" strokeWidth={1.7} />,
};

const CATEGORY_SUBTITLES: Record<CourseCategory, string> = {
  Teknoloojiyad: 'Web, Mobile, Amniga Internetka',
  Ganacsi: 'Hogaamin, Qorshe, Xisaabaad',
  Naqshadeyn: 'UI/UX, Figma, Brand Identity',
  'Xog & AI': 'Excel, SQL, Power BI, Python',
  Suuqgeyn: 'Meta Ads, TikTok, SEO',
  Luqado: 'Ingiriisi & Carabi Shaqo',
};

const POPULAR_CHIPS = ['React', 'Excel', 'UI/UX', 'AI', 'Carabi'];

const MARQUEE_ITEMS = [
  'Muqdisho',
  'Hargeysa',
  'Garoowe',
  'Boosaaso',
  'Kismaayo',
  'Nairobi',
  'London',
  'Minneapolis',
  'React & Web',
  'Data & AI',
  'UI/UX Design',
  'Ganacsi Casri ah',
];

const HERO_AVATARS = [
  { initials: 'XC', bg: 'bg-[#006A47] text-white' },
  { initials: 'SM', bg: 'bg-[#0B8F62] text-white' },
  { initials: 'CN', bg: 'bg-[#1D4E3B] text-white' },
  { initials: 'FA', bg: 'bg-[#3A7D5C] text-white' },
];

const FAQS = [
  {
    q: 'Sidee u shaqeeyaan koorsooyinka AqoonHub?',
    a: 'Koorso kasta waxay u qaybsan tahay Heerar (Levels) iyo Qaybo (Modules) leh muuqaallo gaagaaban oo af-Soomaali nadiif ah lagu sharaxay. Waxaad daawan kartaa waqtiga kugu habboon adigoo isticmaalaya telefoon ama kumbiyuutar.',
  },
  {
    q: 'Ma heli karaa shahaado marka aan dhammeeyo koorsada?',
    a: 'Haa. Marka aad dhammayso boqolkiiba boqol (100%) casharrada koorsada, shahaadadaadu si toos ah ayay uga soo baxaysaa Bogga Ardayga adigoo daabacan kara ama PNG ahaan u soo dejisan kara.',
  },
  {
    q: 'Imtixaannada qaybuhu sidee u shaqeeyaan?',
    a: 'Qaybaha koorsooyinka qaarkood waxay leeyihiin imtixaan kooban oo jawaabo degdeg ah leh. Haddii aad gaarto 70% ama ka badan waad baasaysaa, waxaadna dib u qaadan kartaa wakhti kasta si aad dhibcahaaga u hagaajiso.',
  },
  {
    q: 'Ma jiraan koorsooyin ku habboon qofka bilowga ah?',
    a: 'Haa. In ka badan kala bar koorsooyinkayaga waxay ka bilaabmaan heerka Bilow (eber), una baahan yihiin kaliya xiise iyo rabitaan barasho.',
  },
  {
    q: 'Ma la xiriiri karaa macallinka haddii aan su’aal qabo?',
    a: 'Haa. Waxaad su’aalahaaga si toos ah ugu soo gudbin kartaa bogga Nala Soo Xiriir ama qaybta faallooyinka koorsada, kooxda macallimiintuna waxay kuugu jawaabi doonaan 24 saac gudahood.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Xamse Cabdiraxmaan',
    initials: 'XC',
    role: 'Frontend Developer · Muqdisho',
    quote:
      'Lix bilood ka hor waxaan ka shaqaynayay dukaanka qoyska anigoo aan aqoon u lahayn koodhka. Koorsada React ee AqoonHub ka dib, hadda waxaan fogaan uga shaqeeyaa shirkad teknoolojiyad ah.',
  },
  {
    name: 'Samsam Maxamed Cali',
    initials: 'SM',
    role: 'Xiriiriye Suuqgeyn · Hargeysa',
    quote:
      'Waxaa i soo jiitay sida wax walba loogu sharaxay tusaalooyin ka yimid suuqa Soomaalida. Xayeysiisyada aan baraha bulshada u sameeyay waxay kordhiyeen iibka ganacsigeenna 65% rubucii ugu dambeeyay.',
  },
  {
    name: 'Cabdiraxmaan Nuur',
    initials: 'CN',
    role: 'Data Analyst · Nairobi',
    quote:
      'Koorsada Excel, SQL iyo Power BI waxay i siisay aqoon ficil ah oo aan ku gudbay wareysigaygii shaqo. Waa madal Soomaaliyeed oo leh tayo caalami ah.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  courses,
  languagesList,
  t,
  savedCourseIds,
  user,
  enrolments = [],
  reviews = [],
  onToggleSave,
  onOpenCourse,
  onResumeCourse,
  onNavigate,
  onOpenAuthSignup,
  onSearchCourses,
  onSelectCategory,
  onOpenInstructor,
  onAddToCart,
  onNotify,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const featuredCourses = courses.filter((c) => c.featured).slice(0, 6);
  const displayFeatured =
    featuredCourses.length >= 3 ? featuredCourses : courses.slice(0, 6);

  const heroTitleText = t('heroTitle');
  const heroTitleWords = heroTitleText.trim().split(/\s+/);
  const heroAccentWord = heroTitleWords.length > 1 ? heroTitleWords.pop() : '';
  const heroPrefix = heroTitleWords.join(' ');

  const continueLearning = useMemo(() => {
    if (!user || enrolments.length === 0) return null;
    const myEnrols = enrolments
      .filter((e) => e.userId === user.uid)
      .sort((a, b) => (b.enrolledAt || '').localeCompare(a.enrolledAt || ''));

    const inProgress = myEnrols.find((en) => {
      const c = courses.find((item) => item.id === en.courseId);
      if (!c) return false;
      const total = getAllCourseLessons(c).length;
      return total > 0 && en.completedLessonIds.length < total;
    });

    const chosen = inProgress || myEnrols[0];
    if (!chosen) return null;
    const course = courses.find((c) => c.id === chosen.courseId);
    if (!course) return null;

    const allLessons = getAllCourseLessons(course);
    const total = allLessons.length;
    const done = chosen.completedLessonIds.length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    const targetLessonId =
      chosen.lastLessonId && allLessons.some((l) => l.id === chosen.lastLessonId)
        ? chosen.lastLessonId
        : allLessons.find((l) => !chosen.completedLessonIds.includes(l.id))?.id ||
          allLessons[0]?.id;

    if (!targetLessonId) return null;
    const location = findLessonLocation(course, targetLessonId);
    const streakDays = calculateStreakDays(myEnrols.flatMap((e) => e.activityDates || []));

    return {
      course,
      enrolment: chosen,
      lessonId: targetLessonId,
      location,
      percent,
      done,
      total,
      streakDays,
    };
  }, [user, enrolments, courses]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchCourses(heroQuery.trim());
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      onNotify('Fadlan geli cinwaan email oo sax ah.', 'error');
      return;
    }
    setNewsletterEmail('');
    onNotify('Mahadsanid! Waxaad ku biirtay liiska wargelinta AqoonHub.', 'success');
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. Layered Editorial Hero with Subtle Somali Geometric Motif */}
      <section className="relative overflow-hidden bg-[#F5FBF4] dark:bg-[#0A130F]">
        <div
          aria-hidden="true"
          className="absolute inset-0 somali-motif dark:somali-motif-dark opacity-70 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 end-[-6rem] w-[420px] h-[420px] rounded-full bg-[#0B8F62]/10 dark:bg-[#0B8F62]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-[-5rem] w-[320px] h-[320px] rounded-full bg-[#006A47]/8 dark:bg-[#006A47]/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-20 pb-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="animate-hero-enter inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#006A47] dark:text-[#6EE0B0]">
                <span className="w-6 h-[2px] rounded-full bg-[#006A47] dark:bg-[#6EE0B0]" aria-hidden="true" />
                {t('heroKicker')}
              </p>

              <h1 className="animate-hero-enter animate-hero-delay-1 font-editorial text-[clamp(2.35rem,4.6vw,3.9rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#171D19] dark:text-[#ECF4EF]">
                {heroPrefix}{' '}
                {heroAccentWord && (
                  <span className="italic text-[#006A47] dark:text-[#6EE0B0] accent-underline">
                    {heroAccentWord}
                  </span>
                )}
              </h1>

              <p className="animate-hero-enter animate-hero-delay-2 text-base sm:text-lg text-[#4E5D53] dark:text-[#A3B8AC] leading-[1.7] max-w-xl">
                {t('heroSubtitle')}
              </p>

              {/* Shadow-lifted Live Search Bar + Popular Chips */}
              <div className="animate-hero-enter animate-hero-delay-2 space-y-3 max-w-xl">
                <form
                  onSubmit={handleHeroSearch}
                  className="flex flex-col sm:flex-row gap-2 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] p-2 rounded-2xl shadow-[0_18px_42px_-18px_rgba(0,106,71,0.22)] focus-within:border-[#006A47] dark:focus-within:border-[#6EE0B0] transition-colors"
                >
                  <div className="flex items-center gap-2.5 flex-1 px-3 py-2 min-w-0">
                    <Search className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0] shrink-0" />
                    <input
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={t('heroSearchPlaceholder')}
                      className="w-full bg-transparent text-sm text-[#171D19] dark:text-[#ECF4EF] placeholder-[#6B7A70] dark:placeholder-[#7D9487] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-[0_6px_16px_-6px_rgba(0,106,71,0.45)]"
                  >
                    {t('heroSearchBtn')}
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#5C6C62] dark:text-[#8FA598] font-medium">
                    Ugu raadinta badan:
                  </span>
                  {POPULAR_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => onSearchCourses(chip)}
                      className="px-3 py-1 rounded-lg bg-white/85 dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] text-[#171D19] dark:text-[#DCE8E0] font-medium hover:border-[#006A47]/50 dark:hover:border-[#6EE0B0]/50 hover:text-[#006A47] dark:hover:text-[#6EE0B0] transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dual CTAs */}
              <div className="animate-hero-enter animate-hero-delay-3 flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] active:scale-[0.98] text-white text-sm font-semibold transition-all shadow-[0_12px_24px_-10px_rgba(0,106,71,0.48)] whitespace-nowrap"
                >
                  {t('heroCtaPrimary')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </button>
                <button
                  type="button"
                  onClick={() => (onOpenAuthSignup ? onOpenAuthSignup() : onNavigate('auth'))}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/80 dark:bg-[#112019] border border-[#006A47]/25 dark:border-[#6EE0B0]/30 text-[#006A47] dark:text-[#6EE0B0] hover:bg-[#E7F2E8] dark:hover:bg-[#193026] active:scale-[0.98] text-sm font-semibold transition-all whitespace-nowrap"
                >
                  {t('heroCtaSecondary')}
                </button>
              </div>

              {/* Avatar Cluster & Trust Rating */}
              <div className="animate-hero-enter animate-hero-delay-3 flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-center -space-x-2.5 rtl:space-x-reverse">
                  {HERO_AVATARS.map((av) => (
                    <div
                      key={av.initials}
                      className={`w-9 h-9 rounded-full ring-2 ring-[#F5FBF4] dark:ring-[#0A130F] flex items-center justify-center text-[11px] font-bold tracking-tight ${av.bg}`}
                    >
                      {av.initials}
                    </div>
                  ))}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-[#C98A18]" fill="#C98A18" />
                    ))}
                    <span className="text-xs font-mono font-bold text-[#171D19] dark:text-[#ECF4EF] ms-1 tabular-nums">
                      4.9 / 5.0
                    </span>
                  </div>
                  <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">
                    Waxaa ku kalsoon in ka badan <strong className="text-[#171D19] dark:text-[#ECF4EF]">14,500+</strong> arday Soomaaliyeed
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Photo Frame with Floating Glass Stat / Trust Cards */}
            <div className="lg:col-span-6 relative animate-hero-enter animate-hero-delay-2">
              <div className="relative aspect-[4/3] sm:aspect-[5/4] lg:aspect-auto lg:h-[500px] rounded-3xl overflow-hidden bg-[#E7F2E8] dark:bg-[#193026] border border-[#DCE6DC]/80 dark:border-[#22362C] shadow-[0_28px_60px_-24px_rgba(12,42,30,0.32)]">
                <img
                  src={MEDIA_ASSETS.heroStudents}
                  alt="Arday Soomaaliyeed oo ku baranaya xirfadaha casriga ah AqoonHub"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0D1E17]/85 via-[#0D1E17]/30 to-transparent flex items-end p-6">
                  <p className="text-sm text-white/95 font-medium">{t('heroCaption')}</p>
                </div>
              </div>

              {/* Floating Card Top-End */}
              <div className="hidden sm:flex animate-float-slow absolute -top-4 end-4 lg:-end-4 items-center gap-3 px-4 py-3 rounded-2xl bg-white/92 dark:bg-[#112019]/92 backdrop-blur-md border border-[#DCE6DC] dark:border-[#22362C] shadow-[0_18px_36px_-14px_rgba(0,106,71,0.22)]">
                <div className="w-10 h-10 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-mono font-bold text-[#171D19] dark:text-[#ECF4EF] tabular-nums">
                    100% Rasmi
                  </p>
                  <p className="text-[11px] text-[#4E5D53] dark:text-[#A3B8AC]">
                    Shahaado la xaqiijin karo
                  </p>
                </div>
              </div>

              {/* Floating Card Bottom-Start */}
              <div className="hidden sm:flex animate-float-delayed absolute bottom-6 -start-3 lg:-start-6 items-center gap-3 px-4 py-3 rounded-2xl bg-white/92 dark:bg-[#112019]/92 backdrop-blur-md border border-[#DCE6DC] dark:border-[#22362C] shadow-[0_18px_36px_-14px_rgba(0,106,71,0.22)]">
                <div className="w-10 h-10 rounded-xl bg-[#006A47] text-white flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-mono font-bold text-[#171D19] dark:text-[#ECF4EF] tabular-nums">
                    +3,200 Arday
                  </p>
                  <p className="text-[11px] text-[#4E5D53] dark:text-[#A3B8AC]">
                    Shaqo cusub helay sanadkan
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Continue Learning ("Sii Wad Barashada") Banner for Logged-in Students */}
          {continueLearning && (
            <div className="mt-12 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-5 sm:p-7 shadow-[0_18px_40px_-20px_rgba(0,106,71,0.2)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                <ProgressRing
                  percent={continueLearning.percent}
                  size={68}
                  strokeWidth={6}
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                    <span>{t('continueLearning')}</span>
                    {continueLearning.streakDays > 0 && (
                      <>
                        <span aria-hidden="true" className="text-[#B8C8BC] dark:text-[#3E584B]">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Flame className="w-3.5 h-3.5 text-amber-500" />
                          {continueLearning.streakDays} {t('streakLabel')}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">
                    {continueLearning.course.title}
                  </h2>
                  {continueLearning.location && (
                    <p className="text-xs sm:text-sm text-[#4E5D53] dark:text-[#A3B8AC] truncate">
                      {continueLearning.location.levelTitle} ·{' '}
                      {continueLearning.location.sectionTitle} ·{' '}
                      <span className="font-medium text-[#171D19] dark:text-[#ECF4EF]">
                        {continueLearning.location.lesson.title}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => onOpenCourse(continueLearning.course.id)}
                  className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-[#DCE6DC] dark:border-[#22362C] text-sm font-medium text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#193026] transition-colors whitespace-nowrap"
                >
                  Faahfaahin
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onResumeCourse
                      ? onResumeCourse(continueLearning.course, continueLearning.lessonId)
                      : onOpenCourse(continueLearning.course.id)
                  }
                  className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap"
                >
                  <Play className="w-4 h-4 rtl:rotate-180" fill="currentColor" />
                  Sii Wad Casharka
                </button>
              </div>
            </div>
          )}

          {/* Full-Width 4-Column Animated Stats Row */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 py-8 border-y border-[#DCE6DC] dark:border-[#22362C]">
            {[
              { target: 14500, suffix: '+', label: t('statStudents') },
              { target: courses.length, suffix: '+', label: t('statCourses') },
              { target: 48, suffix: '', label: t('statInstructors') },
              { target: 3200, suffix: '+', label: t('statJobs') },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-tight text-[#006A47] dark:text-[#6EE0B0]">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </p>
                <p className="text-xs sm:text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-snug">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subtle Horizontal Marquee of Somali Cities & Learning Tracks */}
      <div
        aria-label="Magaalooyinka iyo xirfadaha AqoonHub"
        className="bg-white dark:bg-[#0F1B16] border-b border-[#DCE6DC] dark:border-[#22362C] py-4 overflow-hidden marquee-wrapper"
      >
        <div className="animate-marquee flex items-center gap-10 w-max text-sm font-medium text-[#4E5D53] dark:text-[#8FA598]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-3 whitespace-nowrap">
              <Globe className="w-3.5 h-3.5 text-[#006A47] dark:text-[#6EE0B0]" aria-hidden="true" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. Categories (Soft Emerald Tint Section) */}
      <section className="bg-[#F5FBF4] dark:bg-[#0A130F] py-20 lg:py-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#006A47] dark:text-[#6EE0B0]">
                Qaybaha Waxbarashada
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#171D19] dark:text-[#ECF4EF]">
                {t('categoriesTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#4E5D53] dark:text-[#A3B8AC]">
                {t('categoriesSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:text-[#0B8F62] whitespace-nowrap"
            >
              {t('allCoursesLink')}
              <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {COURSE_CATEGORIES.map((cat) => {
              const count = courses.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="group text-start bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-6 flex items-start justify-between gap-4 hover:-translate-y-1 hover:border-[#006A47]/45 dark:hover:border-[#6EE0B0]/45 hover:shadow-[0_20px_36px_-22px_rgba(0,106,71,0.28)] transition-all duration-300"
                >
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center group-hover:bg-[#006A47] group-hover:text-white group-hover:scale-105 transition-all duration-300">
                      {CATEGORY_ICONS[cat]}
                    </div>
                    <h3 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                      {cat}
                    </h3>
                    <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                      {CATEGORY_SUBTITLES[cat]}
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums text-[#006A47] dark:text-[#6EE0B0] shrink-0 pt-1">
                    {count} koorso
                  </span>
                </button>
              );
            })}
          </div>
        </RevealSection>
      </section>

      {/* 3. Featured Courses (White Alternating Section + Mobile Swipeable Row) */}
      <section className="bg-white dark:bg-[#0F1B16] border-y border-[#DCE6DC] dark:border-[#22362C] py-20 lg:py-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#006A47] dark:text-[#6EE0B0]">
                Doorashada Ardayda
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#171D19] dark:text-[#ECF4EF]">
                {t('featuredTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#4E5D53] dark:text-[#A3B8AC]">
                {t('featuredSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:text-[#0B8F62] whitespace-nowrap"
            >
              {t('viewAll')} ({courses.length})
              <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </button>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-3 gap-5 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
            {displayFeatured.map((course) => {
              const eff = getCourseEffectiveRating(course, reviews);
              return (
                <div
                  key={course.id}
                  className="snap-start shrink-0 w-[85vw] max-w-[340px] md:w-auto md:max-w-none flex"
                >
                  <div className="w-full">
                    <CourseCard
                      course={course}
                      languagesList={languagesList}
                      displayRating={eff.rating}
                      onOpen={onOpenCourse}
                      isSaved={savedCourseIds.includes(course.id)}
                      onToggleSave={onToggleSave}
                      onOpenInstructor={onOpenInstructor}
                      onAddToCart={onAddToCart}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </RevealSection>
      </section>

      {/* 4. How It Works (Soft Emerald Tint Section) */}
      <section className="bg-[#EEF6EE] dark:bg-[#0C1712] py-20 lg:py-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#006A47] dark:text-[#6EE0B0]">
              Tallaabooyin Fudud
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#171D19] dark:text-[#ECF4EF]">
              {t('howItWorksTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#4E5D53] dark:text-[#A3B8AC]">
              {t('howItWorksSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                num: '01',
                title: 'Dooro Koorsada Ku Habboon',
                desc: 'Ku baar koorsooyinkayaga heerkaaga (Bilow, Dhexe, ama Sare), oo daawo casharrada hordhaca ah ee bilaashka ah.',
              },
              {
                num: '02',
                title: 'Baro Xilligaaga & Qaabkaaga',
                desc: 'Daawo muuqaallo gaagaaban oo habaysan (Heerar iyo Qaybo), calaamadee casharrada aad dhammayso, oo qaad imtixaannada qaybaha.',
              },
              {
                num: '03',
                title: 'Qaado Shahaado & Gal Shaqo',
                desc: 'Markaad dhammayso casharrada oo dhan waxaad helaysaa shahaado dijital ah oo la xaqiijin karo oo aad soo dejisan karto.',
              },
            ].map((step) => (
              <div
                key={step.title}
                className="bg-white/80 dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-7 space-y-4 hover:-translate-y-0.5 transition-transform duration-300"
              >
                <p className="font-editorial text-5xl font-semibold text-[#006A47] dark:text-[#6EE0B0] tabular-nums">
                  {step.num}
                </p>
                <div className="h-px bg-[#DCE6DC] dark:bg-[#22362C]" />
                <h3 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </RevealSection>
      </section>

      {/* 4b. Quick Explore: Bundles, Live Classes, Instructors, Blog */}
      <section className="bg-[#F5FBF4] dark:bg-[#0A130F] pt-20 lg:pt-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                page: 'bundles' as PageRoute,
                title: 'Xirmooyinka',
                desc: 'Isku dar koorsooyin oo ku kaydso ilaa 35%.',
                icon: Layers,
              },
              {
                page: 'live-classes' as PageRoute,
                title: 'Fasalada Tooska ah',
                desc: 'Kulammo Q&A iyo workshop-yo waqtiga Muqdisho.',
                icon: Radio,
              },
              {
                page: 'instructors' as PageRoute,
                title: 'Macallimiinta',
                desc: 'Baro khubarada Soomaaliyeed ee wax ku baraysa.',
                icon: Users,
              },
              {
                page: 'blog' as PageRoute,
                title: 'Wararka & Blog',
                desc: 'Maqaallo shaqo, tiknoolojiyad, iyo talooyin.',
                icon: Newspaper,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.page}
                  type="button"
                  onClick={() => onNavigate(card.page)}
                  className="group text-start bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-6 space-y-3 hover:-translate-y-1 hover:border-[#006A47]/45 dark:hover:border-[#6EE0B0]/45 hover:shadow-[0_18px_36px_-22px_rgba(0,106,71,0.28)] transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center group-hover:bg-[#006A47] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                    {card.desc}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                    Eeg hadda{' '}
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </RevealSection>
      </section>

      {/* 5. Testimonials */}
      <section className="bg-[#F5FBF4] dark:bg-[#0A130F] py-20 lg:py-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#006A47] dark:text-[#6EE0B0]">
              Sheekooyinka Ardayda
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#171D19] dark:text-[#ECF4EF]">
              {t('testimonialsTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#4E5D53] dark:text-[#A3B8AC]">
              {t('testimonialsSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="relative bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-7 flex flex-col justify-between gap-6 hover:-translate-y-1 hover:shadow-[0_22px_40px_-24px_rgba(0,106,71,0.24)] transition-all duration-300"
              >
                <div className="space-y-3">
                  <span
                    aria-hidden="true"
                    className="block font-editorial text-6xl leading-none text-[#006A47]/20 dark:text-[#6EE0B0]/25 select-none"
                  >
                    “
                  </span>
                  <blockquote className="text-[15px] text-[#171D19] dark:text-[#ECF4EF] leading-[1.7] -mt-4">
                    {item.quote}
                  </blockquote>
                </div>
                <figcaption className="pt-4 border-t border-[#EBF2EB] dark:border-[#22362C] flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center text-xs font-bold shrink-0">
                    {item.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] mt-0.5 truncate">
                      {item.role}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </RevealSection>
      </section>

      {/* 6. Access & Tracks CTA Section (Highlighted Center Card) */}
      <section className="bg-white dark:bg-[#0F1B16] border-t border-[#DCE6DC] dark:border-[#22362C] py-20 lg:py-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden bg-[#006A47] dark:bg-[#0A3E2C] text-white rounded-3xl p-8 sm:p-12 lg:p-16 space-y-12 shadow-[0_28px_60px_-28px_rgba(0,106,71,0.5)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 somali-motif-dark opacity-70 pointer-events-none"
            />

            <div className="relative max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9CE0C2]">
                Qorshayaasha Barashada
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold text-white tracking-tight">
                {t('pricingTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#D7EDE2] leading-relaxed">
                {t('pricingSubtitle')}
              </p>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
              <div className="bg-[#08593E]/90 dark:bg-[#083123]/90 backdrop-blur-sm border border-[#1E7C5B] rounded-3xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="font-editorial text-2xl font-semibold">Bilaash</h3>
                  <p className="font-mono tabular-nums text-3xl font-semibold">
                    $0{' '}
                    <span className="text-sm font-sans font-normal text-[#CBE5D8]">
                      / had iyo jeer
                    </span>
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E4F2EB]">
                    {[
                      'Koorsooyin bilaash ah oo xul ah',
                      'Casharro hordhac (free preview)',
                      'La-socodka horumarkaaga',
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#9CE0C2] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => (onOpenAuthSignup ? onOpenAuthSignup() : onNavigate('auth'))}
                  className="w-full py-3 rounded-xl border border-white/30 hover:bg-white/10 active:scale-[0.98] text-sm font-semibold transition-all"
                >
                  Abuur Koonto Bilaash ah
                </button>
              </div>

              <div className="bg-white dark:bg-[#112019] text-[#171D19] dark:text-[#ECF4EF] rounded-3xl p-7 flex flex-col justify-between gap-6 ring-2 ring-[#9CE0C2] md:scale-[1.03] shadow-2xl">
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-2xl font-semibold">Koorso Kaliya</h3>
                    <span className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                      Ugu doorasho badan
                    </span>
                  </div>
                  <p className="font-mono tabular-nums text-3xl font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                    $29–$69{' '}
                    <span className="text-sm font-sans font-normal text-[#4E5D53] dark:text-[#A3B8AC]">
                      / qiimaha koorsada
                    </span>
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                    {[
                      'Helitaan cimri-dherer ah koorsada',
                      'Dhammaan Heerarka, Qaybaha & Imtixaannada',
                      'Shahaado rasmi ah marka la dhammeeyo',
                      'Taageerada kooxda macallimiinta',
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="w-full py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] active:scale-[0.98] text-white text-sm font-semibold transition-all shadow-[0_10px_22px_-10px_rgba(0,106,71,0.5)]"
                >
                  Dooro Koorsadaada
                </button>
              </div>

              <div className="bg-[#08593E]/90 dark:bg-[#083123]/90 backdrop-blur-sm border border-[#1E7C5B] rounded-3xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="font-editorial text-2xl font-semibold">Xubin Sanadle</h3>
                  <p className="font-mono tabular-nums text-3xl font-semibold">
                    $199{' '}
                    <span className="text-sm font-sans font-normal text-[#CBE5D8]">/ sanadkii</span>
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E4F2EB]">
                    {[
                      'Furitaanka dhammaan 12+ koorso',
                      'Koorsooyinka cusub ee la soo daro',
                      'Shahaadooyin aan xad lahayn',
                      'Kulammo latalin shaqo bishiiba mar',
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#9CE0C2] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="w-full py-3 rounded-xl bg-[#0B8F62] hover:bg-[#0EA471] active:scale-[0.98] text-white text-sm font-semibold transition-all"
                >
                  Nala Soo Xiriir
                </button>
              </div>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* 7. FAQ & Newsletter (Smooth CSS Accordion) */}
      <section className="bg-[#F5FBF4] dark:bg-[#0A130F] border-t border-[#DCE6DC] dark:border-[#22362C] py-20 lg:py-24">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#006A47] dark:text-[#6EE0B0]">
                Caawimaad
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#171D19] dark:text-[#ECF4EF]">
                {t('faqTitle')}
              </h2>
            </div>

            <div className="divide-y divide-[#DCE6DC] dark:divide-[#22362C] border-y border-[#DCE6DC] dark:border-[#22362C]">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full py-5 flex items-center justify-between gap-4 text-start group"
                    >
                      <span className="text-[15px] font-semibold text-[#171D19] dark:text-[#ECF4EF] group-hover:text-[#006A47] dark:group-hover:text-[#6EE0B0] transition-colors">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#006A47] dark:text-[#6EE0B0] shrink-0 transition-transform duration-300 ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div className="accordion-content" data-open={open ? 'true' : 'false'}>
                      <div className="accordion-inner">
                        <p className="pb-5 text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed max-w-2xl">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('faq')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
            >
              Eeg dhammaan su’aalaha & jawaabaha{' '}
              <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </button>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-8 space-y-5 shadow-[0_20px_44px_-26px_rgba(0,106,71,0.22)]">
              <h3 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                {t('newsletterTitle')}
              </h3>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                Ku biir in ka badan 6,000 oo akhriste si aad u hesho casharro kooban, hagayaal shaqo, iyo ogeysiisyada koorsooyinka cusub ee AqoonHub.
              </p>
              <form onSubmit={handleNewsletter} className="space-y-3">
                <label htmlFor="home-newsletter" className="sr-only">
                  Emailkaaga
                </label>
                <input
                  id="home-newsletter"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Geli cinwaankaaga emailka"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5FBF4] dark:bg-[#0A130F] border border-[#DCE6DC] dark:border-[#22362C] text-sm text-[#171D19] dark:text-[#ECF4EF] placeholder-[#6B7A70] dark:placeholder-[#7D9487] focus:outline-none focus:border-[#006A47] dark:focus:border-[#6EE0B0] focus:ring-2 focus:ring-[#006A47]/15 transition-all"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] active:scale-[0.98] text-white text-sm font-semibold transition-all shadow-[0_10px_22px_-10px_rgba(0,106,71,0.45)]"
                >
                  {t('newsletterBtn')}
                </button>
              </form>
              <p className="text-xs text-[#6B7A70] dark:text-[#8BA396]">
                Waxaan ixtiraamnaa sirtaada. Waad ka bixi kartaa wakhti kasta.
              </p>
            </div>
          </div>
        </RevealSection>
      </section>
    </div>
  );
};
