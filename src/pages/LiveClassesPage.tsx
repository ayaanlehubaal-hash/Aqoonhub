import React from 'react';
import { Calendar, CheckCircle2, Clock, Radio, Users, Video } from 'lucide-react';
import {
  LiveSession,
  UserProfile,
  formatMogadishuDateTime,
} from '../types';
import { EmptyState } from '../components/LoadingStates';

interface LiveClassesPageProps {
  sessions: LiveSession[];
  user: UserProfile | null;
  onToggleRsvp: (sessionId: string) => void;
  onOpenCourse: (courseId: string) => void;
  onRequireAuth: () => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

function downloadIcsPlaceholder(session: LiveSession) {
  const start = new Date(session.dateTimeIso);
  const end = new Date(start.getTime() + session.durationMinutes * 60000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AqoonHub//Live Classes//SO',
    'BEGIN:VEVENT',
    `UID:${session.id}@aqoonhub.so`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${session.title}`,
    `DESCRIPTION:${session.description} (Link placeholder: ${session.meetingLinkPlaceholder})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${session.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export const LiveClassesPage: React.FC<LiveClassesPageProps> = ({
  sessions,
  user,
  onToggleRsvp,
  onOpenCourse,
  onRequireAuth,
  onNotify,
}) => {
  const sorted = [...sessions].sort((a, b) => a.dateTimeIso.localeCompare(b.dateTimeIso));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] inline-flex items-center gap-2">
          <Radio className="w-4 h-4" />
          Fasalada Tooska ah (Live Classes)
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Si toos ah ula fariiso macallimiinta oo su’aalo weydii.
        </h1>
        <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
          Dhammaan waqtiyadu waxay ku qoran yihiin saacadda Muqdisho / Bariga Afrika (Africa/Mogadishu · EAT). Linkiyada Zoom/Google Meet waa placeholder ilaa aad ku xirto kulan dhab ah.
        </p>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Video className="w-6 h-6" />}
          title="Ma jiraan fasalo toos ah oo jadwalka ku jira"
          description="Maamuluhu wuxuu dhowaan jadwalayn doonaa casharro toos ah oo cusub."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sorted.map((session) => {
            const registered = Boolean(user && session.rsvpUserIds.includes(user.uid));
            const seatsUsed = session.rsvpUserIds.length;
            const full = seatsUsed >= session.capacity && !registered;

            return (
              <article
                key={session.id}
                className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 sm:p-7 flex flex-col gap-4 hover:border-[#006A47]/40 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatMogadishuDateTime(session.dateTimeIso)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[#6B7A70] dark:text-[#89A295]">
                    <Clock className="w-3.5 h-3.5" />
                    {session.durationMinutes} daq
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                    {session.title}
                  </h2>
                  <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                    {session.description}
                  </p>
                </div>

                <div className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] space-y-1">
                  <p>
                    <strong className="text-[#171D19] dark:text-[#ECF4EF]">Macallinka:</strong>{' '}
                    {session.instructorName}
                  </p>
                  {session.courseId && session.courseTitle && (
                    <p>
                      <strong className="text-[#171D19] dark:text-[#ECF4EF]">Koorsada:</strong>{' '}
                      <button
                        type="button"
                        onClick={() => onOpenCourse(session.courseId!)}
                        className="text-[#006A47] dark:text-[#6EE0B0] hover:underline font-medium"
                      >
                        {session.courseTitle}
                      </button>
                    </p>
                  )}
                  <p className="font-mono text-[11px] text-[#6B7A70] dark:text-[#89A295] break-all">
                    Zoom/Meet (placeholder): {session.meetingLinkPlaceholder}
                  </p>
                </div>

                <div className="mt-auto pt-4 border-t border-[#EBF2EB] dark:border-[#24382F] flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                    <Users className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" />
                    {seatsUsed} / {session.capacity} isdiiwaangashan
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        downloadIcsPlaceholder(session);
                        onNotify('Faylka jadwalka (.ics) waa la soo dejiyay (placeholder).', 'success');
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027]"
                    >
                      Ku dar Calendar (.ics)
                    </button>

                    <button
                      type="button"
                      disabled={full}
                      onClick={() => {
                        if (!user) {
                          onRequireAuth();
                          return;
                        }
                        onToggleRsvp(session.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
                        registered
                          ? 'bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] border border-[#006A47]/30'
                          : 'bg-[#006A47] hover:bg-[#0B8F62] text-white'
                      }`}
                    >
                      {registered && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {registered ? 'Waad isdiiwaangelisay' : full ? 'Waa buuxsamay' : 'Iska Diiwaangeli'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
