import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { UserRole } from '../types';
import { AqoonHubMark } from '../components/Header';
import { MEDIA_ASSETS } from '../data/seedCourses';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
  onLocalLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onLocalSignup: (
    name: string,
    email: string,
    password: string,
    role: UserRole
  ) => Promise<{ ok: boolean; error?: string }>;
  onGoogleLogin: () => Promise<{ ok: boolean; error?: string }>;
  onResetPassword?: (email: string) => Promise<{ ok: boolean; message: string }>;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onLocalLogin,
  onLocalSignup,
  onGoogleLogin,
  onResetPassword,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode);
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  const [role, setRole] = useState<UserRole>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Fadlan geli cinwaan email oo sax ah.');
      return;
    }

    if (mode === 'reset') {
      setBusy(true);
      try {
        if (onResetPassword) {
          const res = await onResetPassword(cleanEmail);
          setResetMessage(res.message);
        } else {
          setResetMessage(
            `Codsiga dib-u-dejinta furaha sirta ah ee ${cleanEmail} waa la diiwaangeliyay (tijaabo).`
          );
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Furaha sirta ahi waa inuu noqdaa ugu yaraan 6 xaraf.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Fadlan geli magacaaga oo buuxa.');
      return;
    }

    setBusy(true);
    try {
      const res =
        mode === 'login'
          ? await onLocalLogin(cleanEmail, password)
          : await onLocalSignup(name.trim(), cleanEmail, password, role);
      if (!res.ok && res.error) setError(res.error);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await onGoogleLogin();
      if (!res.ok && res.error) setError(res.error);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setResetMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_20px_50px_-24px_rgba(0,106,71,0.16)]">
        {/* Left Form Column */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 space-y-6">
          <div className="flex items-center gap-2.5">
            <AqoonHubMark />
            <span className="font-editorial text-xl font-bold text-[#171D19] dark:text-[#ECF4EF]">AqoonHub</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-editorial text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              {mode === 'reset'
                ? 'Dib u deji furaha sirta'
                : mode === 'login'
                ? 'Kusoo dhowow mar kale'
                : 'Abuur koontadaada'}
            </h1>
            <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
              {mode === 'reset'
                ? 'Geli emailkaaga si aan kuugu dirno tilmaamaha dib-u-dejinta furahaaga sirta ah.'
                : mode === 'login'
                ? 'Gal koontadaada si aad u sii wadato koorsooyinkaaga iyo shahaadooyinkaaga.'
                : 'Bilow barashada xirfadaha casriga ah adigoo dooranaya doorkaaga.'}
            </p>
          </div>

          {mode === 'reset' ? (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setResetMessage('');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              Ku noqo Gal Koontada
            </button>
          ) : (
            <>
              {/* Segmented Mode Tabs */}
              <div className="grid grid-cols-2 p-1 bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                    mode === 'login'
                      ? 'bg-white dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] shadow-sm'
                      : 'text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF]'
                  }`}
                >
                  Gal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] shadow-sm'
                      : 'text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF]'
                  }`}
                >
                  Isdiiwaangeli
                </button>
              </div>

              {/* Google Sign-In via Firebase Auth */}
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="w-full py-2.5 px-4 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] bg-white dark:bg-[#0F1B15] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027] text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] flex items-center justify-center gap-3 transition-colors disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Ku gal Google (Firebase Auth)
              </button>

              <div className="flex items-center gap-3 text-xs text-[#6B7A70] dark:text-[#89A295]">
                <div className="h-px flex-1 bg-[#E5EEE5] dark:bg-[#24382F]" />
                <span>ama ku gal email & fure</span>
                <div className="h-px flex-1 bg-[#E5EEE5] dark:bg-[#24382F]" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Dooro Doorka
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['student', 'admin'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                          role === r
                            ? 'border-[#006A47] dark:border-[#6EE0B0] bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] font-semibold'
                            : 'border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC] hover:bg-[#F5FBF4] dark:hover:bg-[#192B23]'
                        }`}
                      >
                        {r === 'student' ? 'Arday' : 'Maamule'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Magacaaga oo buuxa
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tusaale: Cabdi Maxamed"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                Cinwaanka Emailka
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="emailkaaga@aqoonhub.so"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
              />
            </div>

            {mode !== 'reset' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-password" className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    Furaha Sirta ah
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError('');
                        setResetMessage('');
                      }}
                      className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
                    >
                      Furaha sirta ma illowday?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 pe-11 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label={showPass ? 'Qari furaha' : 'Muuji furaha'}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#321919] border border-[#FECACA] dark:border-[#632929] px-3.5 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            {resetMessage && (
              <div role="status" className="flex items-start gap-2.5 text-xs text-[#006A47] dark:text-[#6EE0B0] bg-[#E7F2E8] dark:bg-[#1C3027] border border-[#006A47]/25 px-3.5 py-3 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              {mode === 'reset' ? (
                <>
                  <KeyRound className="w-4 h-4" />
                  Dir Linkiga Dib-u-dejinta
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  Gal Koontada
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Isdiiwaangeli
                </>
              )}
            </button>
          </form>

          {/* Demo Accounts Quick Reference */}
          <div className="pt-4 border-t border-[#EBF2EB] dark:border-[#24382F] space-y-2.5">
            <p className="text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC]">
              Koontooyinka Tijaabada ah (guji si aad u buuxiso):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('arday@aqoonhub.so', 'arday123')}
                className="text-start p-3 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] hover:border-[#006A47]/50 transition-colors"
              >
                <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7]">Arday (Demo)</p>
                <p className="text-[11px] font-mono text-[#171D19] dark:text-[#ECF4EF] truncate">arday@aqoonhub.so</p>
                <p className="text-[11px] font-mono text-[#6B7A70] dark:text-[#8BA396]">arday123</p>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@aqoonhub.so', 'admin123')}
                className="text-start p-3 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] hover:border-[#006A47]/50 transition-colors"
              >
                <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE7B7]">Maamule (Demo)</p>
                <p className="text-[11px] font-mono text-[#171D19] dark:text-[#ECF4EF] truncate">admin@aqoonhub.so</p>
                <p className="text-[11px] font-mono text-[#6B7A70] dark:text-[#8BA396]">admin123</p>
              </button>
            </div>
          </div>
        </div>

        {/* Right Editorial Image Column */}
        <div className="hidden lg:block lg:col-span-6 relative bg-[#0E281E]">
          <img
            src={MEDIA_ASSETS.campus}
            alt="Ardayda AqoonHub oo wax baranaya"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D2119]/90 via-[#0D2119]/35 to-transparent flex flex-col justify-end p-12 text-white space-y-3">
            <h2 className="font-editorial text-3xl font-semibold leading-snug">
              Baro xirfad cusub maalin kasta, meel kasta oo aad joogto.
            </h2>
            <p className="text-sm text-[#D7EDE2] max-w-md leading-relaxed">
              Ku soo biir kumannaan arday oo ku dhisanaya mustaqbalkooda koorsooyin tayo sare leh oo af-Soomaali ah.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
