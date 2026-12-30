import React from 'react';
import { Check, Layers, ShoppingCart, Tag } from 'lucide-react';
import { Course, CourseBundle } from '../types';
import { EmptyState } from '../components/LoadingStates';

interface BundlesPageProps {
  bundles: CourseBundle[];
  courses: Course[];
  onAddBundleToCart: (bundle: CourseBundle) => void;
  onOpenCourse: (courseId: string) => void;
}

export const BundlesPage: React.FC<BundlesPageProps> = ({
  bundles,
  courses,
  onAddBundleToCart,
  onOpenCourse,
}) => {
  const activeBundles = bundles.filter((b) => b.active);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
          Xirmooyinka Koorsooyinka
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Ku baro xirfad dhammaystiran qiimo aad u jaban.
        </h1>
        <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
          Xirmo kasta waxay isku dartaa koorsooyin is dhammaystiraya oo aad ku kaydsanayso ilaa 35% (tijaabada Lacag Bixinta).
        </p>
      </div>

      {activeBundles.length === 0 ? (
        <EmptyState
          icon={<Layers className="w-6 h-6" />}
          title="Ma jiraan xirmooyin hadda diyaar ah"
          description="Maamulaha wuxuu dhowaan soo dari doonaa xirmooyin cusub oo qiimo-dhimis leh."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {activeBundles.map((bundle) => {
            const included = bundle.courseIds
              .map((id) => courses.find((c) => c.id === id))
              .filter(Boolean) as Course[];
            const savings = Math.max(0, bundle.originalPrice - bundle.price);
            const pct =
              bundle.originalPrice > 0
                ? Math.round((savings / bundle.originalPrice) * 100)
                : 0;

            return (
              <article
                key={bundle.id}
                className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-7 flex flex-col gap-5 hover:-translate-y-1.5 hover:border-[#006A47]/45 dark:hover:border-[#6EE0B0]/45 hover:shadow-[0_22px_42px_-24px_rgba(0,106,71,0.28)] transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#006A47] dark:text-[#6EE0B0] inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    {bundle.badge || `Kaydi ${pct}%`}
                  </span>
                  <span className="font-mono text-[#6B7A70] dark:text-[#89A295]">
                    {included.length} koorso
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                    {bundle.title}
                  </h2>
                  <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                    {bundle.description}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-2 border-t border-[#EBF2EB] dark:border-[#24382F] flex-1">
                  {included.map((c) => (
                    <li key={c.id} className="flex items-start gap-2.5 text-sm">
                      <Check className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0] shrink-0 mt-0.5" />
                      <button
                        type="button"
                        onClick={() => onOpenCourse(c.id)}
                        className="text-start text-[#171D19] dark:text-[#ECF4EF] hover:text-[#006A47] dark:hover:text-[#6EE0B0] hover:underline"
                      >
                        {c.title}
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#EBF2EB] dark:border-[#24382F] space-y-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-2 font-mono tabular-nums">
                      <span className="text-3xl font-bold text-[#171D19] dark:text-[#ECF4EF]">
                        ${bundle.price}
                      </span>
                      <span className="text-sm text-[#728277] dark:text-[#7E9689] line-through">
                        ${bundle.originalPrice}
                      </span>
                    </div>
                    {savings > 0 && (
                      <span className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                        Kaydi ${savings}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddBundleToCart(bundle)}
                    className="w-full py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Ku dar Gaadhiga (Tijaabo)
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
