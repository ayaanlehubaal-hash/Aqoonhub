import React, { useState } from 'react';
import {
  Mail,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
  Video,
  FileText,
  Layers,
  Tag,
} from 'lucide-react';
import {
  BlogCategory,
  BlogPost,
  Course,
  CourseBundle,
  CouponCode,
  CouponType,
  EmailQueueItem,
  InstructorProfile,
  LiveSession,
  OrderRecord,
  PAYMENT_METHOD_LABELS,
  formatMogadishuDateTime,
  slugifySomali,
} from '../types';
import { MEDIA_ASSETS } from '../data/seedCourses';

export type ContentTabKind = 'orders' | 'instructors' | 'blog' | 'bundles' | 'live' | 'emails';

interface AdminContentManagerProps {
  mode: ContentTabKind;
  courses: Course[];
  orders: OrderRecord[];
  instructors: InstructorProfile[];
  posts: BlogPost[];
  bundles: CourseBundle[];
  coupons: CouponCode[];
  liveSessions: LiveSession[];
  emailQueue: EmailQueueItem[];
  onSaveInstructor: (inst: InstructorProfile, isNew: boolean) => Promise<void>;
  onDeleteInstructor: (id: string) => Promise<void>;
  onSavePost: (post: BlogPost, isNew: boolean) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  onSaveBundle: (bundle: CourseBundle, isNew: boolean) => Promise<void>;
  onDeleteBundle: (id: string) => Promise<void>;
  onSaveCoupon: (coupon: CouponCode, isNew: boolean) => Promise<void>;
  onDeleteCoupon: (id: string) => Promise<void>;
  onSaveLiveSession: (session: LiveSession, isNew: boolean) => Promise<void>;
  onDeleteLiveSession: (id: string) => Promise<void>;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const inputCls =
  'w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]';

export const AdminContentManager: React.FC<AdminContentManagerProps> = ({
  mode,
  courses,
  orders,
  instructors,
  posts,
  bundles,
  coupons,
  liveSessions,
  emailQueue,
  onSaveInstructor,
  onDeleteInstructor,
  onSavePost,
  onDeletePost,
  onSaveBundle,
  onDeleteBundle,
  onSaveCoupon,
  onDeleteCoupon,
  onSaveLiveSession,
  onDeleteLiveSession,
  onNotify,
}) => {
  // Instructor form
  const [instName, setInstName] = useState('');
  const [instRole, setInstRole] = useState('');
  const [instLoc, setInstLoc] = useState('Muqdisho');
  const [instBio, setInstBio] = useState('');
  const [instSkills, setInstSkills] = useState('');

  // Blog form
  const [postTitle, setPostTitle] = useState('');
  const [postCat, setPostCat] = useState<BlogCategory>('Shaqooyin');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postAuthor, setPostAuthor] = useState('Kooxda AqoonHub');

  // Bundle form
  const [bndTitle, setBndTitle] = useState('');
  const [bndDesc, setBndDesc] = useState('');
  const [bndPrice, setBndPrice] = useState('59');
  const [bndOrig, setBndOrig] = useState('98');
  const [bndCourseIds, setBndCourseIds] = useState<string[]>([]);

  // Coupon form
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState<CouponType>('percent');
  const [cpnVal, setCpnVal] = useState('20');
  const [cpnExp, setCpnExp] = useState('2027-12-31');
  const [cpnLimit, setCpnLimit] = useState('100');

  // Live session form
  const [liveTitle, setLiveTitle] = useState('');
  const [liveInst, setLiveInst] = useState('');
  const [liveCourseId, setLiveCourseId] = useState('');
  const [liveWhen, setLiveWhen] = useState('2027-01-20T17:00');
  const [liveLink, setLiveLink] = useState('https://zoom.us/j/placeholder-aqoonhub');

  // Email template preview state
  const [tplKind, setTplKind] = useState<'enrolment' | 'certificate' | 'new_course' | 'live_class'>('enrolment');

