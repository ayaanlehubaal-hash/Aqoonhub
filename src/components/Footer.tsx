import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone, Globe, Youtube, Send } from 'lucide-react';
import { CourseCategory, PageRoute } from '../types';
import { TranslateFn } from '../data/translations';
import { AqoonHubMark } from './Header';

interface FooterProps {
  t: TranslateFn;
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (cat: CourseCategory) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const Footer: React.FC<FooterProps> = ({
  t,
  onNavigate,
  onSelectCategory,
  onNotify,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      onNotify('Fadlan geli cinwaan email oo sax ah.', 'error');
      return;
    }
    setSubscribed(true);
    setEmail('');
    onNotify('Waad ku mahadsan tahay! Wargelinta cusub ee AqoonHub waad iska diiwaangelisay.', 'success');
  };

  return (
    <footer className="relative overflow-hidden bg-[#0D1E17] text-[#E7F0E8] border-t border-[#1D3B30]">
      {/* Subtle top emerald highlight & Somali geometric lattice motif */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#34D399]/50 to-transparent"
      />
      <div aria-hidden="true" className="absolute inset-0 somali-motif-dark opacity-70 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28 md:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-6">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 text-white group"
            >
              <AqoonHubMark inverted />
              <span className="font-editorial text-2xl font-bold tracking-tight group-hover:text-[#9CE0C2] transition-colors">
                AqoonHub
              </span>
            </button>
            <p className="text-sm text-[#BDD0C2] leading-relaxed max-w-sm">
              {t('footerAbout')}
            </p>
            <div className="space-y-2.5 text-sm text-[#BDD0C2]">
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#75C3A1] shrink-0" />
                <span>info@aqoonhub.so</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#75C3A1] shrink-0" />
                <span className="tabular-nums">+252 61 555 0190</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#75C3A1] shrink-0" />
                <span>Waddada Maka Al-Mukarama, Muqdisho</span>
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'Websaydhka AqoonHub', icon: Globe, action: () => onNavigate('about') },
                { label: 'Muqaallada YouTube', icon: Youtube, action: () => onNavigate('courses') },
                { label: 'Nala soo xiriir', icon: Send, action: () => onNavigate('contact') },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.label}
                    type="button"
                    aria-label={s.label}
                    onClick={s.action}
                    className="w-9 h-9 rounded-xl bg-[#163026] hover:bg-[#0B8F62] border border-[#244A3C] text-[#9CE0C2] hover:text-white flex items-center justify-center transition-all hover:-translate-y-0.5"
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Site links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-semibold text-white">{t('footerPages')}</h4>
            <ul className="space-y-2.5 text-sm text-[#BDD0C2]">
              {[
                { label: t('navHome'), page: 'home' as PageRoute },
                { label: t('navCourses'), page: 'courses' as PageRoute },
                { label: t('navBundles'), page: 'bundles' as PageRoute },
                { label: t('navLiveClasses'), page: 'live-classes' as PageRoute },
                { label: t('navInstructors'), page: 'instructors' as PageRoute },
                { label: t('navBlog'), page: 'blog' as PageRoute },
                { label: t('navFaq'), page: 'faq' as PageRoute },
                { label: t('navAbout'), page: 'about' as PageRoute },
                { label: t('navContact'), page: 'contact' as PageRoute },
              ].map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.page)}
                    className="hover:text-[#9CE0C2] hover:translate-x-0.5 rtl:hover:-translate-x-0.5 transition-all"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-semibold text-white">{t('footerCategories')}</h4>
            <ul className="space-y-2.5 text-sm text-[#BDD0C2]">
              {(['Teknoloojiyad', 'Ganacsi', 'Naqshadeyn', 'Xog & AI', 'Suuqgeyn', 'Luqado'] as CourseCategory[]).map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className="hover:text-[#9CE0C2] hover:translate-x-0.5 rtl:hover:-translate-x-0.5 transition-all"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <div className="bg-[#132920]/85 border border-[#244A3C] rounded-3xl p-6 sm:p-7 space-y-4 backdrop-blur-sm">
              <h4 className="font-editorial text-xl font-semibold text-white">
                {t('footerNewsletter')}
              </h4>
              <p className="text-sm text-[#BDD0C2] leading-relaxed">
                Hel koorsooyinka cusub, fursadaha shaqada, iyo deeqaha waxbarasho ee bishiiba mar.
              </p>
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="emailkaaga@tusaale.so"
                  aria-label="Emailka wargelinta"
                  className="w-full px-4 py-3 rounded-xl bg-[#0C1C16] border border-[#285041] text-sm text-white placeholder-[#85A08F] focus:outline-none focus:border-[#75C3A1] transition-colors"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B8F62] hover:bg-[#0EA471] active:scale-[0.98] text-white text-sm font-semibold transition-all shadow-[0_10px_24px_-10px_rgba(11,143,98,0.6)]"
                >
                  {t('footerSubscribe')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </form>
              {subscribed && (
                <p className="text-xs text-[#9CE0C2] font-medium">
                  Waad ku guulaysatay isdiiwaangelinta wargelinta AqoonHub.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-[#1F3D32] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9AB0A1]">
          <p>© {new Date().getFullYear()} AqoonHub. {t('footerRights')}</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('faq')}
              className="hover:text-white transition-colors"
            >
              {t('navFaq')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-white transition-colors"
            >
              {t('navTerms')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-white transition-colors"
            >
              {t('navPrivacy')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
