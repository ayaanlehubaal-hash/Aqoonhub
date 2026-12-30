import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/seedCourses';
import { PageRoute } from '../types';

interface AboutPageProps {
  coursesCount: number;
  onNavigate: (page: PageRoute) => void;
}

const TEAM = [
  {
    name: 'Eng. Axmed Cabdiraxmaan',
    role: 'Aasaase & Agaasimaha Waxbarashada',
    city: 'Muqdisho',
    bio: 'In ka badan 8 sano ayuu dhisayay nidaamyada waxbarashada iyo maaliyadda ee Bariga Afrika.',
  },
  {
    name: 'Hodan Maxamed Yuusuf',
    role: 'Madaxa Istaraatiijiyadda & Ganacsiga',
    city: 'Hargeysa',
    bio: 'La-taliye ganacsi oo hagaysa hal-abuurrada dhallinyarada iyo barnaamijyada shirkadaha.',
  },
  {
    name: 'Najma Xasan Cali',
    role: 'Madaxa Naqshadeynta & Tayada Koorsooyinka',
    city: 'London',
    bio: 'Product Designer hubisa in koorso kasta ay leedahay qaab fudud oo soo jiidasho leh.',
  },
  {
    name: 'Fartuun Ismaaciil Warsame',
    role: 'Hoggaamiyaha Xogta & Tiknoolajiyada',
    city: 'Garoowe',
    bio: 'Khubaro falanqaynta xogta oo ka masuul ah manhajka Xog & AI iyo qiimaynta ardayda.',
  },
];

const TIMELINE = [
  {
    year: '2022',
    title: 'Aasaaska AqoonHub',
    desc: 'Waxaan ku bilownay 3 koorso oo teknoolojiyad ah iyo koox yar oo macallimiin Soomaaliyeed ah.',
  },
  {
    year: '2023',
    title: '5,000 oo Arday',
    desc: 'Waxaan ku daray qaybaha Ganacsiga, Naqshadeynta, iyo Luqadaha shaqada si loo ballaariyo fursadaha.',
  },
  {
    year: '2024',
    title: 'Barnaamijka Shahaadooyinka & Shaqooyinka',
    desc: 'In ka badan 30 shirkadood oo maxalli ah ayaa bilaabay inay shaqaaleeyaan ardayda qalin-jabisay.',
  },
  {
    year: '2026',
    title: 'Madal Casri ah oo Heer Caalami ah',
    desc: 'In ka badan 14,500 oo arday ah oo daafaha caalamka ku nool ayaa maalin kasta ku barta AqoonHub.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ coursesCount, onNavigate }) => {
  return (
    <div className="space-y-20 lg:space-y-24 pb-20">
      {/* Intro Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE7B7]">Nagu Saabsan</p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF] leading-[1.1]">
              Waxaan aaminsannahay in aqoontu ay tahay furaha isbeddelka bulshada.
            </h1>
            <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
              AqoonHub waxaa loo aasaasay in ay buuxiso baahida weyn ee loo qabo waxbarasho xirfadeed oo casri ah, la isku hallayn karo, isla markaana ku baxda af-Soomaali nadiif ah oo qof walba fahmi karo.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
              >
                Arag Koorsooyinka
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#006A47]/25 dark:border-[#34D399]/35 text-[#006A47] dark:text-[#6EE7B7] hover:bg-[#E7F2E8] dark:hover:bg-[#1C3027] text-sm font-semibold transition-colors"
              >
                Nala Soo Xiriir
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden bg-[#E7F2E8] h-full min-h-[280px] lg:min-h-[400px]">
              <img
                src={MEDIA_ASSETS.campus}
                alt="Maktabadda iyo goobta waxbarashada ee AqoonHub"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Impact Stats */}
        <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-8 py-8 border-y border-[#DCE6DC] dark:border-[#24382F]">
          {[
            { value: '14,500+', label: 'Arday wax ka bartay' },
            { value: `${coursesCount}+`, label: 'Koorsooyin tayo leh' },
            { value: '48', label: 'Macallimiin khibrad leh' },
            { value: '18', label: 'Waddan oo ardaydu joogaan' },
          ].map((s) => (
            <div key={s.label}>
              <p className="font-editorial text-3xl sm:text-4xl font-semibold text-[#006A47] dark:text-[#6EE7B7] tabular-nums">
                {s.value}
              </p>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Himiladeenna',
            desc: 'Inaan noqonno xarunta koowaad ee xirfadaha casriga ah ee Geeska Afrika, halkaas oo dhallinyaradu ka helaan aqoon si toos ah ugu xiraysa suuqa shaqada caalamiga ah.',
          },
          {
            title: 'Ujeeddadeenna',
            desc: 'Inaan u fidinno waxbarasho tayo sare leh oo qiime jaban, ku baxda af-Soomaali, una suurtagelisa qof walba inuu barto xirfad uu nolosha ku maareeyo.',
          },
          {
            title: 'Qiyamkeenna',
            desc: 'Tayo aan laga tanaasulin, daah-furnaan, hal-abuur ficil ah, iyo taageero joogto ah oo loo fidiyo arday kasta ilaa uu gaaro hadafkiisa.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-7 space-y-3"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">{card.title}</h2>
            <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </section>

      {/* Timeline */}
      <section className="bg-white dark:bg-[#111D18] border-y border-[#DCE6DC] dark:border-[#24382F] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Safarkayaga & Taariikhda
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {TIMELINE.map((item) => (
              <div key={item.year} className="space-y-3">
                <p className="font-mono text-2xl font-semibold text-[#006A47] dark:text-[#6EE7B7] tabular-nums">
                  {item.year}
                </p>
                <div className="h-px bg-[#DCE6DC] dark:bg-[#24382F]" />
                <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">{item.title}</h3>
                <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Kooxda Hoggaaminaysa
          </h2>
          <p className="text-sm sm:text-base text-[#4E5D53] dark:text-[#A3B8AC]">
            Khubaro Soomaaliyeed oo isugu jira injineerro, ganacsato, iyo naqshadeeyayaal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TEAM.map((member) => {
            const initials = member.name
              .replace('Eng. ', '')
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('');
            return (
              <article
                key={member.name}
                className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-6 space-y-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#006A47] text-white font-editorial text-lg font-semibold flex items-center justify-center">
                  {initials}
                </div>
                <div>
                  <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                    {member.name}
                  </h3>
                  <p className="text-xs text-[#006A47] dark:text-[#6EE7B7] font-medium mt-0.5">{member.role}</p>
                  <p className="text-xs text-[#6B7A70] dark:text-[#8BA396] mt-0.5">{member.city}</p>
                </div>
                <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">{member.bio}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