  if (mode === 'orders') {
    return (
      <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#006A47] dark:text-[#6EE0B0]" />
          <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Dalabaadka Tijaabada ({orders.length})
          </h2>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">Weli wax dalab demo ah lama samayn.</p>
        ) : (
          <div className="overflow-x-auto aqoon-scroll">
            <table className="w-full text-sm text-start">
              <thead className="text-xs text-[#6B7A70] dark:text-[#89A295] border-b border-[#DCE6DC] dark:border-[#24382F]">
                <tr>
                  <th className="py-3 pe-4 text-start">Rasiid</th>
                  <th className="py-3 pe-4 text-start">Ardayga</th>
                  <th className="py-3 pe-4 text-start">Habka</th>
                  <th className="py-3 pe-4 text-start">Kuuboon</th>
                  <th className="py-3 pe-4 text-start">Wadarta</th>
                  <th className="py-3 text-start">Xaalad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pe-4 font-mono text-xs">{o.receiptCode}</td>
                    <td className="py-3 pe-4">
                      <p className="font-medium text-[#171D19] dark:text-[#ECF4EF]">{o.userName}</p>
                      <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">{o.userEmail}</p>
                    </td>
                    <td className="py-3 pe-4 text-xs">{PAYMENT_METHOD_LABELS[o.paymentMethod]?.label}</td>
                    <td className="py-3 pe-4 font-mono text-xs">{o.couponCode || '—'}</td>
                    <td className="py-3 pe-4 font-mono font-semibold">${o.total.toFixed(2)}</td>
                    <td className="py-3 text-xs font-semibold">
                      <span className={o.status === 'completed_demo' ? 'text-[#006A47] dark:text-[#6EE0B0]' : 'text-[#B91C1C]'}>
                        {o.status === 'completed_demo' ? 'Guul (Demo)' : 'Fashil (Demo)'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'instructors') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (instName.trim().length < 2 || instRole.trim().length < 2) {
              onNotify('Fadlan geli magaca iyo doorka macallinka.', 'error');
              return;
            }
            const now = new Date().toISOString();
            await onSaveInstructor(
              {
                id: `inst-${Date.now()}`,
                name: instName.trim(),
                role: instRole.trim(),
                location: instLoc.trim() || 'Muqdisho',
                bio: instBio.trim() || 'Khabiir wax ka dhiga madasha AqoonHub.',
                photoURL: MEDIA_ASSETS.campus,
                expertise: instSkills
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                languages: ['so'],
                rating: 4.9,
                studentsCount: 0,
                featured: false,
                createdAt: now,
                updatedAt: now,
              },
              true
            );
            setInstName('');
            setInstRole('');
            setInstBio('');
            setInstSkills('');
          }}
          className="lg:col-span-5 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-3.5"
        >
          <h2 className="font-editorial text-xl font-semibold flex items-center gap-2 text-[#171D19] dark:text-[#ECF4EF]">
            <Users className="w-5 h-5 text-[#006A47] dark:text-[#6EE0B0]" />
            Ku dar Macallin Cusub
          </h2>
          <input value={instName} onChange={(e) => setInstName(e.target.value)} placeholder="Magaca oo buuxa *" className={inputCls} />
          <input value={instRole} onChange={(e) => setInstRole(e.target.value)} placeholder="Takhasuska / Doorka *" className={inputCls} />
          <input value={instLoc} onChange={(e) => setInstLoc(e.target.value)} placeholder="Magaalada" className={inputCls} />
          <input value={instSkills} onChange={(e) => setInstSkills(e.target.value)} placeholder="Xirfado (kala saar hakad: React, SQL)" className={inputCls} />
          <textarea rows={3} value={instBio} onChange={(e) => setInstBio(e.target.value)} placeholder="Taariikh kooban..." className={inputCls} />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Kaydi Macallinka
          </button>
        </form>

