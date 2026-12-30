import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Bookmark,
  BookOpen,
  Clock,
  Flame,
  Play,
  Radio,
  Settings,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import {
  CertificateRecord,
  Course,
  CourseReview,
  EnrolmentRecord,
  LanguageItem,
  LiveSession,
  NotificationItem,
  OrderRecord,
  PAYMENT_METHOD_LABELS,
  PageRoute,
  UserProfile,
  calculateStreakDays,
  countCourseLessons,
  formatMogadishuDateTime,
  formatWatchDuration,
  getAllCourseLessons,
  getCourseEffectiveRating,
} from '../types';
import { TranslateFn } from '../data/translations';
import { CourseCard } from '../components/CourseCard';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { ProgressRing } from '../components/ProgressRing';
import { CertificateModal } from '../components/CertificateModal';
import { SectionQuizModal } from '../components/SectionQuizModal';
import { MiniSparkline } from '../components/MotionPrimitives';

export type StudentTab = 'enrolled' | 'certificates' | 'saved' | 'settings';

interface StudentDashboardProps {
  user: UserProfile;
  courses: Course[];
  enrolments: EnrolmentRecord[];
  languagesList: LanguageItem[];
  activeLang: string;
  initialTab?: StudentTab;
  certificates?: CertificateRecord[];
  notifications?: NotificationItem[];
  reviews?: CourseReview[];
  orders?: OrderRecord[];
  liveSessions?: LiveSession[];
  t: TranslateFn;
  onChangeLang: (code: string) => void;
  onOpenCourse: (courseId: string) => void;
  onEnrol?: (course: Course) => void;
  onToggleSave: (courseId: string) => void;
  onToggleLessonComplete: (course: Course, lessonId: string) => void;
  onSaveLessonPosition?: (course: Course, lessonId: string, seconds: number) => void;
  onAddWatchTime?: (course: Course, seconds: number) => void;
  onQuizComplete?: (
    course: Course,
    sectionId: string,
    sectionTitle: string,
    scorePercent: number,
    passed: boolean
  ) => void;
  onEnsureCertificate?: (course: Course) => CertificateRecord | null;
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onUpdateProfile: (updates: {
    name: string;
    phone: string;
    bio: string;
    preferredLanguage?: string;
  }) => Promise<void>;
  onNavigate: (page: PageRoute) => void;
}

