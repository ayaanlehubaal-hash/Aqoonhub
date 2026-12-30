import React, { useState } from 'react';
import { Bell, Camera, CheckCircle2, KeyRound, Save, User } from 'lucide-react';
import {
  DEFAULT_EMAIL_PREFERENCES,
  EmailPreferences,
  LanguageItem,
  UserProfile,
} from '../types';

interface ProfileSettingsPageProps {
  user: UserProfile;
  languages: LanguageItem[];
  onSaveProfile: (updates: {
    name: string;
    phone: string;
    bio: string;
    photoURL?: string;
    preferredLanguage: string;
    emailPreferences: EmailPreferences;
  }) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const ProfileSettingsPage: React.FC<ProfileSettingsPageProps> = ({
  user,
  languages,
  onSaveProfile,
  onNotify,
}) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');
  const [photoURL, setPhotoURL] = useState(user.photoURL || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user.preferredLanguage || 'so');
  const [emailPrefs, setEmailPrefs] = useState<EmailPreferences>({
    ...DEFAULT_EMAIL_PREFERENCES,
    ...(user.emailPreferences || {}),
  });
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const activeLanguages = languages.filter((l) => l.active);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Fadlan dooro fayl sawir ah (JPG, PNG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoURL(reader.result);
        onNotify('Horudhaca sawirka profile-ka waa la cusboonaysiiyay.', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      onNotify('Magacaagu waa inuu ka koobnaadaa ugu yaraan 2 xaraf.', 'error');
      return;
    }
    setSaving(true);
    setSavedFlag(false);
    try {
      await onSaveProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        photoURL: photoURL || undefined,
        preferredLanguage,
        emailPreferences: emailPrefs,
      });
      setSavedFlag(true);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordPlaceholder = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 6) {
      onNotify('Furaha cusub waa inuu noqdaa ugu yaraan 6 xaraf.', 'error');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    onNotify('Tijaabo: Codsiga beddelidda furaha sirta ah waa la diiwaangeliyay (placeholder).', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
          Dejinta Koontada
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Profile-ka & Doorbidista Ogeysiisyada
        </h1>
        <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
          Maamul macluumaadkaaga, luqadda aad doorbidayso, iyo ogeysiisyada emailka (placeholder).
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 sm:p-8 space-y-6"
      >
        {/* Avatar Preview + Upload */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#EBF2EB] dark:border-[#24382F]">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center shrink-0">
            {photoURL ? (
              <img src={photoURL} alt={name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-9 h-9" />
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">{user.email}</p>
            <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">
              Doorka: <strong className="text-[#006A47] dark:text-[#6EE0B0]">{user.role === 'admin' ? 'Maamule' : 'Arday'}</strong>
            </p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027] cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-[#006A47] dark:text-[#6EE0B0]" />
              Soo Geli Sawir (Preview)
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
              Magaca oo buuxa
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-phone" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
              Lambarka Telefoonka
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+252 61 ..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="prof-lang" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
            Luqadda aad doorbidayso
          </label>
          <select
            id="prof-lang"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
            className="w-full sm:w-72 px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
          >
            {activeLanguages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.nativeName} ({l.nameSo})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="prof-bio" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
            Taariikh kooban (Bio)
          </label>
          <textarea
            id="prof-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Wax yar oo ku saabsan xirfadahaaga iyo hadafkaaga waxbarasho..."
            className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
          />
        </div>

        {/* Email notification preference toggles (placeholder) */}
        <div className="pt-5 border-t border-[#EBF2EB] dark:border-[#24382F] space-y-3">
          <div className="flex items-center gap-2 text-[#006A47] dark:text-[#6EE0B0]">
            <Bell className="w-4 h-4" />
            <h2 className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              Ogeysiisyada Emailka (Placeholder)
            </h2>
          </div>
          <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">
            Dooro noocyada farriimaha lagu darayo liiska `emailQueue` — wax email dhab ah lama dirayo ilaa provider lagu xiro.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {(
              [
                ['enrolment', 'Xaqiijinta isdiiwaangelinta koorsada'],
                ['certificate', 'Marka shahaadadaadu diyaar noqoto'],
                ['newCourse', 'Koorsooyinka cusub & xirmooyinka'],
                ['liveClassReminder', 'Xasuusinta fasalada tooska ah'],
              ] as [keyof EmailPreferences, string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-xs font-medium text-[#171D19] dark:text-[#ECF4EF] cursor-pointer"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={emailPrefs[key]}
                  onChange={(e) =>
                    setEmailPrefs((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="w-4 h-4 rounded text-[#006A47]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Waa la kaydinayaa...' : 'Keydi Isbeddelka'}
          </button>
          {savedFlag && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
              <CheckCircle2 className="w-4 h-4" />
              Waa la kaydiyay!
            </span>
          )}
        </div>
      </form>

      {/* Change Password Placeholder */}
      <form
        onSubmit={handlePasswordPlaceholder}
        className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-center gap-2 text-[#006A47] dark:text-[#6EE0B0]">
          <KeyRound className="w-4 h-4" />
          <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Beddel Furaha Sirta ah (Placeholder)
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="pw-current" className="text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC]">
              Furaha Hadda
            </label>
            <input
              id="pw-current"
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pw-new" className="text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC]">
              Furaha Cusub
            </label>
            <input
              id="pw-new"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="Ugu yaraan 6 xaraf"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027]"
        >
          Cusboonaysii Furaha (Demo)
        </button>
      </form>
    </div>
  );
};
