import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  Clock,
  Lock,
  Play,
  Star,
  Users,
  BookOpen,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  MessageSquare,
  Pencil,
  Trash2,
  EyeOff,
  Eye,
  Send,
  ShoppingCart,
} from 'lucide-react';
import {
  CertificateRecord,
  Course,
  CourseReview,
  EnrolmentRecord,
  LanguageItem,
  UserProfile,
  countCourseLessons,
  formatWatchDuration,
  getAllCourseLessons,
  getCourseEffectiveRating,
} from '../types';
import { TranslateFn, getLanguageDisplay } from '../data/translations';
import { CourseArtwork } from '../components/CourseArtwork';
import { CourseCard } from '../components/CourseCard';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { ProgressRing } from '../components/ProgressRing';
import { SectionQuizModal } from '../components/SectionQuizModal';
import { CertificateModal } from '../components/CertificateModal';

interface CourseDetailPageProps {
  course: Course;
  relatedCourses: Course[];
  languagesList: LanguageItem[];
  t: TranslateFn;
  reviews: CourseReview[];
  user: UserProfile | null;
  enrolment?: EnrolmentRecord;
  certificates?: CertificateRecord[];
  isSaved: boolean;
  autoOpenLessonId?: string | null;
  onClearAutoOpen?: () => void;
  onBack: () => void;
  onOpenCourse: (courseId: string) => void;
  onEnrol: (course: Course) => void;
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
  onAddReview: (courseId: string, rating: number, comment: string) => Promise<void>;
  onToggleLikeReview?: (reviewId: string) => void;
  onReplyReview?: (reviewId: string, comment: string) => Promise<void>;
  onEditReview?: (reviewId: string, rating: number, comment: string) => Promise<void>;
  onDeleteReview?: (reviewId: string) => Promise<void>;
  onToggleHideReview?: (reviewId: string) => Promise<void>;
  onGoToAuth: () => void;
  onGoToDashboard?: () => void;
  onOpenInstructor?: (instructorName: string) => void;
  onAddToCart?: (course: Course) => void;
}

