import React, { useMemo, useState } from 'react';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import { FaqCategory, PageRoute } from '../types';
import { SEED_FAQS } from '../data/seedExtras';
import { EmptyState } from '../components/LoadingStates';

interface FaqPageProps {
  onNavigate: (page: PageRoute) => void;
}

const CATEGORIES: ('Dhammaan' | FaqCategory)[] = [
  'Dhammaan',
  'Guud',
  'Koorsooyinka',
  'Lacag Bixinta',
  'Shahaadooyinka',
  'Farsamo',
];

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const [category, setCategory] = useState<'Dhammaan' | FaqCategory>('Dhammaan');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(SEED_FAQS[0]?.id || null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SEED_FAQS.filter((item) => category === 'Dhammaan' || item.category === category).filter(
      (item) =>
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
    );
  }, [category, search]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="space-y-3 text-center max-w-2xl mx-auto">
        <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
          Su’aalaha Inta Badan La Isweydiiyo
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Sidee baan kuu caawin karnaa?
        </h1>
        <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC]">
          Ka hel jawaabo cad koorsooyinka, lacag bixinta tijaabada ah, shahaadooyinka, iyo arrimaha farsamo.
        </p>
      </div>

      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F]">
          <Search className="w-4 h-4 text-[#006A47] dark:text-[#6EE0B0] shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Raadi su’aal (tusaale: shahaado, coupon, EVC Plus)..."
            aria-label="Raadi su’aal"
            className="w-full bg-transparent text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              category === cat
                ? 'bg-[#006A47] text-white'
                : 'bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="w-6 h-6" />}
          title="Su’aal u dhiganta ma jirto"
          description="Isku day eray kale ama si toos ah noola soo xiriir bogga Xiriirka."
          actionLabel="Nadiifi Raadinta"
          onAction={() => {
            setSearch('');
            setCategory('Dhammaan');
          }}
        />
      ) : (
        <div className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl divide-y divide-[#EBF2EB] dark:divide-[#22362C] px-6 sm:px-8 shadow-[0_18px_40px_-28px_rgba(0,106,71,0.2)]">
          {filtered.map((item) => {
            const open = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : item.id)}
                  aria-expanded={open}
                  className="w-full py-5 flex items-center justify-between gap-4 text-start group"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                      {item.category}
                    </span>
                    <h2 className="text-base font-semibold text-[#171D19] dark:text-[#ECF4EF] group-hover:text-[#006A47] dark:group-hover:text-[#6EE0B0] transition-colors">
                      {item.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#006A47] dark:text-[#6EE0B0] shrink-0 transition-transform duration-300 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div className="accordion-content" data-open={open ? 'true' : 'false'}>
                  <div className="accordion-inner">
                    <p className="pb-5 text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="text-center pt-4 space-y-3">
        <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
          Ma heli weyday jawaabtii aad u baahnayd?
        </p>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="px-6 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
        >
          Nala Soo Xiriir
        </button>
      </div>
    </div>
  );
};
