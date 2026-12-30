import React from 'react';
import { FileText, ShieldCheck } from 'lucide-react';
import { PageRoute } from '../types';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (page: PageRoute) => void;
}

const LAST_UPDATED = '30 Disembar 2026';

export const LegalPage: React.FC<LegalPageProps> = ({ mode, onNavigate }) => {
  const isPrivacy = mode === 'privacy';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <header className="space-y-4 border-b border-[#DCE6DC] dark:border-[#24382F] pb-8">
        <div className="w-12 h-12 rounded-2xl bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center">
          {isPrivacy ? <ShieldCheck className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          {isPrivacy ? 'Siyaasadda Sirta & Xogta Ardayga' : 'Shuruudaha Adeegga AqoonHub'}
        </h1>
        <p className="text-sm text-[#6B7A70] dark:text-[#89A295]">
          Markii u dambaysay ee la cusboonaysiiyay: <strong className="text-[#171D19] dark:text-[#ECF4EF]">{LAST_UPDATED}</strong>
        </p>
      </header>

      <div className="space-y-8 text-sm sm:text-base text-[#171D19] dark:text-[#DCE8E0] leading-relaxed">
        {isPrivacy ? (
          <>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">1. Xogta Aan Ururino</h2>
              <p>
                Markaad isticmaasho AqoonHub waxaan kaydinaa oo keliya xogta lagama maarmaanka u ah waxbarashadaada: magacaaga, emailkaaga, telefoonkaaga (haddii aad geliso), doorbidista luqadda, koorsooyinka aad ku biirtay, natiijooyinka imtixaannada, iyo shahaadooyinkaaga.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">2. Sida Aan U Isticmaalno Xogta</h2>
              <p>
                Xogtaada waxaa loo adeegsadaa in lagu maamulo horumarkaaga, lagugu soo saaro shahaadooyin la xaqiijin karo, laguu diro ogeysiisyo la xiriira koorsooyinkaaga iyo fasalada tooska ah, iyo in la hagaajiyo tayada madasha. Xogtaada marna lama iibiyo lamana siiyo shirkado xayeysiis.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">3. Xogta Lacag Bixinta (Tijaabo)</h2>
              <p>
                Bogga Lacag Bixinta ee hadda ku jira AqoonHub waa hab tijaabo ah oo keliya (demo/placeholder). Ma qaadno mana kaydino xogta kaarka bangiga ee dhabta ah ama furayaasha mobile money.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">4. Ammaanka & Kaydinta</h2>
              <p>
                Xogta waxaa lagu ilaaliyaa xeerarka ammaanka ee Firebase Authentication & Cloud Firestore iyadoo arday kasta loo gaar yeelay xogtiisa shakhsiga ah (PII isolation). Xogta ku jirta browser-kaaga (localStorage) waxaad tirtiri kartaa markasta.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">5. Xuquuqdaada</h2>
              <p>
                Waxaad xaq u leedahay inaad cusboonaysiiso xogtaada Bogga Dejinta Koontada, aad beddesho ogeysiisyada emailka, ama aad nala soo xiriirto si lagaa caawiyo tirtiridda koontadaada.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">1. Aqbalaadda Shuruudaha</h2>
              <p>
                Isticmaalkaaga AqoonHub wuxuu la macno yahay inaad oggolaatay shuruudahan. Hadafkeennu waa inaan abuurno jawi waxbarasho oo ixtiraam, hufnaan, iyo tayo sare leh.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">2. Koontada Ardayga</h2>
              <p>
                Waad mas’uul ka tahay ilaalinta sirta koontadaada iyo furahaaga sirta ah. Fadlan ha la wadaagin koontadaada dad kale oo hubi in macluumaadka magacaaga uu sax yahay si shahaadooyinkaagu u saxnaadaan.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">3. Xuquuqda Koorsooyinka & Shahaadooyinka</h2>
              <p>
                Casharrada fiidiyowga, imtixaannada, iyo qoraallada waxbarashada ee AqoonHub waxaa iska leh AqoonHub iyo macallimiinteeda. Uma oggolin in si aan sharci ahayn dib loogu iibiyo ama loo faafiyo.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">4. Lacag Bixinta & Xirmooyinka Demo-ga ah</h2>
              <p>
                Dhammaan dalabaadka iyo qiime-dhimisyada kuuboonnada ee lagu sameeyo noocan waa tijaabo (placeholder) aan wax lacag dhab ah lagu qaadaynin. Xaaladaha rasmi ah waxaa la soo daabici doonaa ka hor inta aan la bilaabin lacag-qabasho dhab ah.
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-editorial text-2xl font-semibold">5. Anshaxa Bulshada</h2>
              <p>
                Faallooyinka iyo wada-hadallada koorsooyinka waa inay ahaadaan kuwo wax dhisaya oo xushmad leh. Maamulku wuxuu xaq u leeyahay inuu qariyo ama tirtiro faallooyinka ka baxsan anshaxa waxbarashada.
              </p>
            </section>
          </>
        )}
      </div>

      <div className="pt-6 border-t border-[#DCE6DC] dark:border-[#24382F] flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate(isPrivacy ? 'terms' : 'privacy')}
          className="px-5 py-2.5 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-white dark:hover:bg-[#14221C]"
        >
          {isPrivacy ? 'Akhri Shuruudaha Adeegga' : 'Akhri Siyaasadda Sirta'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="px-5 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold"
        >
          Nala Soo Xiriir
        </button>
      </div>
    </div>
  );
};
