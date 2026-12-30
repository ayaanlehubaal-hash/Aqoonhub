import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Play,
  ChevronLeft,
  ChevronRight,
  Lock,
  ClipboardCheck,
  Award,
} from 'lucide-react';
import {
  Course,
  LanguageItem,
  LessonItem,
  getAllCourseLessons,
  parseLessonDurationSeconds,
} from '../types';
import { getLanguageDisplay } from '../data/translations';

interface VideoPlayerModalProps {
  course: Course;
  languagesList?: LanguageItem[];
  activeLessonId: string;
  completedLessonIds: string[];
  isEnrolled: boolean;
  initialPositionSeconds?: number;
  quizScores?: Record<string, number>;
  certificateReady?: boolean;
  onClose: () => void;
  onSelectLesson: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onEnrol: () => void;
  onSavePosition?: (lessonId: string, seconds: number) => void;
  onAddWatchTime?: (seconds: number) => void;
  onOpenQuiz?: (sectionId: string) => void;
  onOpenCertificate?: () => void;
}

function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return null;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  course,
  languagesList = [],
  activeLessonId,
  completedLessonIds,
  isEnrolled,
  initialPositionSeconds = 0,
  quizScores = {},
  certificateReady = false,
  onClose,
  onSelectLesson,
  onToggleComplete,
  onEnrol,
  onSavePosition,
  onAddWatchTime,
  onOpenQuiz,
  onOpenCertificate,
}) => {
  const allLessons = getAllCourseLessons(course);
  const currentIndex = Math.max(
    0,
    allLessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson: LessonItem | undefined = allLessons[currentIndex];
  const [videoFailed, setVideoFailed] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedPosRef = useRef(0);
  const lastTimeRef = useRef(0);
  const pendingWatchRef = useRef(0);
  const activeLessonIdRef = useRef(activeLessonId);
  activeLessonIdRef.current = activeLessonId;

  useEffect(() => {
    setVideoFailed(false);
    lastSavedPosRef.current = initialPositionSeconds || 0;
    lastTimeRef.current = initialPositionSeconds || 0;
    pendingWatchRef.current = 0;
  }, [activeLessonId, initialPositionSeconds]);

  // Record a minimum watch credit for embedded/fallback videos when enrolled
  useEffect(() => {
    if (!isEnrolled || !activeLesson || !onAddWatchTime) return;
    const embed = getEmbedUrl(activeLesson.videoUrl);
    if (!embed && !videoFailed && activeLesson.videoUrl) return;
    const timer = window.setInterval(() => {
      onAddWatchTime(15);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isEnrolled, activeLesson, videoFailed, onAddWatchTime]);

  useEffect(() => {
    const flush = () => {
      if (isEnrolled && onAddWatchTime && pendingWatchRef.current >= 3) {
        onAddWatchTime(Math.round(pendingWatchRef.current));
        pendingWatchRef.current = 0;
      }
      if (
        isEnrolled &&
        onSavePosition &&
        videoRef.current &&
        Number.isFinite(videoRef.current.currentTime) &&
        videoRef.current.currentTime > 1
      ) {
        onSavePosition(activeLessonIdRef.current, Math.floor(videoRef.current.currentTime));
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        flush();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      flush();
    };
  }, [onClose, isEnrolled, onAddWatchTime, onSavePosition]);

  if (!activeLesson) return null;

  const canWatch = isEnrolled || activeLesson.isFreePreview;
  const isCompleted = completedLessonIds.includes(activeLesson.id);
  const embedUrl = getEmbedUrl(activeLesson.videoUrl);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const pct =
    allLessons.length > 0
      ? Math.round((completedLessonIds.length / allLessons.length) * 100)
      : 0;

  const handleClose = () => {
    if (isEnrolled && onAddWatchTime && pendingWatchRef.current >= 2) {
      onAddWatchTime(Math.round(pendingWatchRef.current));
      pendingWatchRef.current = 0;
    }
    if (
      isEnrolled &&
      onSavePosition &&
      videoRef.current &&
      Number.isFinite(videoRef.current.currentTime) &&
      videoRef.current.currentTime > 1
    ) {
      onSavePosition(activeLesson.id, Math.floor(videoRef.current.currentTime));
    }
    onClose();
  };

  const handleSwitchLesson = (lessonId: string) => {
    if (isEnrolled && onAddWatchTime && pendingWatchRef.current >= 2) {
      onAddWatchTime(Math.round(pendingWatchRef.current));
      pendingWatchRef.current = 0;
    }
    if (
      isEnrolled &&
      onSavePosition &&
      videoRef.current &&
      Number.isFinite(videoRef.current.currentTime) &&
      videoRef.current.currentTime > 1
    ) {
      onSavePosition(activeLesson.id, Math.floor(videoRef.current.currentTime));
    }
    onSelectLesson(lessonId);
  };

  const handleToggleCompleteClick = () => {
    if (!isCompleted && onAddWatchTime && pendingWatchRef.current < 10) {
      const est = Math.min(300, Math.max(60, Math.round(parseLessonDurationSeconds(activeLesson.duration) * 0.2)));
      onAddWatchTime(est);
    }
    onToggleComplete(activeLesson.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#08130E]/82 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={activeLesson.title}
    >
      <div className="animate-modal-in bg-white dark:bg-[#112019] rounded-3xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-[0_32px_70px_-20px_rgba(0,0,0,0.65)] border border-[#DCE6DC] dark:border-[#22362C]">
        {/* Top Modal Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#DCE6DC] dark:border-[#22362C] flex items-center justify-between gap-3 bg-[#F5FBF4] dark:bg-[#0D1913]">
          <div className="min-w-0">
            <p className="text-xs text-[#006A47] dark:text-[#6EE0B0] font-semibold truncate">
              {course.title}
            </p>
            <h2 className="font-editorial text-base sm:text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">
              {activeLesson.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {certificateReady && onOpenCertificate && (
              <button
                type="button"
                onClick={onOpenCertificate}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-xs font-semibold transition-colors"
              >
                <Award className="w-3.5 h-3.5" />
                Eeg Shahaadada
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Xir ciyaaraha fiidiyowga"
              className="p-2 rounded-lg text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-white hover:bg-[#E7F2E8] dark:hover:bg-[#1C3027] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Split */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Video Stage */}
          <div className="lg:col-span-8 flex flex-col min-h-0 overflow-y-auto aqoon-scroll">
            <div className="bg-[#0B1B15] aspect-video w-full relative flex items-center justify-center shrink-0">
              {!canWatch ? (
                <div className="text-center p-6 sm:p-8 space-y-4 text-white max-w-md">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6 text-[#9CE0C2]" />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold">
                    Casharkan wuxuu u baahan yahay isdiiwaangelin
                  </h3>
                  <p className="text-sm text-[#CBE0D4]">
                    Si aad u daawato dhammaan casharrada koorsadan iyo inaad hesho shahaadada, ku biir koorsada hadda.
                  </p>
                  <button
                    type="button"
                    onClick={onEnrol}
                    className="px-6 py-2.5 rounded-lg bg-[#0B8F62] hover:bg-[#0EA471] text-white text-sm font-semibold transition-colors"
                  >
                    Isdiiwaangeli Koorsada
                  </button>
                </div>
              ) : embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeLesson.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : videoFailed || !activeLesson.videoUrl ? (
                <div className="text-center p-6 sm:p-8 space-y-3 text-white max-w-md">
                  <div className="w-14 h-14 rounded-full bg-[#0B8F62]/25 border border-[#75C3A1]/40 flex items-center justify-center mx-auto">
                    <Play className="w-6 h-6 text-[#9CE0C2] ms-0.5 rtl:rotate-180" fill="currentColor" />
                  </div>
                  <p className="font-editorial text-xl">{activeLesson.title}</p>
                  <p className="text-sm text-[#CBE0D4]">
                    Muqaalka casharku wuu diyaar yahay ({activeLesson.duration}). Haddii uu xiriirkaaga internetku gaabiyo, hoos ka akhri koobidda oo calaamadee markaad dhammayso.
                  </p>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  key={activeLesson.videoUrl}
                  src={activeLesson.videoUrl}
                  controls
                  playsInline
                  onLoadedMetadata={(e) => {
                    const el = e.currentTarget;
                    if (
                      initialPositionSeconds > 2 &&
                      Number.isFinite(el.duration) &&
                      initialPositionSeconds < el.duration - 5
                    ) {
                      el.currentTime = initialPositionSeconds;
                      lastTimeRef.current = initialPositionSeconds;
                    }
                  }}
                  onTimeUpdate={(e) => {
                    if (!isEnrolled) return;
                    const now = e.currentTarget.currentTime;
                    const delta = now - lastTimeRef.current;
                    if (delta > 0 && delta < 3) {
                      pendingWatchRef.current += delta;
                    }
                    lastTimeRef.current = now;

                    if (onAddWatchTime && pendingWatchRef.current >= 10) {
                      onAddWatchTime(Math.round(pendingWatchRef.current));
                      pendingWatchRef.current = 0;
                    }
                    if (onSavePosition && Math.abs(now - lastSavedPosRef.current) >= 5) {
                      lastSavedPosRef.current = now;
                      onSavePosition(activeLesson.id, Math.floor(now));
                    }
                  }}
                  onError={() => setVideoFailed(true)}
                  className="w-full h-full object-contain bg-black"
                />
              )}
            </div>

            {/* Action & Summary Strip */}
            <div className="p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EBF2EB] dark:border-[#24382F]">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                  <span>Muddada: {activeLesson.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Casharka {currentIndex + 1} ee {allLessons.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#006A47] dark:text-[#6EE7B7] font-medium">
                    {getLanguageDisplay(
                      activeLesson.language || course.primaryLanguage || 'so',
                      languagesList
                    )}
                  </span>
                  {activeLesson.subtitles && activeLesson.subtitles.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        CC:{' '}
                        {activeLesson.subtitles
                          .map((code) => getLanguageDisplay(code, languagesList))
                          .join(', ')}
                      </span>
                    </>
                  )}
                  {activeLesson.isFreePreview && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#006A47] dark:text-[#6EE7B7] font-semibold">
                        Hordhac bilaash ah
                      </span>
                    </>
                  )}
                </div>

                {isEnrolled && (
                  <button
                    type="button"
                    onClick={handleToggleCompleteClick}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                      isCompleted
                        ? 'bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7]'
                        : 'bg-[#006A47] hover:bg-[#0B8F62] text-white'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Waa la dhammeeyay
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        Calaamadee in la dhammeeyay
                      </>
                    )}
                  </button>
                )}
              </div>

              {isEnrolled && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                    <span>Horumarkaaga koorsadan</span>
                    <span className="font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                      {pct}% ({completedLessonIds.length}/{allLessons.length})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E7F2E8] dark:bg-[#1C3027] overflow-hidden">
                    <div
                      className="h-full bg-[#006A47] dark:bg-[#10B981] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                  Faahfaahinta Casharka
                </h3>
                <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                  {activeLesson.summary ||
                    `Casharkani wuxuu sharaxayaa qodobka "${activeLesson.title}" si tallaabo-tallaabo ah oo ku salaysan mashaariic dhab ah.`}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-3">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && handleSwitchLesson(prevLesson.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] text-sm font-medium text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                  Kii hore
                </button>
                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && handleSwitchLesson(nextLesson.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] text-sm font-medium text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Kan xiga
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Curriculum Sidebar */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-s border-[#DCE6DC] dark:border-[#24382F] bg-[#F5FBF4] dark:bg-[#0F1B15] overflow-y-auto aqoon-scroll p-4 space-y-5 max-h-[38vh] lg:max-h-none">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Manhajka Koorsada
              </h3>
              <span className="text-xs font-mono tabular-nums text-[#006A47] dark:text-[#6EE7B7] font-medium">
                {completedLessonIds.length}/{allLessons.length}
              </span>
            </div>

            {certificateReady && onOpenCertificate && (
              <button
                type="button"
                onClick={onOpenCertificate}
                className="w-full sm:hidden inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-xs font-semibold transition-colors"
              >
                <Award className="w-4 h-4" />
                Eeg Shahaadada
              </button>
            )}

            {course.levels.map((lvl) => (
              <div key={lvl.id} className="space-y-3">
                <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7]">
                  {lvl.title}
                </p>
                {lvl.sections.map((sec) => {
                  const hasQuiz = Boolean(sec.quiz && sec.quiz.length > 0);
                  const bestScore = quizScores[sec.id];
                  return (
                    <div key={sec.id} className="space-y-1.5">
                      <p className="text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC] px-1">
                        {sec.title}
                      </p>
                      {sec.lessons.map((les) => {
                        const active = les.id === activeLesson.id;
                        const done = completedLessonIds.includes(les.id);
                        const locked = !isEnrolled && !les.isFreePreview;
                        return (
                          <button
                            key={les.id}
                            type="button"
                            onClick={() => handleSwitchLesson(les.id)}
                            className={`w-full text-start px-3 py-2.5 rounded-xl flex items-start gap-2.5 transition-colors ${
                              active
                                ? 'bg-[#006A47] text-white'
                                : 'bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-[#171D19] dark:text-[#ECF4EF] hover:border-[#006A47]/40 dark:hover:border-[#34D399]/50'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {done ? (
                                <CheckCircle2
                                  className={`w-4 h-4 ${
                                    active ? 'text-[#9CE0C2]' : 'text-[#006A47] dark:text-[#6EE7B7]'
                                  }`}
                                />
                              ) : locked ? (
                                <Lock
                                  className={`w-3.5 h-3.5 ${
                                    active ? 'text-white/70' : 'text-[#728277] dark:text-[#7D9487]'
                                  }`}
                                />
                              ) : (
                                <Play
                                  className={`w-3.5 h-3.5 rtl:rotate-180 ${
                                    active ? 'text-white' : 'text-[#006A47] dark:text-[#6EE7B7]'
                                  }`}
                                />
                              )}
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="block text-xs font-medium leading-snug line-clamp-2">
                                {les.title}
                              </span>
                              <span
                                className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                                  active
                                    ? 'text-[#D7EDE2]'
                                    : 'text-[#6B7A70] dark:text-[#8BA396]'
                                }`}
                              >
                                {les.duration}
                                {les.isFreePreview && !isEnrolled ? ' · Bilaash' : ''}
                              </span>
                            </span>
                          </button>
                        );
                      })}

                      {hasQuiz && onOpenQuiz && (
                        <button
                          type="button"
                          onClick={() => onOpenQuiz(sec.id)}
                          className="w-full text-start px-3 py-2 rounded-xl border border-dashed border-[#006A47]/40 dark:border-[#34D399]/40 bg-[#E7F2E8]/60 dark:bg-[#1C3027]/70 hover:bg-[#E7F2E8] dark:hover:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] flex items-center justify-between gap-2 transition-colors"
                        >
                          <span className="inline-flex items-center gap-2 text-xs font-semibold min-w-0">
                            <ClipboardCheck className="w-4 h-4 shrink-0" />
                            <span className="truncate">
                              Imtixaan · {sec.quiz!.length} su’aal
                            </span>
                          </span>
                          {bestScore !== undefined && (
                            <span className="text-[11px] font-mono tabular-nums font-bold shrink-0">
                              {bestScore}%
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
};
