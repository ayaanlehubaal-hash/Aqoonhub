import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, CheckCircle2, ChevronDown, Send } from 'lucide-react';
import { ContactMessage, VALIDATION_LIMITS } from '../types';

interface ContactPageProps {
  onSendMessage: (msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<void>;
}

const CONTACT_FAQS = [
  {
    q: 'Mudo intee le’eg ayaad ku soo jawaabtaan?',
    a: 'Fariimaha soo dhaca inta badan waxaan ku soo jawaabnaa 24 saac gudahood maalmaha shaqada (Sabti ilaa Khamiis).',
  },
  {
    q: 'Shirkaduhu ma dalban karaan tababar kooxeed?',
    a: 'Haa! Waxaan u diyaarinaa tababarro gaar ah oo loogu talagalay shaqaalaha shirkadaha, hay’adaha, iyo jaamacadaha.',
  },
  {
    q: 'Sideen macallin ugu noqon karaa AqoonHub?',
    a: 'Noo soo dir farriin ciwaankeedu yahay “Dalab Macallinimo” adigoo ku daraya khibraddaada iyo koorsooyinka aad dhigi karto.',
  },
];

export const ContactPage: React.FC<ContactPageProps> = ({ onSendMessage }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (name.trim().length < VALIDATION_LIMITS.NAME_MIN) {
      errs.name = 'Fadlan geli magacaaga oo buuxa (ugu yaraan 2 xaraf).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Fadlan geli cinwaan email oo sax ah.';
    }
    if (subject.trim().length < VALIDATION_LIMITS.SUBJECT_MIN) {
      errs.subject = 'Fadlan geli cinwaanka fariintaada.';
    }
    if (message.trim().length < VALIDATION_LIMITS.MESSAGE_MIN) {
      errs.message = 'Fadlan faahfaahi fariintaada (ugu yaraan 10 xaraf).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSendMessage({
        name: name.trim().slice(0, VALIDATION_LIMITS.NAME_MAX),
        email: email.trim().slice(0, VALIDATION_LIMITS.EMAIL_MAX),
        phone: phone.trim().slice(0, VALIDATION_LIMITS.PHONE_MAX),
        subject: subject.trim().slice(0, VALIDATION_LIMITS.SUBJECT_MAX),
        message: message.trim().slice(0, VALIDATION_LIMITS.MESSAGE_MAX),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      setErrors({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE7B7]">Nala Soo Xiriir</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Had iyo jeer waan ku diyaarsannahay caawintaada.
        </h1>
        <p className="text-base text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
          Su’aal ma ka qabtaa koorsooyinka, lacag-bixinta, ama tababarka kooxaha? Noo soo dir farriin ama si toos ah noola soo xiriir.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Form */}
        <div className="lg:col-span-7 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-7 sm:p-10">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Fariintaada si guul leh ayaa loo diray!
              </h2>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] max-w-md mx-auto">
                Waad ku mahadsan tahay la xiriirkaaga AqoonHub. Kooxdayada maamulka waxay kuugu soo jawaabi doonaan emailkaaga 24 saac gudahood.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
              >
                Dir Farriin Kale
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Noo soo dir farriin
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Magacaaga oo buuxa *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tusaale: Aamina Maxamed"
                    className={`w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none ${
                      errors.name ? 'border-[#B91C1C]' : 'border-[#DCE6DC] dark:border-[#24382F] focus:border-[#006A47]'
                    }`}
                  />
                  {errors.name && <p role="alert" className="text-xs text-[#B91C1C]">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Cinwaanka Emailka *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aamina@tusaale.so"
                    className={`w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none ${
                      errors.email ? 'border-[#B91C1C]' : 'border-[#DCE6DC] dark:border-[#24382F] focus:border-[#006A47]'
                    }`}
                  />
                  {errors.email && <p role="alert" className="text-xs text-[#B91C1C]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Telefoonka (ikhtiyaari)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+252 61 ..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Mawduuca *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Su’aal ku saabsan koorsada..."
                    className={`w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none ${
                      errors.subject
                        ? 'border-[#B91C1C]'
                        : 'border-[#DCE6DC] dark:border-[#24382F] focus:border-[#006A47]'
                    }`}
                  />
                  {errors.subject && <p role="alert" className="text-xs text-[#B91C1C]">{errors.subject}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                  Fariintaada *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Halkan ku qor faahfaahinta su’aashaada ama codsigaaga..."
                  className={`w-full px-4 py-3 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none resize-y ${
                    errors.message
                      ? 'border-[#B91C1C]'
                      : 'border-[#DCE6DC] dark:border-[#24382F] focus:border-[#006A47]'
                  }`}
                />
                {errors.message && <p role="alert" className="text-xs text-[#B91C1C]">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Waa la dirayaa...' : 'Dir Fariinta'}
              </button>
            </form>
          )}
        </div>

        {/* Contact Info & Stylized Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-7 space-y-5">
            <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              Xogta Xiriirka
            </h2>
            <div className="space-y-4 text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#171D19] dark:text-[#ECF4EF]">Email</p>
                  <p>info@aqoonhub.so</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#171D19] dark:text-[#ECF4EF]">Telefoon & WhatsApp</p>
                  <p className="tabular-nums">+252 61 555 0190</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#171D19] dark:text-[#ECF4EF]">Xafiisyada</p>
                  <p>Waddada Maka Al-Mukarama, Muqdisho</p>
                  <p>Xarunta Jigjiga Yar, Hargeysa</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#171D19] dark:text-[#ECF4EF]">Saacadaha Shaqada</p>
                  <p className="tabular-nums">Sabti – Khamiis · 08:00 – 17:00 EAT</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stylized Editorial Map Illustration */}
          <div className="relative bg-[#0E281E] rounded-3xl overflow-hidden border border-[#1B4233] h-56 flex items-end p-6">
            <svg
              viewBox="0 0 400 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute inset-0 w-full h-full opacity-45"
              preserveAspectRatio="xMidYMid slice"
            >
              <path d="M0 50H400M0 110H400M0 170H400" stroke="#2D6A52" strokeWidth="1" />
              <path d="M60 0V220M140 0V220M220 0V220M300 0V220" stroke="#2D6A52" strokeWidth="1" />
              <path
                d="M20 190 Q120 110 210 130 T380 40"
                stroke="#0B8F62"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="205" cy="128" r="18" fill="#0B8F62" fillOpacity="0.28" />
              <circle cx="205" cy="128" r="6" fill="#9CE0C2" />
              <circle cx="122" cy="74" r="12" fill="#0B8F62" fillOpacity="0.25" />
              <circle cx="122" cy="74" r="4" fill="#9CE0C2" />
            </svg>
            <div className="relative z-10 text-white space-y-1">
              <p className="text-xs text-[#9CE0C2] font-medium">Muqdisho · Hargeysa</p>
              <p className="font-editorial text-lg font-semibold">Xarumaha AqoonHub</p>
            </div>
          </div>
        </div>
      </div>

      {/* Contact FAQ */}
      <section className="max-w-3xl space-y-5">
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Su’aalaha Xiriirka
        </h2>
        <div className="divide-y divide-[#DCE6DC] dark:divide-[#24382F] border-y border-[#DCE6DC] dark:border-[#24382F]">
          {CONTACT_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  aria-expanded={open}
                  className="w-full py-4 flex items-center justify-between gap-4 text-start"
                >
                  <span className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#006A47] dark:text-[#6EE7B7] shrink-0 transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="pb-4 text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
