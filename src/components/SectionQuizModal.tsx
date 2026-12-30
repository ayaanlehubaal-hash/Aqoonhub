import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Trophy, X, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types';

interface SectionQuizModalProps {
  courseTitle: string;
  sectionTitle: string;
  questions: QuizQuestion[];
  previousBestScore?: number;
  onComplete: (scorePercent: number, passed: boolean) => void;
  onClose: () => void;
}

const PASS_THRESHOLD = 70;

export const SectionQuizModal: React.FC<SectionQuizModalProps> = ({
  courseTitle,
  sectionTitle,
  questions,
  previousBestScore,
  onComplete,
  onClose,
}) => {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const total = questions.length;
  const answeredCount = Object.keys(selected).length;

  const correctCount = questions.reduce(
    (acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = scorePercent >= PASS_THRESHOLD;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < total) return;
    setSubmitted(true);
    onComplete(scorePercent, passed);
  };

  const handleRetake = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1F18]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Imtixaan: ${sectionTitle}`}
    >
      <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-[#F5FBF4] dark:bg-[#101B16] border-b border-[#DCE6DC] dark:border-[#24382F] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0] truncate">
              {courseTitle}
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">
              Imtixaan: {sectionTitle}
            </h2>
            <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] mt-0.5 tabular-nums">
              {total} su’aalood · Darajada gudbidda: {PASS_THRESHOLD}%
              {typeof previousBestScore === 'number'
                ? ` · Natiijadaadii ugu sarreysay: ${previousBestScore}%`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Xir imtixaanka"
            className="p-2 rounded-lg text-[#4E5D53] dark:text-[#A3B8AC] hover:bg-[#E7F2E8] dark:hover:bg-[#233930] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto aqoon-scroll p-6 space-y-6">
          {submitted && (
            <div
              className={`rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                passed
                  ? 'bg-[#E7F2E8] dark:bg-[#143025] border-[#006A47]/30 text-[#006A47] dark:text-[#6EE0B0]'
                  : 'bg-[#FEF2F2] dark:bg-[#2E1A1A] border-[#B91C1C]/30 text-[#B91C1C] dark:text-[#FCA5A5]'
              }`}
            >
              <div className="flex items-start gap-3">
                {passed ? (
                  <Trophy className="w-6 h-6 shrink-0 mt-0.5" />
                ) : (
                  <HelpCircle className="w-6 h-6 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-editorial text-xl font-semibold">
                    {passed
                      ? `Hambalyo! Waad gudubtay (${scorePercent}%)`
                      : `Waxaad heshay ${scorePercent}% — Mar kale isku day`}
                  </p>
                  <p className="text-xs opacity-90 mt-0.5 tabular-nums">
                    Waxaad si sax ah uga jawaabtay {correctCount} ka mid ah {total} su’aalood.
                    {passed ? ' Natiijadaada waa la kaydiyay.' : ` Waxaad u baahan tahay ugu yaraan ${PASS_THRESHOLD}%.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#1A2D25] border border-current/25 text-xs font-semibold shrink-0 self-start sm:self-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Mar kale isku day
              </button>
            </div>
          )}

          {questions.map((q, qIdx) => {
            const chosen = selected[q.id];
            const isCorrect = submitted && chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-[#FAFDF9] dark:bg-[#101B16] border border-[#DCE6DC] dark:border-[#24382F] space-y-3.5"
              >
                <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] leading-snug">
                  <span className="font-mono text-[#006A47] dark:text-[#6EE0B0] me-2">
                    {qIdx + 1}.
                  </span>
                  {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isRightAnswer = q.correctIndex === optIdx;
                    let cls =
                      'bg-white dark:bg-[#16251F] border-[#DCE6DC] dark:border-[#24382F] text-[#171D19] dark:text-[#ECF4EF] hover:border-[#006A47]/50';
                    if (submitted) {
                      if (isRightAnswer) {
                        cls =
                          'bg-[#E7F2E8] dark:bg-[#163327] border-[#006A47] text-[#006A47] dark:text-[#6EE0B0] font-semibold';
                      } else if (isPicked && !isRightAnswer) {
                        cls =
                          'bg-[#FEF2F2] dark:bg-[#2E1A1A] border-[#B91C1C] text-[#B91C1C] dark:text-[#FCA5A5]';
                      }
                    } else if (isPicked) {
                      cls =
                        'bg-[#E7F2E8] dark:bg-[#163327] border-[#006A47] text-[#006A47] dark:text-[#6EE0B0] font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setSelected((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`w-full text-start px-4 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-3 transition-colors disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {submitted && isRightAnswer && (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        )}
                        {submitted && isPicked && !isRightAnswer && (
                          <XCircle className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && q.explanation && (
                  <p
                    className={`text-xs rounded-xl px-3.5 py-2.5 leading-relaxed ${
                      isCorrect
                        ? 'bg-[#E7F2E8]/70 dark:bg-[#143025]/70 text-[#006A47] dark:text-[#9CE0C2]'
                        : 'bg-white dark:bg-[#16251F] border border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC]'
                    }`}
                  >
                    <strong className="me-1">Sharaxaad:</strong>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                Waad ka jawaabtay {answeredCount} / {total} su’aalood
              </span>
              <button
                type="submit"
                disabled={answeredCount < total}
                className="px-6 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
              >
                Hubi Jawaabaha
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