        <div className="lg:col-span-7 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
          <h2 className="font-editorial text-xl font-semibold pb-3 text-[#171D19] dark:text-[#ECF4EF]">
            Macallimiinta ({instructors.length})
          </h2>
          {instructors.map((inst) => (
            <div key={inst.id} className="py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">{inst.name}</p>
                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] truncate">{inst.role} · {inst.location}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteInstructor(inst.id)}
                aria-label={`Tirtir ${inst.name}`}
                className="p-2 rounded-lg text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-[#321919]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'blog') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (postTitle.trim().length < 3 || postContent.trim().length < 10) {
              onNotify('Fadlan geli cinwaan iyo qoraal maqaal oo dhammaystiran.', 'error');
              return;
            }
            const now = new Date().toISOString();
            await onSavePost(
              {
                id: `post-${Date.now()}`,
                title: postTitle.trim(),
                slug: slugifySomali(postTitle),
                excerpt: postExcerpt.trim() || postContent.trim().slice(0, 140),
                content: postContent.trim(),
                category: postCat,
                authorName: postAuthor.trim() || 'Kooxda AqoonHub',
                authorRole: 'Qoraa AqoonHub',
                coverImage: MEDIA_ASSETS.heroStudents,
                readTimeMinutes: Math.max(2, Math.round(postContent.trim().split(/\s+/).length / 160)),
                published: true,
                createdAt: now,
                updatedAt: now,
              },
              true
            );
            setPostTitle('');
            setPostExcerpt('');
            setPostContent('');
          }}
          className="lg:col-span-5 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-3.5"
        >
          <h2 className="font-editorial text-xl font-semibold flex items-center gap-2 text-[#171D19] dark:text-[#ECF4EF]">
            <FileText className="w-5 h-5 text-[#006A47] dark:text-[#6EE0B0]" />
            Qor Maqaal Cusub
          </h2>
          <input value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Cinwaanka maqaalka *" className={inputCls} />
          <select value={postCat} onChange={(e) => setPostCat(e.target.value as BlogCategory)} className={inputCls}>
            <option value="Shaqooyin">Shaqooyin</option>
            <option value="Teknoloojiyad">Teknoloojiyad</option>
            <option value="Talooyin Waxbarasho">Talooyin Waxbarasho</option>
            <option value="Wararka AqoonHub">Wararka AqoonHub</option>
          </select>
          <input value={postAuthor} onChange={(e) => setPostAuthor(e.target.value)} placeholder="Qoraaga" className={inputCls} />
          <input value={postExcerpt} onChange={(e) => setPostExcerpt(e.target.value)} placeholder="Soo-koobid gaaban" className={inputCls} />
          <textarea rows={5} value={postContent} onChange={(e) => setPostContent(e.target.value)} placeholder="Qoraalka maqaalka *" className={inputCls} />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold">
            Daabac Maqaalka
          </button>
        </form>

        <div className="lg:col-span-7 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
          <h2 className="font-editorial text-xl font-semibold pb-3 text-[#171D19] dark:text-[#ECF4EF]">
            Maqaallada Blog-ga ({posts.length})
          </h2>
          {posts.map((p) => (
            <div key={p.id} className="py-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">{p.title}</p>
                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">{p.category} · {p.authorName}</p>
              </div>
              <button type="button" onClick={() => onDeletePost(p.id)} aria-label={`Tirtir ${p.title}`} className="p-2 rounded-lg text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-[#321919]">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'bundles') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Bundle CRUD */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (bndTitle.trim().length < 3 || bndCourseIds.length < 1) {
                onNotify('Geli magaca xirmada oo dooro ugu yaraan 1 koorso.', 'error');
                return;
              }
              const now = new Date().toISOString();
              await onSaveBundle(
                {
                  id: `bundle-${Date.now()}`,
                  title: bndTitle.trim(),
                  description: bndDesc.trim() || 'Xirmo koorsooyin qiimo-dhimis leh.',
                  courseIds: bndCourseIds,
                  price: Number(bndPrice) || 49,
                  originalPrice: Number(bndOrig) || 89,
                  active: true,
                  createdAt: now,
                  updatedAt: now,
                },
                true
              );
              setBndTitle('');
              setBndDesc('');
              setBndCourseIds([]);
            }}
            className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-3.5"
          >
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2 text-[#171D19] dark:text-[#ECF4EF]">
              <Layers className="w-5 h-5 text-[#006A47] dark:text-[#6EE0B0]" />
              Xirmo Cusub (Bundle)
            </h2>
            <input value={bndTitle} onChange={(e) => setBndTitle(e.target.value)} placeholder="Magaca xirmada *" className={inputCls} />
            <input value={bndDesc} onChange={(e) => setBndDesc(e.target.value)} placeholder="Sharaxaad gaaban" className={inputCls} />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" value={bndPrice} onChange={(e) => setBndPrice(e.target.value)} placeholder="Qiimaha Xirmada $" className={inputCls} />
              <input type="number" value={bndOrig} onChange={(e) => setBndOrig(e.target.value)} placeholder="Qiimaha Hore $" className={inputCls} />
            </div>
            <div className="max-h-36 overflow-y-auto aqoon-scroll border border-[#DCE6DC] dark:border-[#24382F] rounded-xl p-2.5 space-y-1.5">
              {courses.map((c) => {
                const checked = bndCourseIds.includes(c.id);
                return (
                  <label key={c.id} className="flex items-center gap-2 text-xs text-[#171D19] dark:text-[#ECF4EF] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setBndCourseIds((prev) =>
                          checked ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                        )
                      }
                    />
                    <span className="truncate">{c.title}</span>
                  </label>
                );
              })}
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold">
              Kaydi Xirmada
            </button>
          </form>

          {/* Coupon CRUD */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (cpnCode.trim().length < 2) {
                onNotify('Geli koodh kuuboon sax ah.', 'error');
                return;
              }
              const now = new Date().toISOString();
              await onSaveCoupon(
                {
                  id: `cpn-${Date.now()}`,
                  code: cpnCode.trim().toUpperCase(),
                  type: cpnType,
                  value: Number(cpnVal) || 10,
                  expiryDate: cpnExp,
                  usageLimit: Number(cpnLimit) || 100,
                  usedCount: 0,
                  active: true,
                  createdAt: now,
                  updatedAt: now,
                },
                true
              );
              setCpnCode('');
            }}
            className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-3.5"
          >
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2 text-[#171D19] dark:text-[#ECF4EF]">
              <Tag className="w-5 h-5 text-[#006A47] dark:text-[#6EE0B0]" />
              Kuuboon Cusub (Coupon)
            </h2>
            <input value={cpnCode} onChange={(e) => setCpnCode(e.target.value.toUpperCase())} placeholder="Koodhka (tusaale: SOMALI25)" className={`${inputCls} font-mono uppercase`} />
            <div className="grid grid-cols-2 gap-3">
              <select value={cpnType} onChange={(e) => setCpnType(e.target.value as CouponType)} className={inputCls}>
                <option value="percent">Boqolley (%)</option>
                <option value="fixed">Lacag Go’an ($)</option>
              </select>
              <input type="number" value={cpnVal} onChange={(e) => setCpnVal(e.target.value)} placeholder="Qiimaha" className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={cpnExp} onChange={(e) => setCpnExp(e.target.value)} className={inputCls} />
              <input type="number" value={cpnLimit} onChange={(e) => setCpnLimit(e.target.value)} placeholder="Xadka isticmaalka" className={inputCls} />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold">
              Abuur Kuuboonka
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
            <h3 className="font-semibold pb-3 text-sm text-[#171D19] dark:text-[#ECF4EF]">Xirmooyinka ({bundles.length})</h3>
            {bundles.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                <span className="truncate font-medium">{b.title} (${b.price})</span>
                <button type="button" onClick={() => onDeleteBundle(b.id)} aria-label="Tirtir" className="p-1.5 text-[#B91C1C]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
            <h3 className="font-semibold pb-3 text-sm text-[#171D19] dark:text-[#ECF4EF]">Kuuboonnada ({coupons.length})</h3>
            {coupons.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-mono font-semibold text-[#006A47] dark:text-[#6EE0B0]">{c.code}</span>
                  <span className="text-xs text-[#6B7A70] ms-2">
                    {c.type === 'percent' ? `${c.value}%` : `$${c.value}`} · {c.usedCount}/{c.usageLimit}
                  </span>
                </div>
                <button type="button" onClick={() => onDeleteCoupon(c.id)} aria-label="Tirtir" className="p-1.5 text-[#B91C1C]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'live') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (liveTitle.trim().length < 3 || liveInst.trim().length < 2) {
              onNotify('Geli cinwaanka iyo magaca macallinka.', 'error');
              return;
            }
            const course = courses.find((c) => c.id === liveCourseId);
            const now = new Date().toISOString();
            await onSaveLiveSession(
              {
                id: `live-${Date.now()}`,
                title: liveTitle.trim(),
                description: 'Kulan toos ah oo ardayda lagula wadaagayo su’aalo iyo jawaabo.',
                instructorName: liveInst.trim(),
                courseId: course?.id,
                courseTitle: course?.title,
                dateTimeIso: new Date(liveWhen).toISOString(),
                durationMinutes: 60,
                meetingLinkPlaceholder: liveLink.trim() || 'https://zoom.us/j/placeholder',
                capacity: 100,
                rsvpUserIds: [],
                createdAt: now,
                updatedAt: now,
              },
              true
            );
            setLiveTitle('');
            setLiveInst('');
          }}
          className="lg:col-span-5 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-3.5"
        >
          <h2 className="font-editorial text-xl font-semibold flex items-center gap-2 text-[#171D19] dark:text-[#ECF4EF]">
            <Video className="w-5 h-5 text-[#006A47] dark:text-[#6EE0B0]" />
            Jadwalee Fasal Toos ah
          </h2>
          <input value={liveTitle} onChange={(e) => setLiveTitle(e.target.value)} placeholder="Cinwaanka kulanka *" className={inputCls} />
          <input value={liveInst} onChange={(e) => setLiveInst(e.target.value)} placeholder="Magaca macallinka *" className={inputCls} />
          <select value={liveCourseId} onChange={(e) => setLiveCourseId(e.target.value)} className={inputCls}>
            <option value="">Koorso la xiriirta (ikhtiyaari)</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <input type="datetime-local" value={liveWhen} onChange={(e) => setLiveWhen(e.target.value)} className={inputCls} />
          <input value={liveLink} onChange={(e) => setLiveLink(e.target.value)} placeholder="Zoom / Meet placeholder link" className={`${inputCls} font-mono text-xs`} />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold">
            Kaydi Fasalka Tooska ah
          </button>
        </form>

        <div className="lg:col-span-7 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
          <h2 className="font-editorial text-xl font-semibold pb-3 text-[#171D19] dark:text-[#ECF4EF]">
            Fasalada Jadwalsan ({liveSessions.length})
          </h2>
          {liveSessions.map((s) => (
            <div key={s.id} className="py-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">{s.title}</p>
                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">
                  {formatMogadishuDateTime(s.dateTimeIso)} · {s.rsvpUserIds.length} RSVP
                </p>
              </div>
              <button type="button" onClick={() => onDeleteLiveSession(s.id)} aria-label="Tirtir" className="p-2 text-[#B91C1C]">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Email queue & template previews (placeholder)
  const templates = {
    enrolment: {
      subject: 'Hambalyo! Waad ku biirtay koorso cusub — AqoonHub',
      body: 'Salaan {Arday}, waad ku guulaysatay isdiiwaangelinta koorsada {Koorso}. Bilow casharka ugu horreeya adigoo booqanaya Bogga Ardayga.',
    },
    certificate: {
      subject: 'Shahaadadaadu way diyaar tahay! — AqoonHub',
      body: 'Hambalyo {Arday}! Waad dhammaysay 100% koorsada {Koorso}. Shahaadadaada waxaa lagu xaqiijin karaa koodhka {VerifyCode}.',
    },
    new_course: {
      subject: 'Koorso cusub oo lagu daray AqoonHub',
      body: 'Waxaan ku daray koorso cusub oo luqado badan ah. Booqosho ku samee Bogga Koorsooyinka si aad u daawato hordhaca bilaashka ah.',
    },
    live_class: {
      subject: 'Xasuusin: Fasal Toos ah oo soo socda',
      body: 'Salaan {Arday}, kulankaaga tooska ah wuxuu dhacayaa waqtiga Africa/Mogadishu (EAT). Ka hel linkiga placeholder-ka ah Bogga Fasalada Tooska ah.',
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#006A47] dark:text-[#6EE0B0]">
          <Mail className="w-5 h-5" />
          <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Horudhaca Qaabka Emailka
          </h2>
        </div>
        <p className="text-xs text-[#7A530A] dark:text-[#F6D38A] bg-[#FEF7E6] dark:bg-[#2E2514] border border-[#F3D79B] dark:border-[#5C451A] px-3 py-2 rounded-xl">
          Placeholder — wax email dhab ah lama dirayo. Ku xir adeeg email (Resend / SendGrid / SES) marka la daabaco.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(['enrolment', 'certificate', 'new_course', 'live_class'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTplKind(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tplKind === k
                  ? 'bg-[#006A47] text-white'
                  : 'bg-[#F5FBF4] dark:bg-[#0D1712] text-[#4E5D53] dark:text-[#A3B8AC]'
              }`}
            >
              {k.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="p-4 rounded-2xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] space-y-2">
          <p className="text-xs font-mono text-[#6B7A70]">Subject: {templates[tplKind].subject}</p>
          <p className="text-sm text-[#171D19] dark:text-[#ECF4EF] leading-relaxed">
            {templates[tplKind].body}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-3">
        <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Liiska Email Queue ({emailQueue.length})
        </h2>
        {emailQueue.length === 0 ? (
          <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">Weli wax email ah kuma jiraan safka.</p>
        ) : (
          <div className="divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
            {emailQueue.map((eq) => (
              <div key={eq.id} className="py-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">{eq.subject}</span>
                  <span className="font-mono text-[#7A530A] dark:text-[#F6D38A]">queued</span>
                </div>
                <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">{eq.toName} ({eq.toEmail}) · {eq.template}</p>
                <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">{eq.previewBody}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