const WEEK_LABELS = ['Ax', 'Is', 'Ta', 'Ar', 'Kh', 'Ji', 'Sa'];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  courses,
  enrolments,
  languagesList,
  activeLang,
  initialTab = 'enrolled',
  certificates = [],
  notifications = [],
  reviews = [],
  orders = [],
  liveSessions = [],
  t,
  onChangeLang,
  onOpenCourse,
  onEnrol,
  onToggleSave,
  onToggleLessonComplete,
  onSaveLessonPosition,
  onAddWatchTime,
  onQuizComplete,
  onEnsureCertificate,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onUpdateProfile,
  onNavigate,
}) => {
  const [tab, setTab] = useState<StudentTab>(initialTab);
  const [activeCourseModal, setActiveCourseModal] = useState<Course | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeQuizSectionId, setActiveQuizSectionId] = useState<string | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<CertificateRecord | null>(null);

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');
  const [preferredLanguage, setPreferredLanguage] = useState(
    user.preferredLanguage || activeLang
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const activeLanguages = languagesList.filter((l) => l.active);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setName(user.name);
    setPhone(user.phone || '');
    setBio(user.bio || '');
    setPreferredLanguage(user.preferredLanguage || activeLang);
  }, [user.uid, user.name, user.phone, user.bio, user.preferredLanguage, activeLang]);

  const userEnrolments = enrolments.filter((e) => e.userId === user.uid);
  const enrolledCourses = userEnrolments
    .filter((e) => e.isEnrolled !== false)
    .map((e) => {
      const course = courses.find((c) => c.id === e.courseId);
      return course ? { course, enrolment: e } : null;
    })
    .filter(Boolean) as { course: Course; enrolment: EnrolmentRecord }[];

  const savedCourses = courses.filter((c) =>
    userEnrolments.some((e) => e.courseId === c.id && e.saved)
  );

  const myCertificates = certificates.filter((c) => c.userId === user.uid);
  const completedCourses = enrolledCourses.filter(
    ({ enrolment }) => enrolment.progressPercent >= 100 || enrolment.certificateIssued
  );

  const totalCompletedLessons = userEnrolments.reduce(
    (sum, e) => sum + e.completedLessonIds.length,
    0
  );
  const totalWatchSeconds = userEnrolments.reduce(
    (sum, e) => sum + (e.watchSeconds || 0),
    0
  );
  const overallProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce((sum, item) => sum + item.enrolment.progressPercent, 0) /
            enrolledCourses.length
        )
      : 0;

  const allActivityDates = useMemo(
    () => userEnrolments.flatMap((e) => e.activityDates || []),
    [userEnrolments]
  );
  const streakDays = useMemo(
    () => calculateStreakDays(allActivityDates),
    [allActivityDates]
  );

  const weeklyActivity = useMemo(() => {
    const counts: Record<string, number> = {};
    allActivityDates.forEach((d) => {
      const day = d.slice(0, 10);
      counts[day] = (counts[day] || 0) + 1;
    });
    const out: { label: string; key: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      out.push({ label: WEEK_LABELS[dt.getDay()], key, count: counts[key] || 0 });
    }
    return out;
  }, [allActivityDates]);

  const maxWeekly = Math.max(1, ...weeklyActivity.map((d) => d.count));

  const unreadNotifications = notifications.filter(
    (n) => !(n.readBy || []).includes(user.uid)
  );

  const continueItem =
    enrolledCourses.find(
      ({ enrolment }) => enrolment.progressPercent > 0 && enrolment.progressPercent < 100
    ) || enrolledCourses[0];

  const activeModalEnrolment = activeCourseModal
    ? userEnrolments.find((e) => e.courseId === activeCourseModal.id)
    : undefined;

  const activeQuizSection = useMemo(() => {
    if (!activeCourseModal || !activeQuizSectionId) return null;
    for (const lvl of activeCourseModal.levels) {
      for (const sec of lvl.sections) {
        if (sec.id === activeQuizSectionId) return sec;
      }
    }
    return null;
  }, [activeCourseModal, activeQuizSectionId]);

  const openLessonPlayer = (course: Course, enrolment: EnrolmentRecord) => {
    const all = getAllCourseLessons(course);
    const targetLesson =
      enrolment.lastLessonId ||
      all.find((l) => !enrolment.completedLessonIds.includes(l.id))?.id ||
      all[0]?.id;
    if (targetLesson) {
      setActiveCourseModal(course);
      setActiveLessonId(targetLesson);
    } else {
      onOpenCourse(course.id);
    }
  };

  const openCertificateForCourse = (course: Course) => {
    const found = myCertificates.find((c) => c.courseId === course.id);
    if (found) {
      setActiveCertificate(found);
      return;
    }
    const created = onEnsureCertificate?.(course) || null;
    if (created) setActiveCertificate(created);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        preferredLanguage,
      });
      onChangeLang(preferredLanguage);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#006A47] dark:text-[#6EE7B7]">
            {t('studentDashboardLabel')}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Kusoo dhowow, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <select
            aria-label={t('preferredLanguageLabel')}
            value={activeLang}
            onChange={(e) => {
              const next = e.target.value;
              setPreferredLanguage(next);
              onChangeLang(next);
            }}
            className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
          >
            {activeLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.nativeName}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] bg-white dark:bg-[#14221C] text-sm font-medium text-[#171D19] dark:text-[#ECF4EF] hover:border-[#006A47]/40 transition-colors whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7]" />
            Dejinta Koontada
          </button>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="px-5 py-2.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Ku Dar Koorso Cusub
          </button>
        </div>
      </div>

      {/* KPI Row + Overall Progress & Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Diiwaangashan', value: enrolledCourses.length, icon: BookOpen, spark: [1, 2, 2, 3, 4, Math.max(1, enrolledCourses.length)] },
            { label: 'Casharro', value: totalCompletedLessons, icon: UserCheck, spark: [2, 4, 3, 6, 8, Math.max(2, totalCompletedLessons)] },
            { label: t('timeWatchedLabel'), value: formatWatchDuration(totalWatchSeconds), icon: Clock, spark: [10, 22, 18, 35, 42, Math.max(12, Math.round(totalWatchSeconds / 60))] },
            { label: 'Shahaadooyin', value: Math.max(myCertificates.length, completedCourses.length), icon: Award, spark: [0, 0, 1, 1, 1, Math.max(1, Math.max(myCertificates.length, completedCourses.length))] },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgba(0,106,71,0.28)] transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <MiniSparkline data={kpi.spark} className="w-14 h-6 shrink-0" />
                </div>
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF] tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] mt-0.5">{kpi.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-5 flex items-center justify-between gap-5">
          <div className="flex flex-col items-center shrink-0">
            <ProgressRing
              percent={overallProgress}
              size={84}
              strokeWidth={7}
              label={t('overallProgressLabel')}
            />
            <span className="text-[11px] font-medium text-[#4E5D53] dark:text-[#A3B8AC] mt-1.5 text-center">
              {t('overallProgressLabel')}
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Waxqabadka 7 Maalin
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                {streakDays} {t('streakLabel')}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 items-end h-16">
              {weeklyActivity.map((day) => {
                const heightPct = day.count > 0 ? Math.max(22, Math.round((day.count / maxWeekly) * 100)) : 10;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      title={`${day.key}: ${day.count}`}
                      className={`w-full rounded-md transition-all ${
                        day.count > 0
                          ? 'bg-[#006A47] dark:bg-[#10B981]'
                          : 'bg-[#E7F2E8] dark:bg-[#1C3027]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] text-[#6B7A70] dark:text-[#8BA396]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Continue Learning Banner */}
      {continueItem && (
        <div className="relative overflow-hidden bg-[#006A47] dark:bg-[#0A3E2C] text-white rounded-3xl p-6 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_24px_50px_-24px_rgba(0,106,71,0.45)]">
          <div
            aria-hidden="true"
            className="absolute inset-0 somali-motif-dark opacity-70 pointer-events-none"
          />
          <div className="relative space-y-3 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#9CE0C2]">
              {t('continueLearning')}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
              {continueItem.course.title}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#D7EDE2] tabular-nums">
              <span>{continueItem.enrolment.progressPercent}% la dhammeeyay</span>
              <span aria-hidden="true">·</span>
              <span>
                {continueItem.enrolment.completedLessonIds.length} /{' '}
                {countCourseLessons(continueItem.course)} cashar
              </span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden max-w-md">
              <div
                className="h-full bg-[#9CE0C2] rounded-full transition-all duration-500"
                style={{ width: `${continueItem.enrolment.progressPercent}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => openLessonPlayer(continueItem.course, continueItem.enrolment)}
            className="relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-[#006A47] hover:bg-[#F5FBF4] active:scale-[0.98] text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-md"
          >
            <Play className="w-4 h-4 rtl:rotate-180" fill="currentColor" />
            Daawashada Sii Wad
          </button>
        </div>
      )}

      {/* Compact Unread Notifications Strip */}
      {unreadNotifications.length > 0 && (
        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              <Bell className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7]" />
              {t('notificationsLabel')} ({unreadNotifications.length})
            </span>
            {onMarkAllNotificationsRead && (
              <button
                type="button"
                onClick={onMarkAllNotificationsRead}
                className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7] hover:underline"
              >
                {t('markAllRead')}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {unreadNotifications.slice(0, 2).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onMarkNotificationRead?.(n.id)}
                className="text-start p-3 rounded-xl bg-[#F5FBF4] dark:bg-[#0F1B15] border border-[#E5EEE5] dark:border-[#24382F] hover:border-[#006A47]/40 transition-colors"
              >
                <p className="text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">
                  {n.title}
                </p>
                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] line-clamp-1 mt-0.5">
                  {n.message}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-[#DCE6DC] dark:border-[#24382F] pb-px">
        {[
          { id: 'enrolled' as StudentTab, label: `Koorsooyinkayga (${enrolledCourses.length})` },
          {
            id: 'certificates' as StudentTab,
            label: `Shahaadooyinka (${Math.max(myCertificates.length, completedCourses.length)})`,
          },
          { id: 'saved' as StudentTab, label: `${t('wishlistLabel')} (${savedCourses.length})` },
          { id: 'settings' as StudentTab, label: 'Xogtayda & Dejinta' },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-[#006A47] dark:border-[#34D399] text-[#006A47] dark:text-[#6EE7B7] font-semibold'
                  : 'border-transparent text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'enrolled' && (
        <div>
          {enrolledCourses.length === 0 ? (
            <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-12 text-center space-y-4">
              <h3 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Weli kuma biirin wax koorso ah
              </h3>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] max-w-md mx-auto">
                Dooro koorso ka mid ah koorsooyinkayaga si aad u bilowdo barashada iyo la-socodka horumarkaaga.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="px-6 py-2.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
              >
                Sahami Koorsooyinka
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map(({ course, enrolment }) => {
                const eff = getCourseEffectiveRating(course, reviews);
                const doneCert = enrolment.progressPercent >= 100 || enrolment.certificateIssued;
                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    languagesList={languagesList}
                    displayRating={eff.rating}
                    onOpen={() => openLessonPlayer(course, enrolment)}
                    isSaved={enrolment.saved}
                    onToggleSave={onToggleSave}
                    progressPercent={enrolment.progressPercent}
                    actionSlot={
                      doneCert ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCertificateForCourse(course);
                          }}
                          className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] text-xs font-semibold hover:bg-[#D5E9D7] dark:hover:bg-[#234033] transition-colors"
                        >
                          <Award className="w-3.5 h-3.5" />
                          {t('viewCertificate')}
                        </button>
                      ) : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'certificates' && (
        <div className="space-y-6">
          {completedCourses.length === 0 && myCertificates.length === 0 ? (
            <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-12 text-center space-y-3">
              <Award className="w-8 h-8 text-[#006A47] dark:text-[#6EE7B7] mx-auto" />
              <h3 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Weli shahaado ma lihid
              </h3>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] max-w-md mx-auto">
                Dhammee dhammaan casharrada mid ka mid ah koorsooyinkaaga si shahaadadaadu halkan uga soo baxdo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {completedCourses.map(({ course, enrolment }) => {
                const cert = myCertificates.find((c) => c.courseId === course.id);
                return (
                  <div
                    key={course.id}
                    className="bg-white dark:bg-[#14221C] border-2 border-[#006A47]/25 dark:border-[#34D399]/30 rounded-3xl p-7 sm:p-8 space-y-5 relative overflow-hidden"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7] tracking-wide">
                          Shahaadada AqoonHub
                        </p>
                        <h3 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF] mt-1">
                          {course.title}
                        </h3>
                      </div>
                      <Award className="w-9 h-9 text-[#006A47] dark:text-[#6EE7B7] shrink-0" />
                    </div>
                    <div className="space-y-1 text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                      <p>
                        Waxaa la guddoonsiiyay:{' '}
                        <strong className="text-[#171D19] dark:text-[#ECF4EF]">{user.name}</strong>
                      </p>
                      <p>
                        Macallinka:{' '}
                        <span className="text-[#171D19] dark:text-[#ECF4EF]">
                          {course.instructorName}
                        </span>
                      </p>
                      <p className="font-mono text-xs tabular-nums pt-1 flex flex-wrap items-center gap-2">
                        <span>
                          {new Date(cert?.issuedAt || enrolment.updatedAt).toLocaleDateString(
                            'so-SO'
                          )}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#006A47] dark:text-[#6EE7B7] font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {cert?.verifyCode || enrolment.certificateCode || course.id.slice(-6).toUpperCase()}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCertificateForCourse(course)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
                    >
                      <Award className="w-4 h-4" />
                      {t('viewCertificate')} / {t('downloadCertificate')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div>
          {savedCourses.length === 0 ? (
            <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-12 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-[#006A47] dark:text-[#6EE7B7] mx-auto" />
              <h3 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Ma jiraan koorsooyin kaydsan
              </h3>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                Riix calaamadda kaydinta (bookmark) ee koorso kasta si aad dib ugu soo noqoto.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedCourses.map((course) => {
                const alreadyEnrolled = userEnrolments.some(
                  (e) => e.courseId === course.id && e.isEnrolled !== false
                );
                const eff = getCourseEffectiveRating(course, reviews);
                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    languagesList={languagesList}
                    displayRating={eff.rating}
                    onOpen={onOpenCourse}
                    isSaved={true}
                    onToggleSave={onToggleSave}
                    actionSlot={
                      onEnrol ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (alreadyEnrolled) {
                              onOpenCourse(course.id);
                            } else {
                              onEnrol(course);
                            }
                          }}
                          className="w-full py-2 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-xs font-semibold transition-colors"
                        >
                          {alreadyEnrolled ? 'Fur Koorsada' : t('moveToEnrol')}
                        </button>
                      ) : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-7 sm:p-9 space-y-5"
        >
          <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Dejinta Xogtaada
          </h2>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]"
            >
              Magaca oo buuxa
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-email"
              className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]"
            >
              Emailka (lama beddeli karo)
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user.email}
              className="w-full px-4 py-2.5 rounded-xl bg-[#ECF3EC] dark:bg-[#1A2B23] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#6B7A70] dark:text-[#8BA396]"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-phone"
              className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]"
            >
              Telefoonka
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+252 61 ..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-bio"
              className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]"
            >
              Faahfaahin kooban oo adiga kugu saabsan
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-lang"
              className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]"
            >
              {t('preferredLanguageLabel')}
            </label>
            <select
              id="profile-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
            >
              {activeLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.nativeName} ({lang.nameSo})
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {savingProfile ? 'Waa la kaydinayaa...' : t('saveChangesBtn')}
          </button>
        </form>
      )}

      {/* RSVP'd Live Sessions & Demo Order History */}
      {(() => {
        const mySessions = liveSessions.filter((s) => s.rsvpUserIds.includes(user.uid));
        const myOrders = orders.filter((o) => o.userId === user.uid);
        if (mySessions.length === 0 && myOrders.length === 0) return null;
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
            {mySessions.length > 0 && (
              <section className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF] inline-flex items-center gap-2">
                    <Radio className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7]" />
                    Fasalada Tooska ah ({mySessions.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('live-classes')}
                    className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7] hover:underline"
                  >
                    Eeg dhammaan
                  </button>
                </div>
                <div className="space-y-2.5">
                  {mySessions.slice(0, 3).map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#E5EEE5] dark:border-[#24382F]"
                    >
                      <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                        {s.title}
                      </p>
                      <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] mt-0.5">
                        {formatMogadishuDateTime(s.dateTimeIso)} · {s.instructorName}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {myOrders.length > 0 && (
              <section className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-6 space-y-4">
                <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF] inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7]" />
                  Dalabaadkaaga Tijaabada ah ({myOrders.length})
                </h2>
                <div className="space-y-2.5">
                  {myOrders.slice(0, 4).map((o) => (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#E5EEE5] dark:border-[#24382F] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] font-mono truncate">
                          {o.receiptCode}
                        </p>
                        <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] truncate">
                          {PAYMENT_METHOD_LABELS[o.paymentMethod].label} ·{' '}
                          {new Date(o.createdAt).toLocaleDateString('so-SO')}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#006A47] dark:text-[#6EE7B7] shrink-0">
                        ${o.total.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        );
      })()}

      {activeCourseModal && activeLessonId && (
        <VideoPlayerModal
          course={courses.find((c) => c.id === activeCourseModal.id) || activeCourseModal}
          languagesList={languagesList}
          activeLessonId={activeLessonId}
          completedLessonIds={activeModalEnrolment?.completedLessonIds || []}
          isEnrolled={true}
          initialPositionSeconds={activeModalEnrolment?.lastPositionSeconds?.[activeLessonId] || 0}
          quizScores={activeModalEnrolment?.quizScores}
          certificateReady={Boolean(
            activeModalEnrolment &&
              (activeModalEnrolment.progressPercent >= 100 ||
                activeModalEnrolment.certificateIssued)
          )}
          onClose={() => {
            setActiveCourseModal(null);
            setActiveLessonId(null);
          }}
          onSelectLesson={(id) => setActiveLessonId(id)}
          onToggleComplete={(lessonId) =>
            onToggleLessonComplete(activeCourseModal, lessonId)
          }
          onEnrol={() => {}}
          onSavePosition={
            onSaveLessonPosition
              ? (lessonId, secs) => onSaveLessonPosition(activeCourseModal, lessonId, secs)
              : undefined
          }
          onAddWatchTime={
            onAddWatchTime ? (secs) => onAddWatchTime(activeCourseModal, secs) : undefined
          }
          onOpenQuiz={(secId) => setActiveQuizSectionId(secId)}
          onOpenCertificate={() => openCertificateForCourse(activeCourseModal)}
        />
      )}

      {activeCourseModal && activeQuizSection && activeQuizSection.quiz && (
        <SectionQuizModal
          courseTitle={activeCourseModal.title}
          sectionTitle={activeQuizSection.title}
          questions={activeQuizSection.quiz}
          previousBestScore={activeModalEnrolment?.quizScores?.[activeQuizSection.id]}
          onComplete={(score, passed) =>
            onQuizComplete?.(
              activeCourseModal,
              activeQuizSection.id,
              activeQuizSection.title,
              score,
              passed
            )
          }
          onClose={() => setActiveQuizSectionId(null)}
        />
      )}

      {activeCertificate && (
        <CertificateModal
          certificate={activeCertificate}
          onClose={() => setActiveCertificate(null)}
        />
      )}
    </div>
  );
};
