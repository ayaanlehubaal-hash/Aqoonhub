import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  Star,
  Users,
} from 'lucide-react';
import { Course, InstructorProfile, LanguageItem } from '../types';
import { getLanguageDisplay } from '../data/translations';
import { CourseCard } from '../components/CourseCard';
import { EmptyState } from '../components/LoadingStates';

interface InstructorsPageProps {
  instructors: InstructorProfile[];
  courses: Course[];
  languagesList: LanguageItem[];
  selectedInstructorId?: string | null;
  onSelectInstructor: (id: string | null) => void;
  onOpenCourse: (courseId: string) => void;
}

export const InstructorsPage: React.FC<InstructorsPageProps> = ({
  instructors,
  courses,
  languagesList,
  selectedInstructorId,
  onSelectInstructor,
  onOpenCourse,
}) => {
  const [query, setQuery] = useState('');

  const selected = useMemo(
    () => (selectedInstructorId ? instructors.find((i) => i.id === selectedInstructorId) || null : null),
    [selectedInstructorId, instructors]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return instructors;
    return instructors.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.role.toLowerCase().includes(q) ||
        i.expertise.some((e) => e.toLowerCase().includes(q)) ||
        i.location.toLowerCase().includes(q)
    );
  }, [instructors, query]);

  if (selected) {
    const taughtCourses = courses.filter(
      (c) =>
        c.instructorName.toLowerCase().includes(selected.name.toLowerCase().split(' ').slice(-1)[0]) ||
        selected.name.toLowerCase().includes(c.instructorName.toLowerCase())
    );

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
        <button
          type="button"
          onClick={() => onSelectInstructor(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          Ku noqo Macallimiinta
        </button>

        <section className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-7 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-[#E7F2E8] dark:bg-[#1C3027]">
              <img
                src={selected.photoURL}
                alt={selected.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
              Macallin AqoonHub
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              {selected.name}
            </h1>
            <p className="text-sm font-medium text-[#4E5D53] dark:text-[#A3B8AC] flex flex-wrap items-center gap-3">
              <span>{selected.role}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#006A47] dark:text-[#6EE0B0]" />
                {selected.location}
              </span>
            </p>

            <p className="text-sm sm:text-base text-[#171D19] dark:text-[#DCE8E0] leading-relaxed">
              {selected.bio}
            </p>

            <div className="flex flex-wrap gap-6 pt-2 text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                <Star className="w-4 h-4 text-[#C98A18]" fill="#C98A18" />
                {selected.rating.toFixed(1)} qiimayn
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                <Users className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" />
                {selected.studentsCount.toLocaleString()} arday
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                <BookOpen className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" />
                {taughtCourses.length} koorso
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#4E5D53] dark:text-[#A3B8AC]">
                <Globe className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0]" />
                {selected.languages.map((l) => getLanguageDisplay(l, languagesList)).join(' · ')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {selected.expertise.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-lg bg-[#E7F2E8] dark:bg-[#1C3027] text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]"
                >
                  {skill}
                </span>
              ))}
            </div>

            {selected.socials && (
              <div className="flex flex-wrap gap-4 pt-3 text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                {selected.socials.linkedin && (
                  <a href={selected.socials.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    LinkedIn <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selected.socials.github && (
                  <a href={selected.socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selected.socials.x && (
                  <a href={selected.socials.x} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    X / Twitter <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selected.socials.website && (
                  <a href={selected.socials.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Koorsooyinka uu Dhigo {selected.name}
          </h2>
          {taughtCourses.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-6 h-6" />}
              title="Koorsooyin cusub ayaa soo socda"
              description="Macallinkan wuxuu hadda diyaarinayaa casharro cusub oo dhowaan la soo gelin doono."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {taughtCourses.map((c) => (
                <CourseCard
                  key={c.id}
                  course={c}
                  languagesList={languagesList}
                  onOpen={onOpenCourse}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
            Macallimiinta AqoonHub
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Baro khubarada ku shaqeeya xirfadaha casriga ah.
          </h1>
          <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
            Dhammaan macallimiinteennu waxay leeyihiin khibrad dhab ah oo suuqa shaqada ah waxayna kugu hagaan casharro cad oo af-Soomaali ah.
          </p>
        </div>

        <div className="w-full md:w-80">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F]">
            <Search className="w-4 h-4 text-[#6B7A70] shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Raadi macallin ama xirfad..."
              aria-label="Raadi macallin ama xirfad"
              className="w-full bg-transparent text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="Macallin lama helin"
          description="Wax macallin ah kuma jiro raadintaada. Isku day eray kale."
          actionLabel="Muuji dhammaan macallimiinta"
          onAction={() => setQuery('')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((inst) => (
            <button
              key={inst.id}
              type="button"
              onClick={() => onSelectInstructor(inst.id)}
              className="text-start group bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl overflow-hidden hover:-translate-y-1.5 hover:border-[#006A47]/45 dark:hover:border-[#6EE0B0]/45 hover:shadow-[0_22px_40px_-24px_rgba(0,106,71,0.28)] transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E7F2E8] dark:bg-[#1C3027]">
                <img
                  src={inst.photoURL}
                  alt={inst.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col gap-2">
                <h2 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF] group-hover:text-[#006A47] dark:group-hover:text-[#6EE0B0] transition-colors">
                  {inst.name}
                </h2>
                <p className="text-xs font-medium text-[#006A47] dark:text-[#6EE0B0]">
                  {inst.role}
                </p>
                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] line-clamp-2 leading-relaxed">
                  {inst.bio}
                </p>
                <div className="mt-auto pt-3 border-t border-[#EBF2EB] dark:border-[#24382F] flex items-center justify-between text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                    <Star className="w-3.5 h-3.5 text-[#C98A18]" fill="#C98A18" />
                    {inst.rating.toFixed(1)}
                  </span>
                  <span>{inst.studentsCount.toLocaleString()} arday</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