export const CourseDetailPage: React.FC<CourseDetailPageProps> = ({
  course,
  relatedCourses,
  languagesList,
  t,
  reviews,
  user,
  enrolment,
  certificates = [],
  isSaved,
  autoOpenLessonId,
  onClearAutoOpen,
  onBack,
  onOpenCourse,
  onEnrol,
  onToggleSave,
  onToggleLessonComplete,
  onSaveLessonPosition,
  onAddWatchTime,
  onQuizComplete,
  onEnsureCertificate,
  onAddReview,
  onToggleLikeReview,
  onReplyReview,
  onEditReview,
  onDeleteReview,
  onToggleHideReview,
  onGoToAuth,
  onGoToDashboard,
  onOpenInstructor,
  onAddToCart,
}) => {
  const [expandedLevels, setExpandedLevels] = useState<string[]>(
    course.levels.map((l) => l.id)
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeQuizSectionId, setActiveQuizSectionId] = useState<string | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<CertificateRecord | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  // Reply / Edit / Delete states for reviews
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [confirmDeleteRevId, setConfirmDeleteRevId] = useState<string | null>(null);

  useEffect(() => {
    setExpandedLevels(course.levels.map((l) => l.id));
    setActiveLessonId(null);
    setActiveQuizSectionId(null);
    setReviewError('');
    setReplyOpenId(null);
    setEditingReviewId(null);
    setConfirmDeleteRevId(null);
  }, [course.id]);

  useEffect(() => {
    if (autoOpenLessonId) {
      setActiveLessonId(autoOpenLessonId);
      onClearAutoOpen?.();
    }
  }, [autoOpenLessonId, onClearAutoOpen]);

  const isEnrolled = Boolean(enrolment && enrolment.isEnrolled !== false);
  const isAdmin = user?.role === 'admin';
  const completedLessonIds = enrolment?.completedLessonIds || [];
  const quizScores = enrolment?.quizScores || {};
  const totalLessons = countCourseLessons(course);
  const allLessons = getAllCourseLessons(course);
  const firstPreview = allLessons.find((l) => l.isFreePreview) || allLessons[0];
  const certificateReady = Boolean(
    isEnrolled && enrolment && (enrolment.progressPercent >= 100 || enrolment.certificateIssued)
  );

  const existingCert = useMemo(() => {
    if (!user) return null;
    return certificates.find((c) => c.userId === user.uid && c.courseId === course.id) || null;
  }, [certificates, user, course.id]);

  const effectiveRating = useMemo(
    () => getCourseEffectiveRating(course, reviews),
    [course, reviews]
  );

  const visibleReviews = useMemo(
    () => reviews.filter((r) => isAdmin || !r.hidden),
    [reviews, isAdmin]
  );

  const activeQuizSection = useMemo(() => {
    if (!activeQuizSectionId) return null;
    for (const lvl of course.levels) {
      for (const sec of lvl.sections) {
        if (sec.id === activeQuizSectionId) return sec;
      }
    }
    return null;
  }, [activeQuizSectionId, course.levels]);

  const toggleLevel = (id: string) => {
    setExpandedLevels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenCertificate = () => {
    if (existingCert) {
      setActiveCertificate(existingCert);
      return;
    }
    const created = onEnsureCertificate?.(course) || null;
    if (created) setActiveCertificate(created);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onGoToAuth();
      return;
    }
    if (comment.trim().length < 5) {
      setReviewError('Fadlan qor faallo ugu yaraan 5 xaraf ah.');
      return;
    }
    setReviewError('');
    await onAddReview(course.id, rating, comment.trim());
    setComment('');
    setRating(5);
  };

  const handleReplySubmit = async (e: React.FormEvent, revId: string) => {
    e.preventDefault();
    if (!user) {
      onGoToAuth();
      return;
    }
    const text = replyText.trim();
    if (text.length < 2) return;
    await onReplyReview?.(revId, text);
    setReplyText('');
    setReplyOpenId(null);
  };

  const handleEditSubmit = async (e: React.FormEvent, revId: string) => {
    e.preventDefault();
    const text = editComment.trim();
    if (text.length < 5) return;
    await onEditReview?.(revId, editRating, text);
    setEditingReviewId(null);
  };

  return (
    <div className="pb-20">
      {/* Hero Band */}
      <section className="bg-[#11241D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-[#BDD0C2] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            Ku noqo Koorsooyinka
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CE0C2] font-medium">
                <span>{course.category}</span>
                <span aria-hidden="true">·</span>
                <span>{course.level}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {(course.languages && course.languages.length > 0
                    ? course.languages
                    : [course.primaryLanguage || 'so']
                  )
                    .map((code) => getLanguageDisplay(code, languagesList))
                    .join(' · ')}
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] text-white">
                {course.title}
              </h1>

              <p className="text-base text-[#D3E3D8] leading-relaxed max-w-2xl">
                {course.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#D3E3D8] tabular-nums pt-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <Star className="w-4 h-4 text-[#F3B749]" fill="#F3B749" />
                  {effectiveRating.rating.toFixed(1)} ({effectiveRating.count} faallo)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#9CE0C2]" />
                  {course.studentsCount.toLocaleString()} arday
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#9CE0C2]" />
                  {totalLessons} cashar
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#9CE0C2]" />
                  {course.duration}
                </span>
              </div>

              <p className="text-sm text-[#BDD0C2]">
                Macallinka:{' '}
                {onOpenInstructor ? (
                  <button
                    type="button"
                    onClick={() => onOpenInstructor(course.instructorName)}
                    className="text-white font-medium hover:underline"
                  >
                    {course.instructorName}
                  </button>
                ) : (
                  <span className="text-white font-medium">{course.instructorName}</span>
                )}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-[#14221C] text-[#171D19] dark:text-[#ECF4EF] border border-transparent dark:border-[#24382F] rounded-2xl overflow-hidden shadow-xl flex flex-col">
                <div className="relative">
                  <CourseArtwork
                    src={course.thumbnail}
                    alt={course.title}
                    category={course.category}
                    visualKey={course.visualKey}
                    className="aspect-[16/10] w-full"
                  />
                  {firstPreview && (
                    <button
                      type="button"
                      onClick={() => setActiveLessonId(firstPreview.id)}
                      className="absolute inset-0 bg-[#11241D]/35 hover:bg-[#11241D]/45 transition-colors flex items-center justify-center"
                    >
                      <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#006A47] text-sm font-semibold shadow-lg">
                        <Play className="w-4 h-4 rtl:rotate-180" fill="currentColor" />
                        Daawo Hordhaca
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-6 space-y-5">
                  <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums">
                    {course.price === 0 ? (
                      <span className="text-2xl font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                        Bilaash
                      </span>
                    ) : (
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                          ${course.price}
                        </span>
                        {course.originalPrice && course.originalPrice > course.price && (
                          <span className="text-sm text-[#728277] dark:text-[#7D9487] line-through">
                            ${course.originalPrice}
                          </span>
                        )}
                      </div>
                    )}
                    <span className="text-xs font-sans text-[#4E5D53] dark:text-[#A3B8AC]">
                      Helitaan cimri-dherer ah
                    </span>
                  </div>

                  {isEnrolled && enrolment ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-4 p-3 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F]">
                        <ProgressRing
                          percent={enrolment.progressPercent}
                          size={58}
                          strokeWidth={5}
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                            Horumarkaaga koorsada
                          </p>
                          <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                            {completedLessonIds.length} / {totalLessons} cashar
                          </p>
                          {Boolean(enrolment.watchSeconds && enrolment.watchSeconds > 0) && (
                            <p className="text-[11px] text-[#6B7A70] dark:text-[#8BA396] tabular-nums">
                              {t('timeWatchedLabel')}: {formatWatchDuration(enrolment.watchSeconds || 0)}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveLessonId(enrolment.lastLessonId || firstPreview?.id || null)
                        }
                        className="w-full py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4 rtl:rotate-180" fill="currentColor" />
                        Sii Wad Barashada
                      </button>

                      {certificateReady && (
                        <button
                          type="button"
                          onClick={handleOpenCertificate}
                          className="w-full py-2.5 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3027] hover:bg-[#D6E8D8] dark:hover:bg-[#234033] text-[#006A47] dark:text-[#6EE7B7] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                        >
                          <Award className="w-4 h-4" />
                          {t('viewCertificate')}
                        </button>
                      )}

                      {onGoToDashboard && (
                        <button
                          type="button"
                          onClick={onGoToDashboard}
                          className="w-full py-2 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027] text-[#171D19] dark:text-[#ECF4EF] text-sm font-medium transition-colors"
                        >
                          U gudub Bogga Ardayga
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => onEnrol(course)}
                        className="w-full py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
                      >
                        {course.price === 0 ? 'Bilaash Ku Biir Koorsada' : 'Isdiiwaangeli Koorsada'}
                      </button>
                      {onAddToCart && course.price > 0 && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(course)}
                          className="w-full py-2.5 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3027] hover:bg-[#D5E9D7] dark:hover:bg-[#234033] text-[#006A47] dark:text-[#6EE7B7] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          {t('addToCart')}
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleSave(course.id)}
                    className={`w-full py-2.5 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                      isSaved
                        ? 'border-[#006A47] dark:border-[#34D399] bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7]'
                        : 'border-[#DCE6DC] dark:border-[#24382F] text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    {isSaved ? 'Koorsadan way kaydsan tahay' : 'Kaydi Koorsada'}
                  </button>

                  <div className="pt-3 border-t border-[#EBF2EB] dark:border-[#24382F] space-y-2 text-xs text-[#4E5D53] dark:text-[#A3B8AC]">
                    <p className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] shrink-0" />
                      <span>Shahaado rasmi ah marka la dhammeeyo 100%</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] shrink-0" />
                      <span>
                        {course.levels.length} Heer · {totalLessons} Cashar fiidiyow
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          {/* About & Outcomes */}
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              Faahfaahinta Koorsada
            </h2>
            <p className="text-[15px] text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
              {course.description}
            </p>
          </section>

          <section className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              Waxyaabaha Aad Baran Doonto
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm text-[#171D19] dark:text-[#ECF4EF]">
              {course.whatYouWillLearn.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] mt-0.5 shrink-0" />
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Curriculum organised by Heer -> Qayb -> Lessons & Section Quizzes */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Manhajka Koorsada
              </h2>
              <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                {course.levels.length} Heer · {totalLessons} Cashar · {course.duration}
              </p>
            </div>

            {course.levels.length === 0 ? (
              <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-8 text-center text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                Casharrada koorsadan dhowaan ayaa la soo gelinayaa.
              </div>
            ) : (
              <div className="space-y-4">
                {course.levels.map((lvl) => {
                  const isExpanded = expandedLevels.includes(lvl.id);
                  const lvlLessonsCount = lvl.sections.reduce(
                    (acc, sec) => acc + sec.lessons.length,
                    0
                  );
                  return (
                    <div
                      key={lvl.id}
                      className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleLevel(lvl.id)}
                        aria-expanded={isExpanded}
                        className="w-full px-6 py-4 flex items-center justify-between gap-4 text-start hover:bg-[#FAFDF9] dark:hover:bg-[#192B23] transition-colors"
                      >
                        <div>
                          <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                            {lvl.title}
                          </h3>
                          {lvl.description && (
                            <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] mt-0.5">
                              {lvl.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                            {lvl.sections.length} qayb · {lvlLessonsCount} cashar
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#EBF2EB] dark:border-[#24382F] divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
                          {lvl.sections.map((sec) => {
                            const hasQuiz = Boolean(sec.quiz && sec.quiz.length > 0);
                            const bestScore = quizScores[sec.id];
                            return (
                              <div
                                key={sec.id}
                                className="p-5 space-y-2.5 bg-[#FAFDF9] dark:bg-[#0F1B15]"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                                    {sec.title}
                                  </h4>
                                  {bestScore !== undefined && (
                                    <span className="text-[11px] font-mono tabular-nums font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                                      Imtixaan: {bestScore}%
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-1.5">
                                  {sec.lessons.map((les) => {
                                    const done = completedLessonIds.includes(les.id);
                                    const locked = !isEnrolled && !les.isFreePreview;
                                    return (
                                      <button
                                        key={les.id}
                                        type="button"
                                        onClick={() => setActiveLessonId(les.id)}
                                        className="w-full text-start bg-white dark:bg-[#14221C] border border-[#E5EEE5] dark:border-[#24382F] hover:border-[#006A47]/40 dark:hover:border-[#34D399]/50 rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-colors"
                                      >
                                        <div className="flex items-center gap-3 min-w-0">
                                          {done ? (
                                            <CheckCircle2 className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] shrink-0" />
                                          ) : locked ? (
                                            <Lock className="w-4 h-4 text-[#728277] dark:text-[#7D9487] shrink-0" />
                                          ) : (
                                            <Play className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] shrink-0 rtl:rotate-180" />
                                          )}
                                          <span className="text-sm text-[#171D19] dark:text-[#ECF4EF] truncate">
                                            {les.title}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2.5 shrink-0 text-xs tabular-nums">
                                          {les.language && (
                                            <span className="text-[#4E5D53] dark:text-[#A3B8AC] hidden sm:inline">
                                              {getLanguageDisplay(les.language, languagesList)}
                                            </span>
                                          )}
                                          {les.subtitles && les.subtitles.length > 0 && (
                                            <span className="text-[#6B7A70] dark:text-[#8BA396] hidden sm:inline">
                                              CC: {les.subtitles.join('/').toUpperCase()}
                                            </span>
                                          )}
                                          {les.isFreePreview && !isEnrolled && (
                                            <span className="text-[#006A47] dark:text-[#6EE7B7] font-semibold">
                                              Hordhac
                                            </span>
                                          )}
                                          <span className="font-mono text-[#6B7A70] dark:text-[#8BA396]">
                                            {les.duration}
                                          </span>
                                        </div>
                                      </button>
                                    );
                                  })}

                                  {hasQuiz && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!user) {
                                          onGoToAuth();
                                          return;
                                        }
                                        setActiveQuizSectionId(sec.id);
                                      }}
                                      className="w-full text-start px-4 py-3 rounded-xl border border-dashed border-[#006A47]/45 dark:border-[#34D399]/40 bg-[#E7F2E8]/60 dark:bg-[#1C3027]/65 hover:bg-[#E7F2E8] dark:hover:bg-[#1C3027] flex items-center justify-between gap-3 transition-colors"
                                    >
                                      <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                                        <ClipboardCheck className="w-4 h-4 shrink-0" />
                                        <span>
                                          {bestScore !== undefined ? t('retakeQuiz') : t('takeQuiz')} ·{' '}
                                          {sec.quiz!.length} su’aalood
                                        </span>
                                      </span>
                                      <span className="text-xs font-mono tabular-nums text-[#006A47] dark:text-[#6EE7B7] font-semibold">
                                        {bestScore !== undefined ? `Ugu sarre: ${bestScore}%` : '70% baas'}
                                      </span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Instructor Bio */}
          <section className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-16 h-16 rounded-2xl bg-[#006A47] text-white font-editorial text-2xl font-semibold flex items-center justify-center shrink-0">
              {course.instructorName
                .replace('Eng. ', '')
                .replace('Ustaad ', '')
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                Macallinka Koorsada
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                {onOpenInstructor ? (
                  <button
                    type="button"
                    onClick={() => onOpenInstructor(course.instructorName)}
                    className="hover:text-[#006A47] dark:hover:text-[#6EE7B7] hover:underline text-start"
                  >
                    {course.instructorName}
                  </button>
                ) : (
                  course.instructorName
                )}
              </h2>
              <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">{course.instructorRole}</p>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed pt-1">
                {course.instructorBio}
              </p>
              {onOpenInstructor && (
                <button
                  type="button"
                  onClick={() => onOpenInstructor(course.instructorName)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7] hover:underline pt-1"
                >
                  Eeg dhammaan koorsooyinka macallinkan →
                </button>
              )}
            </div>
          </section>

          {/* Reviews / Comments with Like, Reply, Edit, Delete, Moderation */}
          <section className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Faallooyinka Ardayda ({visibleReviews.length})
              </h2>
              <span className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-[#171D19] dark:text-[#ECF4EF]">
                <Star className="w-4 h-4 text-[#C98A18]" fill="#C98A18" />
                {effectiveRating.rating.toFixed(1)} celcelis
              </span>
            </div>

            {/* Add Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                  Ku dar faalladaada
                </h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} xiddig`}
                      className="p-1"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= rating
                            ? 'text-[#C98A18]'
                            : 'text-[#DCE6DC] dark:text-[#2A4238]'
                        }`}
                        fill={star <= rating ? '#C98A18' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  user
                    ? 'La wadaag ardayda kale waxa aad ka heshay koorsadan...'
                    : 'Fadlan gal koontadaada si aad faallo ugu qorto...'
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] placeholder-[#6B7A70] dark:placeholder-[#7D9487] focus:outline-none focus:border-[#006A47] dark:focus:border-[#34D399]"
              />
              {reviewError && <p className="text-xs text-[#B91C1C] dark:text-red-400">{reviewError}</p>}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
              >
                {user ? 'Soo Gudbi Faallada' : 'Gal si aad u qorto'}
              </button>
            </form>

            {visibleReviews.length === 0 ? (
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                Weli faallo laguma qorin koorsadan. Noqo qofka ugu horreeya ee ka dhiibta aragtidiisa!
              </p>
            ) : (
              <div className="space-y-4">
                {visibleReviews.map((rev) => {
                  const likes = rev.likes || [];
                  const likedByMe = Boolean(user && likes.includes(user.uid));
                  const isOwner = Boolean(user && rev.userId === user.uid);
                  const isEditing = editingReviewId === rev.id;
                  const replies = rev.replies || [];

                  return (
                    <article
                      key={rev.id}
                      className={`bg-white dark:bg-[#14221C] border rounded-2xl p-5 sm:p-6 space-y-3 ${
                        rev.hidden
                          ? 'border-amber-400/60 dark:border-amber-500/40 opacity-85'
                          : 'border-[#DCE6DC] dark:border-[#24382F]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                              {rev.authorName}
                            </p>
                            {rev.hidden && isAdmin && (
                              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-md">
                                Qarsoon (Admin)
                              </span>
                            )}
                          </div>
                          {rev.authorRole && (
                            <p className="text-xs text-[#6B7A70] dark:text-[#8BA396]">
                              {rev.authorRole}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#171D19] dark:text-[#ECF4EF] shrink-0">
                          <Star className="w-3.5 h-3.5 text-[#C98A18]" fill="#C98A18" />
                          {rev.rating}.0
                        </span>
                      </div>

                      {isEditing ? (
                        <form
                          onSubmit={(e) => void handleEditSubmit(e, rev.id)}
                          className="space-y-3 pt-1"
                        >
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setEditRating(star)}
                                className="p-0.5"
                              >
                                <Star
                                  className={`w-4 h-4 ${
                                    star <= editRating ? 'text-[#C98A18]' : 'text-[#DCE6DC]'
                                  }`}
                                  fill={star <= editRating ? '#C98A18' : 'none'}
                                />
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="submit"
                              className="px-3.5 py-1.5 rounded-lg bg-[#006A47] text-white text-xs font-semibold"
                            >
                              Kaydi
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingReviewId(null)}
                              className="px-3.5 py-1.5 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] text-xs text-[#4E5D53] dark:text-[#A3B8AC]"
                            >
                              Jooji
                            </button>
                          </div>
                        </form>
                      ) : (
                        <p className="text-sm text-[#4E5D53] dark:text-[#C4D6CC] leading-relaxed">
                          {rev.comment}
                        </p>
                      )}

                      {/* Action bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              if (!user) {
                                onGoToAuth();
                                return;
                              }
                              onToggleLikeReview?.(rev.id);
                            }}
                            className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                              likedByMe
                                ? 'text-[#006A47] dark:text-[#6EE7B7]'
                                : 'text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#006A47] dark:hover:text-[#6EE7B7]'
                            }`}
                          >
                            <Heart
                              className="w-3.5 h-3.5"
                              fill={likedByMe ? 'currentColor' : 'none'}
                            />
                            <span className="tabular-nums">
                              {likes.length > 0 ? likes.length : 'Jeclow'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (!user) {
                                onGoToAuth();
                                return;
                              }
                              setReplyOpenId(replyOpenId === rev.id ? null : rev.id);
                              setReplyText('');
                            }}
                            className="inline-flex items-center gap-1.5 font-medium text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#006A47] dark:hover:text-[#6EE7B7] transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>
                              Jawaab{replies.length > 0 ? ` (${replies.length})` : ''}
                            </span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          {isOwner && !isEditing && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingReviewId(rev.id);
                                setEditRating(rev.rating);
                                setEditComment(rev.comment);
                              }}
                              className="inline-flex items-center gap-1 text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#006A47] dark:hover:text-[#6EE7B7]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Beddel
                            </button>
                          )}

                          {isAdmin && onToggleHideReview && (
                            <button
                              type="button"
                              onClick={() => void onToggleHideReview(rev.id)}
                              className="inline-flex items-center gap-1 text-[#4E5D53] dark:text-[#A3B8AC] hover:text-amber-600 dark:hover:text-amber-400"
                            >
                              {rev.hidden ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  Muuji
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  Qari
                                </>
                              )}
                            </button>
                          )}

                          {(isOwner || isAdmin) && onDeleteReview && (
                            confirmDeleteRevId === rev.id ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteRevId(null);
                                    void onDeleteReview(rev.id);
                                  }}
                                  className="px-2 py-0.5 rounded bg-[#B91C1C] text-white font-semibold"
                                >
                                  Tirtir
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteRevId(null)}
                                  className="px-2 py-0.5 rounded border border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC]"
                                >
                                  Maya
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteRevId(rev.id)}
                                className="inline-flex items-center gap-1 text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#B91C1C] dark:hover:text-red-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Tirtir
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {/* Replies Thread */}
                      {replies.length > 0 && (
                        <div className="ps-4 border-s-2 border-[#DCE6DC] dark:border-[#24382F] space-y-2.5 pt-1">
                          {replies.map((rep) => (
                            <div
                              key={rep.id}
                              className="bg-[#F5FBF4] dark:bg-[#0F1B15] rounded-xl px-3.5 py-2.5 space-y-1"
                            >
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                                  {rep.authorName}
                                </span>
                                {rep.authorRole && (
                                  <span className="text-[#006A47] dark:text-[#6EE7B7]">
                                    {rep.authorRole}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#4E5D53] dark:text-[#C4D6CC] leading-relaxed">
                                {rep.comment}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Inline Reply Form */}
                      {replyOpenId === rev.id && (
                        <form
                          onSubmit={(e) => void handleReplySubmit(e, rev.id)}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Qor jawaabtaada..."
                            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-xs text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-xs font-semibold shrink-0"
                          >
                            <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                            Dir
                          </button>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Side: Related */}
        <aside className="lg:col-span-4 space-y-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            {t('relatedHeading')}
          </h2>
          <div className="space-y-5">
            {relatedCourses.map((rc) => (
              <CourseCard
                key={rc.id}
                course={rc}
                languagesList={languagesList}
                onOpen={onOpenCourse}
              />
            ))}
          </div>
        </aside>
      </div>

      {activeLessonId && (
        <VideoPlayerModal
          course={course}
          languagesList={languagesList}
          activeLessonId={activeLessonId}
          completedLessonIds={completedLessonIds}
          isEnrolled={isEnrolled}
          initialPositionSeconds={enrolment?.lastPositionSeconds?.[activeLessonId] || 0}
          quizScores={quizScores}
          certificateReady={certificateReady}
          onClose={() => setActiveLessonId(null)}
          onSelectLesson={(id) => setActiveLessonId(id)}
          onToggleComplete={(lessonId) => onToggleLessonComplete(course, lessonId)}
          onEnrol={() => onEnrol(course)}
          onSavePosition={
            onSaveLessonPosition
              ? (lessonId, secs) => onSaveLessonPosition(course, lessonId, secs)
              : undefined
          }
          onAddWatchTime={
            onAddWatchTime ? (secs) => onAddWatchTime(course, secs) : undefined
          }
          onOpenQuiz={(secId) => setActiveQuizSectionId(secId)}
          onOpenCertificate={handleOpenCertificate}
        />
      )}

      {activeQuizSection && activeQuizSection.quiz && (
        <SectionQuizModal
          courseTitle={course.title}
          sectionTitle={activeQuizSection.title}
          questions={activeQuizSection.quiz}
          previousBestScore={quizScores[activeQuizSection.id]}
          onComplete={(score, passed) =>
            onQuizComplete?.(
              course,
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
