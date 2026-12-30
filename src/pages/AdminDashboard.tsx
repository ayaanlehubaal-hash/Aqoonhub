import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { MiniSparkline } from '../components/MotionPrimitives';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  Upload,
  Video,
  Layers,
  FolderPlus,
  BookOpen,
  Users,
  MessageSquare,
  DollarSign,
  Check,
  X,
  Globe,
  Download,
  FileJson,
  AlertCircle,
  Award,
  Bell,
  ClipboardCheck,
  EyeOff,
  Send,
  Star,
  ShieldCheck,
} from 'lucide-react';
import {
  BlogPost,
  CertificateRecord,
  ContactMessage,
  Course,
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  CourseBundle,
  CourseCategory,
  CourseLevel,
  CourseLevelBlock,
  CourseReview,
  CourseSection,
  CouponCode,
  EmailQueueItem,
  EnrolmentRecord,
  InstructorProfile,
  LanguageDirection,
  LanguageItem,
  LiveSession,
  MessageStatus,
  NotificationItem,
  NotificationType,
  OrderRecord,
  QuizQuestion,
  UserProfile,
  countCourseLessons,
  slugifySomali,
} from '../types';
import { uploadCourseMediaToStorage } from '../firebase';
import {
  TranslateFn,
  UI_TRANSLATIONS,
  getLanguageDisplay,
} from '../data/translations';
import { CourseArtwork } from '../components/CourseArtwork';
import { CertificateModal } from '../components/CertificateModal';
import { AdminAnalyticsPanel } from '../components/AdminAnalyticsPanel';
import { AdminContentManager } from '../components/AdminContentManager';

interface AdminDashboardProps {
  user: UserProfile;
  courses: Course[];
  students: UserProfile[];
  messages: ContactMessage[];
  languages: LanguageItem[];
  certificates?: CertificateRecord[];
  reviews?: CourseReview[];
  notifications?: NotificationItem[];
  enrolments?: EnrolmentRecord[];
  orders?: OrderRecord[];
  instructors?: InstructorProfile[];
  posts?: BlogPost[];
  bundles?: CourseBundle[];
  coupons?: CouponCode[];
  liveSessions?: LiveSession[];
  emailQueue?: EmailQueueItem[];
  t: TranslateFn;
  onSaveCourse: (course: Course, isNew: boolean) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onUpdateMessageStatus: (id: string, status: MessageStatus) => Promise<void>;
  onSaveLanguage: (lang: LanguageItem, isNew: boolean) => Promise<void>;
  onDeleteLanguage: (code: string) => Promise<void>;
  onToggleHideReview?: (reviewId: string) => Promise<void>;
  onDeleteReview?: (reviewId: string) => Promise<void>;
  onSendNotification?: (payload: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    courseId?: string;
  }) => Promise<void>;
  onSaveInstructor?: (inst: InstructorProfile, isNew: boolean) => Promise<void>;
  onDeleteInstructor?: (id: string) => Promise<void>;
  onSavePost?: (post: BlogPost, isNew: boolean) => Promise<void>;
  onDeletePost?: (id: string) => Promise<void>;
  onSaveBundle?: (bundle: CourseBundle, isNew: boolean) => Promise<void>;
  onDeleteBundle?: (id: string) => Promise<void>;
  onSaveCoupon?: (coupon: CouponCode, isNew: boolean) => Promise<void>;
  onDeleteCoupon?: (id: string) => Promise<void>;
  onSaveLiveSession?: (session: LiveSession, isNew: boolean) => Promise<void>;
  onDeleteLiveSession?: (id: string) => Promise<void>;
  onOpenCoursePublic: (courseId: string) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'courses'
  | 'editor'
  | 'languages'
  | 'orders'
  | 'instructors'
  | 'blog'
  | 'bundles'
  | 'live'
  | 'emails'
  | 'certificates'
  | 'reviews'
  | 'notifications'
  | 'students'
  | 'messages';

function parseTranslationPack(rawText: string): {
  ok: boolean;
  data?: Record<string, string>;
  error?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'Faylku ma aha JSON sax ah. Fadlan hubi qaabka faylka.',
    };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'JSON-ku waa inuu noqdaa object leh furayaal iyo qoraal (tusaale: {"navHome": "Home"}).',
    };
  }
  const clean: Record<string, string> = {};
  const entries = Object.entries(parsed as Record<string, unknown>);
  for (const [k, v] of entries) {
    const key = k.trim();
    if (!key) continue;
    if (typeof v === 'string') {
      clean[key] = v.trim();
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      clean[key] = String(v);
    } else {
      return {
        ok: false,
        error: `Qiimaha furaha "${key}" waa inuu noqdaa qoraal (string).`,
      };
    }
  }
  const count = Object.keys(clean).length;
  if (count === 0) {
    return {
      ok: false,
      error: 'Faylka JSON-ka ah wax furayaal turjumaad ah laguma helin.',
    };
  }
  return { ok: true, data: clean };
}

function createEmptyLanguageDraft(): LanguageItem {
  const now = new Date().toISOString();
  return {
    code: '',
    nameSo: '',
    nativeName: '',
    flag: '🌍',
    dir: 'ltr',
    active: true,
    isDefault: false,
    translations: {},
    createdAt: now,
    updatedAt: now,
  };
}

function createEmptyCourse(adminUid: string): Course {
  const now = new Date().toISOString();
  const id = `course-${Date.now()}`;
  return {
    id,
    title: '',
    slug: '',
    shortDescription: '',
    description: '',
    category: 'Teknoloojiyad',
    level: 'Bilow',
    price: 39,
    originalPrice: 59,
    duration: '8 saac',
    rating: 4.9,
    reviewCount: 0,
    studentsCount: 0,
    instructorName: 'Eng. Axmed Cabdiraxmaan',
    instructorRole: 'Macallin Sare · AqoonHub',
    instructorBio:
      'Khubaro Soomaaliyeed oo leh khibrad ballaaran oo ku saabsan tababaridda dhallinyarada.',
    thumbnail: '',
    visualKey: 'web',
    featured: true,
    primaryLanguage: 'so',
    languages: ['so'],
    whatYouWillLearn: ['Aasaaska iyo fahamka qoto dheer ee mowduuca', 'Mashruuc ficil ah oo shaqo lagu heli karo'],
    levels: [
      {
        id: `lvl-${Date.now()}`,
        title: 'Heerka 1: Aasaaska Koorsada',
        description: 'Bilowga casharrada ugu muhiimsan.',
        language: 'so',
        sections: [
          {
            id: `sec-${Date.now() + 1}`,
            title: 'Qaybta 1: Hordhaca',
            language: 'so',
            lessons: [
              {
                id: `les-${Date.now() + 2}`,
                title: '1. Soo Dhaweyn & Hordhac',
                duration: '08:00',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                isFreePreview: true,
                summary: 'Dulmar kooban oo ku saabsan manhajka koorsada.',
                language: 'so',
                subtitles: ['so'],
              },
            ],
          },
        ],
      },
    ],
    createdBy: adminUid,
    createdAt: now,
    updatedAt: now,
  };
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  courses,
  students,
  messages,
  languages,
  certificates = [],
  reviews = [],
  notifications = [],
  enrolments = [],
  orders = [],
  instructors = [],
  posts = [],
  bundles = [],
  coupons = [],
  liveSessions = [],
  emailQueue = [],
  t,
  onSaveCourse,
  onDeleteCourse,
  onUpdateMessageStatus,
  onSaveLanguage,
  onDeleteLanguage,
  onToggleHideReview,
  onDeleteReview,
  onSendNotification,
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
  onOpenCoursePublic,
  onNotify,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(true);
  const [draft, setDraft] = useState<Course>(() => createEmptyCourse(user.uid));
  const [outcomesText, setOutcomesText] = useState(
    'Aasaaska iyo fahamka qoto dheer ee mowduuca\nMashruuc ficil ah oo shaqo lagu heli karo'
  );
  const [editorErrors, setEditorErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);
  const [storageNote, setStorageNote] = useState<string | null>(null);

  // Language management state
  const [langDraft, setLangDraft] = useState<LanguageItem>(() => createEmptyLanguageDraft());
  const [isEditingLang, setIsEditingLang] = useState(false);
  const [langFormErrors, setLangFormErrors] = useState<Record<string, string>>({});
  const [savingLang, setSavingLang] = useState(false);
  const [confirmDeleteLangCode, setConfirmDeleteLangCode] = useState<string | null>(null);
  const [packStatus, setPackStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [draftPackInfo, setDraftPackInfo] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // New modern-feature states (Certificates preview, Review moderation, Announcements)
  const [previewCertificate, setPreviewCertificate] = useState<CertificateRecord | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);
  const [reviewFilterCourseId, setReviewFilterCourseId] = useState<string>('all');
  const [noticeTarget, setNoticeTarget] = useState<string>('all');
  const [noticeType, setNoticeType] = useState<NotificationType>('admin');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeCourseId, setNoticeCourseId] = useState('');
  const [sendingNotice, setSendingNotice] = useState(false);

  const chartData = useMemo(() => {
    return COURSE_CATEGORIES.map((cat) => {
      const catCourses = courses.filter((c) => c.category === cat);
      return {
        category: cat.length > 10 ? cat.slice(0, 10) + '.' : cat,
        fullCategory: cat,
        koorsooyin: catCourses.length,
        arday: catCourses.reduce((sum, c) => sum + c.studentsCount, 0),
      };
    });
  }, [courses]);

  const totalStudentsMetric = courses.reduce((sum, c) => sum + c.studentsCount, 0);
  const totalRevenueEstimate = courses.reduce(
    (sum, c) => sum + c.price * Math.round(c.studentsCount * 0.12),
    0
  );
  const unreadMessagesCount = messages.filter((m) => m.status === 'cusub').length;

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const startNewCourse = () => {
    const fresh = createEmptyCourse(user.uid);
    setDraft(fresh);
    setOutcomesText(fresh.whatYouWillLearn.join('\n'));
    setEditorErrors({});
    setIsCreatingNew(true);
    setTab('editor');
  };

  const startEditCourse = (course: Course) => {
    const cloned = JSON.parse(JSON.stringify(course)) as Course;
    const primary = cloned.primaryLanguage || 'so';
    cloned.primaryLanguage = primary;
    cloned.languages =
      cloned.languages && cloned.languages.length > 0
        ? Array.from(new Set([primary, ...cloned.languages]))
        : [primary];
    setDraft(cloned);
    setOutcomesText(course.whatYouWillLearn.join('\n'));
    setEditorErrors({});
    setIsCreatingNew(false);
    setTab('editor');
  };

  // Language CRUD & JSON pack import handlers
  const resetLangForm = () => {
    setLangDraft(createEmptyLanguageDraft());
    setIsEditingLang(false);
    setLangFormErrors({});
    setDraftPackInfo(null);
  };

  const startEditLanguage = (lang: LanguageItem) => {
    setLangDraft(JSON.parse(JSON.stringify(lang)) as LanguageItem);
    setIsEditingLang(true);
    setLangFormErrors({});
    setDraftPackInfo(null);
  };

  const handleDownloadTemplateJson = () => {
    const templateObj: Record<string, string> = {};
    Object.keys(UI_TRANSLATIONS.so).forEach((k) => {
      templateObj[k] = UI_TRANSLATIONS.so[k];
    });
    const blob = new Blob([JSON.stringify(templateObj, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aqoonhub-language-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Template JSON waa la soo dejiyay.', 'info');
  };

  const handleDraftPackUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseTranslationPack(text);
      if (!result.ok || !result.data) {
        setDraftPackInfo({ type: 'error', message: result.error || 'JSON khaldan.' });
        return;
      }
      const keyCount = Object.keys(result.data).length;
      setLangDraft((prev) => ({
        ...prev,
        translations: { ...(prev.translations || {}), ...result.data },
      }));
      setDraftPackInfo({
        type: 'success',
        message: `${keyCount} fure turjumaad ah si guul leh ayaa looga akhriyay "${file.name}". Riix Kaydi si aad u dhaqan geliso.`,
      });
    } catch {
      setDraftPackInfo({
        type: 'error',
        message: 'Faylka lama akhrin karin. Fadlan hubi inuu yahay .json sax ah.',
      });
    }
  };

  const handleRowPackUpload = async (lang: LanguageItem, file?: File) => {
    if (!file) return;
    setPackStatus(null);
    try {
      const text = await file.text();
      const result = parseTranslationPack(text);
      if (!result.ok || !result.data) {
        const msg = result.error || 'JSON khaldan.';
        setPackStatus({ type: 'error', message: `${lang.nativeName}: ${msg}` });
        onNotify(msg, 'error');
        return;
      }
      const merged: Record<string, string> = {
        ...(lang.translations || {}),
        ...result.data,
      };
      const updated: LanguageItem = {
        ...lang,
        translations: merged,
        updatedAt: new Date().toISOString(),
      };
      await onSaveLanguage(updated, false);
      const count = Object.keys(result.data).length;
      const total = Object.keys(merged).length;
      const msg = `Waxaa lagu soo daray ${count} fure turjumaad ah luqadda ${lang.nativeName} (${total} wadar ahaan).`;
      setPackStatus({ type: 'success', message: msg });
    } catch {
      const msg = 'Soo gelinta faylka JSON-ka ah way fashilantay.';
      setPackStatus({ type: 'error', message: msg });
      onNotify(msg, 'error');
    }
  };

  const handleSaveLanguageForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const code = langDraft.code.trim().toLowerCase();
    if (!/^[a-z]{2,5}(-[a-z0-9]{2,4})?$/.test(code)) {
      errs.code = 'Geli koodh ISO ah oo sax ah (tusaale: fr, om, sw, en-gb).';
    } else if (!isEditingLang && languages.some((l) => l.code === code)) {
      errs.code = `Luqadda koodhkeedu yahay "${code}" mar hore ayay u jirtaa.`;
    }
    if (langDraft.nameSo.trim().length < 2) {
      errs.nameSo = 'Geli magaca luqadda ee Af-Soomaaliga.';
    }
    if (langDraft.nativeName.trim().length < 2) {
      errs.nativeName = 'Geli magaca luqadda ee afkeeda hooyo.';
    }
    setLangFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const now = new Date().toISOString();
    const item: LanguageItem = {
      ...langDraft,
      code,
      nameSo: langDraft.nameSo.trim(),
      nativeName: langDraft.nativeName.trim(),
      flag: langDraft.flag.trim() || '🌍',
      active: code === 'so' ? true : Boolean(langDraft.active),
      isDefault: code === 'so',
      translations: langDraft.translations || {},
      createdAt: isEditingLang ? langDraft.createdAt : now,
      updatedAt: now,
    };

    setSavingLang(true);
    try {
      await onSaveLanguage(item, !isEditingLang);
      resetLangForm();
    } finally {
      setSavingLang(false);
    }
  };

  const handleToggleLanguageActive = async (lang: LanguageItem) => {
    if (lang.isDefault || lang.code === 'so') {
      onNotify('Luqadda aasaasiga ah ee Soomaali lama damin karo.', 'info');
      return;
    }
    await onSaveLanguage(
      { ...lang, active: !lang.active, updatedAt: new Date().toISOString() },
      false
    );
  };

  const toggleCourseLanguage = (code: string) => {
    setDraft((prev) => {
      const primary = prev.primaryLanguage || 'so';
      const current = new Set(prev.languages && prev.languages.length > 0 ? prev.languages : [primary]);
      if (current.has(code)) {
        if (code === primary) return prev;
        current.delete(code);
      } else {
        current.add(code);
      }
      return { ...prev, languages: Array.from(current) };
    });
  };

  const toggleLessonSubtitle = (lvlId: string, secId: string, lesId: string, code: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return {
          ...l,
          sections: l.sections.map((s) => {
            if (s.id !== secId) return s;
            return {
              ...s,
              lessons: s.lessons.map((les) => {
                if (les.id !== lesId) return les;
                const current = new Set(les.subtitles || []);
                if (current.has(code)) current.delete(code);
                else current.add(code);
                return { ...les, subtitles: Array.from(current) };
              }),
            };
          }),
        };
      }),
    }));
  };

  // Thumbnail upload (Firebase Storage with automatic local preview fallback)
  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Fadlan dooro fayl sawir ah (JPG, PNG, WebP).', 'error');
      return;
    }
    setUploadProgress((p) => ({ ...p, thumb: 1 }));
    try {
      const res = await uploadCourseMediaToStorage(file, 'image', draft.id, (pct) =>
        setUploadProgress((p) => ({ ...p, thumb: pct }))
      );
      setDraft((prev) => ({ ...prev, thumbnail: res.url }));
      if (res.note) setStorageNote(res.note);
      onNotify(
        res.source === 'storage'
          ? 'Sawirka koorsada waxaa lagu kaydiyay Firebase Storage.'
          : 'Sawirka koorsada waa la soo geliyay (local preview).',
        res.source === 'storage' ? 'success' : 'info'
      );
    } catch {
      onNotify('Soo gelinta sawirka way fashilantay. Isku day mar kale.', 'error');
    } finally {
      setUploadProgress((p) => {
        const next = { ...p };
        delete next.thumb;
        return next;
      });
    }
  };

  // Lesson video upload (Firebase Storage with automatic local preview fallback)
  const handleLessonVideoUpload = async (
    lvlId: string,
    secId: string,
    lesId: string,
    file?: File
  ) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      onNotify('Fadlan dooro fayl fiidiyow ah (MP4, WebM).', 'error');
      return;
    }
    setUploadProgress((p) => ({ ...p, [lesId]: 1 }));
    try {
      const res = await uploadCourseMediaToStorage(file, 'video', draft.id, (pct) =>
        setUploadProgress((p) => ({ ...p, [lesId]: pct }))
      );
      updateLesson(lvlId, secId, lesId, { videoUrl: res.url });
      setPreviewLessonId(lesId);
      if (res.note) setStorageNote(res.note);
      onNotify(
        res.source === 'storage'
          ? `Fiidiyowga "${file.name}" waxaa lagu kaydiyay Firebase Storage.`
          : `Fiidiyowga "${file.name}" waa la diyaariyay (local preview).`,
        res.source === 'storage' ? 'success' : 'info'
      );
    } catch {
      onNotify('Soo gelinta fiidiyowga way fashilantay.', 'error');
    } finally {
      setUploadProgress((p) => {
        const next = { ...p };
        delete next[lesId];
        return next;
      });
    }
  };

  // Curriculum Builders (Heer -> Qayb -> Cashar)
  const addLevel = () => {
    const nextNum = draft.levels.length + 1;
    const newLevel: CourseLevelBlock = {
      id: `lvl-${Date.now()}`,
      title: `Heerka ${nextNum}: Cusub`,
      description: '',
      sections: [
        {
          id: `sec-${Date.now() + 1}`,
          title: 'Qaybta 1: Hordhaca',
          lessons: [],
        },
      ],
    };
    setDraft((prev) => ({ ...prev, levels: [...prev.levels, newLevel] }));
  };

  const updateLevel = (lvlId: string, patch: Partial<CourseLevelBlock>) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => (l.id === lvlId ? { ...l, ...patch } : l)),
    }));
  };

  const removeLevel = (lvlId: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.filter((l) => l.id !== lvlId),
    }));
  };

  const addSection = (lvlId: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return {
          ...l,
          sections: [
            ...l.sections,
            {
              id: `sec-${Date.now()}`,
              title: `Qaybta ${l.sections.length + 1}: Cusub`,
              lessons: [],
            },
          ],
        };
      }),
    }));
  };

  const updateSection = (lvlId: string, secId: string, patch: Partial<CourseSection>) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return {
          ...l,
          sections: l.sections.map((s) => (s.id === secId ? { ...s, ...patch } : s)),
        };
      }),
    }));
  };

  const removeSection = (lvlId: string, secId: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return { ...l, sections: l.sections.filter((s) => s.id !== secId) };
      }),
    }));
  };

  const addLesson = (lvlId: string, secId: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return {
          ...l,
          sections: l.sections.map((s) => {
            if (s.id !== secId) return s;
            return {
              ...s,
              lessons: [
                ...s.lessons,
                {
                  id: `les-${Date.now()}`,
                  title: `Cashar ${s.lessons.length + 1}: Cinwaan Cusub`,
                  duration: '10:00',
                  videoUrl:
                    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                  isFreePreview: false,
                  summary: '',
                },
              ],
            };
          }),
        };
      }),
    }));
  };

  const updateLesson = (
    lvlId: string,
    secId: string,
    lesId: string,
    patch: Partial<{
      title: string;
      duration: string;
      videoUrl: string;
      isFreePreview: boolean;
      summary: string;
      language: string;
      subtitles: string[];
    }>
  ) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return {
          ...l,
          sections: l.sections.map((s) => {
            if (s.id !== secId) return s;
            return {
              ...s,
              lessons: s.lessons.map((les) =>
                les.id === lesId ? { ...les, ...patch } : les
              ),
            };
          }),
        };
      }),
    }));
  };

  const removeLesson = (lvlId: string, secId: string, lesId: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => {
        if (l.id !== lvlId) return l;
        return {
          ...l,
          sections: l.sections.map((s) => {
            if (s.id !== secId) return s;
            return { ...s, lessons: s.lessons.filter((les) => les.id !== lesId) };
          }),
        };
      }),
    }));
  };

  // Section Quiz Question Builders
  const addQuizQuestion = (lvlId: string, secId: string) => {
    const newQ: QuizQuestion = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    };
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) =>
        l.id !== lvlId
          ? l
          : {
              ...l,
              sections: l.sections.map((s) =>
                s.id !== secId ? s : { ...s, quiz: [...(s.quiz || []), newQ] }
              ),
            }
      ),
    }));
  };

  const updateQuizQuestion = (
    lvlId: string,
    secId: string,
    qId: string,
    patch: Partial<QuizQuestion>
  ) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) =>
        l.id !== lvlId
          ? l
          : {
              ...l,
              sections: l.sections.map((s) =>
                s.id !== secId
                  ? s
                  : {
                      ...s,
                      quiz: (s.quiz || []).map((q) => (q.id === qId ? { ...q, ...patch } : q)),
                    }
              ),
            }
      ),
    }));
  };

  const removeQuizQuestion = (lvlId: string, secId: string, qId: string) => {
    setDraft((prev) => ({
      ...prev,
      levels: prev.levels.map((l) =>
        l.id !== lvlId
          ? l
          : {
              ...l,
              sections: l.sections.map((s) =>
                s.id !== secId
                  ? s
                  : { ...s, quiz: (s.quiz || []).filter((q) => q.id !== qId) }
              ),
            }
      ),
    }));
  };

  const handleSendNoticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSendNotification) return;
    if (noticeTitle.trim().length < 3 || noticeMessage.trim().length < 5) {
      onNotify('Fadlan geli cinwaan iyo farriin ogeysiis oo dhammaystiran.', 'error');
      return;
    }
    setSendingNotice(true);
    try {
      await onSendNotification({
        userId: noticeTarget,
        type: noticeType,
        title: noticeTitle.trim(),
        message: noticeMessage.trim(),
        courseId: noticeCourseId || undefined,
      });
      setNoticeTitle('');
      setNoticeMessage('');
      setNoticeCourseId('');
    } finally {
      setSendingNotice(false);
    }
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (draft.title.trim().length < 3) {
      errs.title = 'Fadlan geli magaca koorsada (ugu yaraan 3 xaraf).';
    }
    if (draft.description.trim().length < 20) {
      errs.description = 'Faahfaahinta koorsada waa inay noqotaa ugu yaraan 20 xaraf.';
    }
    if (draft.price < 0 || Number.isNaN(draft.price)) {
      errs.price = 'Qiimuhu ma noqon karo mid taban.';
    }
    if (draft.instructorName.trim().length < 2) {
      errs.instructorName = 'Fadlan geli magaca macallinka.';
    }
    setEditorErrors(errs);
    if (Object.keys(errs).length > 0) {
      onNotify('Fadlan sax qaladaadka foomka ka hor kaydinta.', 'error');
      return;
    }

    const parsedOutcomes = outcomesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const shortDesc =
      draft.shortDescription.trim().length >= 10
        ? draft.shortDescription.trim()
        : draft.description.trim().slice(0, 140);

    const primaryLang = draft.primaryLanguage || 'so';
    const mergedLangs = Array.from(
      new Set([primaryLang, ...(draft.languages || [])].filter(Boolean))
    );

    const finalCourse: Course = {
      ...draft,
      title: draft.title.trim(),
      slug: slugifySomali(draft.title) || draft.id,
      shortDescription: shortDesc,
      description: draft.description.trim(),
      price: Number(draft.price),
      originalPrice: draft.originalPrice ? Number(draft.originalPrice) : Number(draft.price),
      instructorName: draft.instructorName.trim(),
      primaryLanguage: primaryLang,
      languages: mergedLangs,
      whatYouWillLearn: parsedOutcomes.length > 0 ? parsedOutcomes : ['Xirfad ficil ah oo casri ah'],
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      await onSaveCourse(finalCourse, isCreatingNew);
      setTab('courses');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#006A47] dark:text-[#6EE7B7]">Bogga Maamulaha</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Maamulka AqoonHub
          </h1>
          <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
            Maamul koorsooyinka, fiidiyowyada, imtixaannada, luqadaha, shahaadooyinka, faallooyinka iyo ogeysiisyada.
          </p>
        </div>

        <button
          type="button"
          onClick={startNewCourse}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ku Dar Koorso Cusub
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#DCE6DC] dark:border-[#24382F] pb-px aqoon-scroll">
        {[
          { id: 'overview' as AdminTab, label: 'Guudmar' },
          { id: 'analytics' as AdminTab, label: 'Falanqaynta' },
          { id: 'courses' as AdminTab, label: `Koorsooyinka (${courses.length})` },
          {
            id: 'editor' as AdminTab,
            label: isCreatingNew ? 'Koorso Cusub' : 'Wax Ka Beddel',
          },
          { id: 'orders' as AdminTab, label: `Dalabaadka (${orders.length})` },
          { id: 'instructors' as AdminTab, label: `Macallimiinta (${instructors.length})` },
          { id: 'blog' as AdminTab, label: `Blog (${posts.length})` },
          {
            id: 'bundles' as AdminTab,
            label: `Xirmooyinka & Kuuboon (${bundles.length + coupons.length})`,
          },
          { id: 'live' as AdminTab, label: `Fasalada Tooska ah (${liveSessions.length})` },
          {
            id: 'languages' as AdminTab,
            label: `${t('adminLanguagesTab')} (${languages.length})`,
          },
          { id: 'emails' as AdminTab, label: `Emails (${emailQueue.length})` },
          {
            id: 'certificates' as AdminTab,
            label: `Shahaadooyinka (${certificates.length})`,
          },
          {
            id: 'reviews' as AdminTab,
            label: `Faallooyinka (${reviews.length})`,
          },
          {
            id: 'notifications' as AdminTab,
            label: `Ogeysiisyada (${notifications.length})`,
          },
          { id: 'students' as AdminTab, label: `Ardayda (${students.length})` },
          {
            id: 'messages' as AdminTab,
            label: `Fariimaha (${unreadMessagesCount} cusub)`,
          },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-3 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-[#006A47] dark:border-[#34D399] text-[#006A47] dark:text-[#6EE7B7] font-semibold'
                  : 'border-transparent text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              { label: 'Wadarta Koorsooyinka', value: courses.length, icon: BookOpen, spark: [8, 9, 10, 11, 11, Math.max(1, courses.length)] },
              {
                label: 'Wadarta Ardayda',
                value: totalStudentsMetric.toLocaleString(),
                icon: Users,
                spark: [65, 78, 82, 95, 112, 128],
              },
              {
                label: 'Dakhliga Qiyaasta ah',
                value: `$${totalRevenueEstimate.toLocaleString()}`,
                icon: DollarSign,
                spark: [40, 52, 48, 68, 79, 94],
              },
              { label: 'Fariimo Cusub', value: unreadMessagesCount, icon: MessageSquare, spark: [2, 5, 3, 6, 4, Math.max(1, unreadMessagesCount)] },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-22px_rgba(0,106,71,0.28)] transition-all duration-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <MiniSparkline data={kpi.spark} className="w-16 h-7 shrink-0" />
                  </div>
                  <div>
                    <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">{kpi.label}</p>
                    <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF] tabular-nums mt-1">
                      {kpi.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-6 space-y-4">
              <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Ardayda Qayb Kasta
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7F0E7" strokeOpacity={0.35} vertical={false} />
                    <XAxis dataKey="category" tick={{ fill: '#6D8175', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#6D8175', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#112019',
                        borderColor: '#22362C',
                        borderRadius: '14px',
                        color: '#ECF4EF',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="arday" name="Arday" fill="#0B8F62" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                  Fariimaha Ugu Dambeeyay
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('messages')}
                  className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
                >
                  Arag dhammaan
                </button>
              </div>
              <div className="divide-y divide-[#EBF2EB] dark:divide-[#22362C]">
                {messages.slice(0, 4).map((msg) => (
                  <div
                    key={msg.id}
                    className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F5FBF4] dark:hover:bg-[#182B22] transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate">
                        {msg.name}
                      </p>
                      <span className="text-xs text-[#006A47] dark:text-[#6EE0B0] font-medium shrink-0">
                        {msg.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] truncate">
                      {msg.subject}
                    </p>
                  </div>
                ))}
                {messages.length === 0 && (
                  <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] py-6">
                    Weli farriin ma soo dhicin.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. COURSES TABLE */}
      {tab === 'courses' && (
        <div className="bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#EBF2EB] dark:border-[#22362C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Raadi koorso ama qayb..."
              className="px-4 py-2 rounded-xl bg-[#F5FBF4] dark:bg-[#0A130F] border border-[#DCE6DC] dark:border-[#22362C] text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none focus:border-[#006A47] dark:focus:border-[#6EE0B0] sm:max-w-xs w-full"
            />
            <span className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums">
              {filteredCourses.length} koorso
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-[#F5FBF4] dark:bg-[#0C1812] text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC] border-b border-[#DCE6DC] dark:border-[#22362C]">
                <tr>
                  <th className="px-5 py-3.5 text-start">Koorsada</th>
                  <th className="px-4 py-3.5 text-start">Qaybta</th>
                  <th className="px-4 py-3.5 text-start">Heerka</th>
                  <th className="px-4 py-3.5 text-start">Casharro</th>
                  <th className="px-4 py-3.5 text-start">Qiimaha</th>
                  <th className="px-5 py-3.5 text-end">Ficillada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF2EB] dark:divide-[#22362C]">
                {filteredCourses.map((c) => {
                  const courseLangNames = Array.from(
                    new Set([c.primaryLanguage || 'so', ...(c.languages || [])])
                  )
                    .map((code) => getLanguageDisplay(code, languages))
                    .join(' · ');
                  return (
                  <tr key={c.id} className="hover:bg-[#FAFDF9] dark:hover:bg-[#172A21] transition-colors">
                    <td className="px-5 py-4 min-w-[240px]">
                      <div className="flex items-center gap-3">
                        <CourseArtwork
                          src={c.thumbnail}
                          alt={c.title}
                          category={c.category}
                          visualKey={c.visualKey}
                          className="w-12 h-9 rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#171D19] dark:text-[#ECF4EF] truncate max-w-[280px]">
                            {c.title}
                          </p>
                          <p className="text-xs text-[#6B7A70] dark:text-[#8BA396] truncate">
                            {c.instructorName} · {courseLangNames}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[#4E5D53] dark:text-[#A3B8AC] whitespace-nowrap">{c.category}</td>
                    <td className="px-4 py-4 text-[#4E5D53] dark:text-[#A3B8AC] whitespace-nowrap">{c.level}</td>
                    <td className="px-4 py-4 font-mono tabular-nums text-[#171D19] dark:text-[#ECF4EF] whitespace-nowrap">
                      {c.levels.length}H · {countCourseLessons(c)}C
                    </td>
                    <td className="px-4 py-4 font-mono tabular-nums font-semibold text-[#006A47] dark:text-[#6EE0B0] whitespace-nowrap">
                      {c.price === 0 ? 'Bilaash' : `$${c.price}`}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenCoursePublic(c.id)}
                          aria-label="Fiiri bogga koorsada"
                          className="p-2 rounded-lg text-[#4E5D53] hover:text-[#006A47] hover:bg-[#E7F2E8] transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditCourse(c)}
                          aria-label="Wax ka beddel koorsada"
                          className="p-2 rounded-lg text-[#4E5D53] hover:text-[#006A47] hover:bg-[#E7F2E8] transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === c.id ? (
                          <div className="inline-flex items-center gap-1.5 pl-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                void onDeleteCourse(c.id);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]"
                            >
                              Tirtir
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg border border-[#DCE6DC] text-xs font-medium text-[#4E5D53] hover:bg-[#F5FBF4]"
                            >
                              Maya
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(c.id)}
                            aria-label="Tirtir koorsada"
                            className="p-2 rounded-lg text-[#4E5D53] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ADD / EDIT COURSE & CURRICULUM BUILDER */}
      {tab === 'editor' && (
        <form onSubmit={handleSaveEditor} className="space-y-8">
          {/* Basic Course Details */}
          <div className="bg-white border border-[#DCE6DC] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EBF2EB]">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#171D19]">
                  {isCreatingNew ? 'Abuur Koorso Cusub' : `Wax Ka Beddel: ${draft.title}`}
                </h2>
                <p className="text-xs text-[#4E5D53] mt-0.5">
                  Isbeddel kasta si toos ah ayuu uga muuqan doonaa bogga Koorsooyinka iyo Faahfaahinta.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('courses')}
                className="p-2 rounded-lg text-[#4E5D53] hover:bg-[#F5FBF4]"
                aria-label="Jooji"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#171D19]">Magaca Koorsada *</label>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="Tusaale: Barashada WordPress iyo Suuqgeynta Ganacsiga"
                    className={`w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border text-sm text-[#171D19] focus:outline-none ${
                      editorErrors.title
                        ? 'border-[#B91C1C]'
                        : 'border-[#DCE6DC] focus:border-[#006A47]'
                    }`}
                  />
                  {editorErrors.title && (
                    <p className="text-xs text-[#B91C1C]">{editorErrors.title}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Qaybta</label>
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({ ...draft, category: e.target.value as CourseCategory })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                    >
                      {COURSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Heerka Guud</label>
                    <select
                      value={draft.level}
                      onChange={(e) =>
                        setDraft({ ...draft, level: e.target.value as CourseLevel })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                    >
                      {COURSE_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Qiimaha (USD)</label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={draft.price}
                      onChange={(e) =>
                        setDraft({ ...draft, price: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm font-mono tabular-nums text-[#171D19]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Magaca Macallinka *</label>
                    <input
                      type="text"
                      value={draft.instructorName}
                      onChange={(e) =>
                        setDraft({ ...draft, instructorName: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Muddada Koorsada</label>
                    <input
                      type="text"
                      value={draft.duration}
                      onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                      placeholder="Tusaale: 12 saac"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Xilka Macallinka</label>
                    <input
                      type="text"
                      value={draft.instructorRole}
                      onChange={(e) =>
                        setDraft({ ...draft, instructorRole: e.target.value })
                      }
                      placeholder="Tusaale: Senior Developer · Muqdisho"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#171D19]">Naqshadda Kaydka (haddii sawir maqan yahay)</label>
                    <select
                      value={draft.visualKey || 'web'}
                      onChange={(e) =>
                        setDraft({ ...draft, visualKey: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                    >
                      <option value="web">Teknoloojiyad / Web</option>
                      <option value="business">Ganacsi & Maamul</option>
                      <option value="design">Naqshadeyn UI/UX</option>
                      <option value="data">Xog & Falanqayn</option>
                      <option value="marketing">Suuqgeyn</option>
                      <option value="language">Luqado</option>
                      <option value="ai">Sirdoon Macmal (AI)</option>
                      <option value="mobile">Mobile Apps</option>
                      <option value="security">Amniga Internetka</option>
                      <option value="finance">Xisaabaad</option>
                      <option value="branding">Branding</option>
                      <option value="arabic">Carabi Ganacsi</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#171D19]">Taariikh Kooban ee Macallinka</label>
                  <textarea
                    rows={2}
                    value={draft.instructorBio}
                    onChange={(e) =>
                      setDraft({ ...draft, instructorBio: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#171D19]">
                    Faahfaahin Gaaban
                  </label>
                  <input
                    type="text"
                    value={draft.shortDescription}
                    onChange={(e) =>
                      setDraft({ ...draft, shortDescription: e.target.value })
                    }
                    placeholder="Hal sadar oo kooban oo ku saabsan koorsada..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#171D19]">
                    Faahfaahin Dhammaystiran *
                  </label>
                  <textarea
                    rows={4}
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    placeholder="Sharax ujeeddada koorsada, cidda loogu talagalay, iyo mashaariicda lagu samaynayo..."
                    className={`w-full px-4 py-3 rounded-xl bg-[#F5FBF4] border text-sm text-[#171D19] focus:outline-none ${
                      editorErrors.description
                        ? 'border-[#B91C1C]'
                        : 'border-[#DCE6DC] focus:border-[#006A47]'
                    }`}
                  />
                  {editorErrors.description && (
                    <p className="text-xs text-[#B91C1C]">{editorErrors.description}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#171D19]">
                    Waxyaabaha La Baranayo (hal qodob sadar kasta)
                  </label>
                  <textarea
                    rows={3}
                    value={outcomesText}
                    onChange={(e) => setOutcomesText(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                  />
                </div>

                {/* Course Languages Selection */}
                <div className="rounded-2xl bg-[#F5FBF4] border border-[#DCE6DC] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#006A47]" />
                      <h3 className="text-sm font-semibold text-[#171D19]">
                        Luqadaha Koorsada
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('languages')}
                      className="text-xs font-semibold text-[#006A47] hover:underline"
                    >
                      Maamul luqadaha
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                    <div className="sm:col-span-5 space-y-1.5">
                      <label className="text-xs font-medium text-[#4E5D53]">
                        Luqadda Ugu Horreysa (Primary)
                      </label>
                      <select
                        value={draft.primaryLanguage || 'so'}
                        onChange={(e) => {
                          const nextPrimary = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            primaryLanguage: nextPrimary,
                            languages: Array.from(
                              new Set([nextPrimary, ...(prev.languages || [])])
                            ),
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCE6DC] text-sm text-[#171D19]"
                      >
                        {languages.map((lang) => (
                          <option key={lang.code} value={lang.code}>
                            {lang.flag} {lang.nativeName} ({lang.code.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-7 space-y-1.5">
                      <p className="text-xs font-medium text-[#4E5D53]">
                        Luqadaha Koorsadan Lagu Heli Karo
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {languages.map((lang) => {
                          const primary = draft.primaryLanguage || 'so';
                          const checked =
                            lang.code === primary ||
                            (draft.languages || []).includes(lang.code);
                          return (
                            <label
                              key={lang.code}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#E7F2E8] border-[#006A47]/40 text-[#006A47] font-semibold'
                                  : 'bg-white border-[#DCE6DC] text-[#4E5D53] hover:text-[#171D19]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={lang.code === primary}
                                onChange={() => toggleCourseLanguage(lang.code)}
                                className="accent-[#006A47]"
                              />
                              <span>{lang.flag}</span>
                              <span>{lang.nativeName}</span>
                              {!lang.active && (
                                <span className="text-[10px] text-[#6B7A70]">(aan firfircoonayn)</span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Thumbnail Upload & Live Preview */}
              <div className="lg:col-span-4 space-y-4">
                <p className="text-sm font-medium text-[#171D19]">Sawirka Koorsada (Thumbnail)</p>
                <CourseArtwork
                  src={draft.thumbnail}
                  alt={draft.title || 'Sawirka koorsada'}
                  category={draft.category}
                  visualKey={draft.visualKey}
                  className="aspect-[4/3] w-full rounded-2xl border border-[#DCE6DC]"
                />
                <div className="space-y-2">
                  <input
                    type="url"
                    value={draft.thumbnail.startsWith('data:') ? '' : draft.thumbnail}
                    onChange={(e) => setDraft({ ...draft, thumbnail: e.target.value })}
                    placeholder="Ku dheji URL sawir ah..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-xs text-[#171D19]"
                  />
                  <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#006A47]/30 bg-[#E7F2E8]/60 hover:bg-[#E7F2E8] text-xs font-semibold text-[#006A47] cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    {typeof uploadProgress.thumb === 'number'
                      ? `Soo gelinaya... ${uploadProgress.thumb}%`
                      : 'Soo Geli Sawir (Storage / Local)'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      className="sr-only"
                    />
                  </label>
                  {storageNote && (
                    <p className="text-[11px] leading-relaxed text-[#4E5D53] bg-[#F5FBF4] border border-[#DCE6DC] rounded-xl p-2.5">
                      {storageNote}
                    </p>
                  )}
                </div>

                <label className="flex items-center gap-2.5 pt-2 text-sm text-[#171D19] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#006A47]"
                  />
                  Ku muuji Bogga Hore (Featured)
                </label>
              </div>
            </div>
          </div>

          {/* Curriculum Builder: Heer (Level) -> Qayb (Section) -> Video Lessons */}
          <div className="bg-white border border-[#DCE6DC] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EBF2EB]">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#171D19]">
                  Manhajka & Fiidiyowyada (Heer → Qayb → Cashar)
                </h2>
                <p className="text-xs text-[#4E5D53] mt-0.5">
                  Abuur heerarka koorsada, ku dar qaybo, ka dibna soo geli fiidiyowyada casharrada.
                </p>
              </div>
              <button
                type="button"
                onClick={addLevel}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E7F2E8] hover:bg-[#D5E9D7] text-[#006A47] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Layers className="w-4 h-4" />
                Ku Dar Heer (Level)
              </button>
            </div>

            <div className="space-y-6">
              {draft.levels.map((lvl) => (
                <div
                  key={lvl.id}
                  className="bg-[#F5FBF4] border border-[#DCE6DC] rounded-2xl p-5 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <input
                      type="text"
                      value={lvl.title}
                      onChange={(e) => updateLevel(lvl.id, { title: e.target.value })}
                      placeholder="Magaca Heerka (tusaale: Heerka 1: Aasaaska)"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#DCE6DC] text-sm font-semibold text-[#171D19]"
                    />
                    <select
                      value={lvl.language || ''}
                      onChange={(e) =>
                        updateLevel(lvl.id, { language: e.target.value || undefined })
                      }
                      aria-label="Luqadda heerka"
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCE6DC] text-xs text-[#171D19] shrink-0"
                    >
                      <option value="">Luqadda: La mid koorsada</option>
                      {languages.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.flag} {lang.nativeName}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => addSection(lvl.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#006A47]/30 text-xs font-semibold text-[#006A47] hover:bg-[#E7F2E8]"
                      >
                        <FolderPlus className="w-3.5 h-3.5" />
                        Qayb Cusub
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLevel(lvl.id)}
                        aria-label="Tirtir heerka"
                        className="p-2 rounded-xl text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Sections */}
                  <div className="space-y-4 ps-0 sm:ps-4">
                    {lvl.sections.map((sec) => (
                      <div
                        key={sec.id}
                        className="bg-white border border-[#DCE6DC] rounded-xl p-4 space-y-4"
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) =>
                              updateSection(lvl.id, sec.id, { title: e.target.value })
                            }
                            placeholder="Magaca Qaybta (tusaale: Qaybta 1: Hordhaca)"
                            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#F5FBF4] border border-[#DCE6DC] text-xs font-semibold text-[#006A47]"
                          />
                          <select
                            value={sec.language || ''}
                            onChange={(e) =>
                              updateSection(lvl.id, sec.id, {
                                language: e.target.value || undefined,
                              })
                            }
                            aria-label="Luqadda qaybta"
                            className="px-2.5 py-1.5 rounded-lg bg-[#F5FBF4] border border-[#DCE6DC] text-xs text-[#171D19] shrink-0"
                          >
                            <option value="">Luqadda: La mid</option>
                            {languages.map((lang) => (
                              <option key={lang.code} value={lang.code}>
                                {lang.flag} {lang.nativeName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => addLesson(lvl.id, sec.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#006A47] text-white text-xs font-semibold hover:bg-[#0B8F62] whitespace-nowrap"
                          >
                            <Video className="w-3.5 h-3.5" />
                            + Cashar Fiidiyow
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(lvl.id, sec.id)}
                            aria-label="Tirtir qaybta"
                            className="p-1.5 rounded-lg text-[#6B7A70] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Lessons inside Section */}
                        <div className="space-y-3">
                          {sec.lessons.map((les) => (
                            <div
                              key={les.id}
                              className="p-3.5 rounded-xl bg-[#FAFDF9] border border-[#E5EEE5] space-y-3"
                            >
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                                <input
                                  type="text"
                                  value={les.title}
                                  onChange={(e) =>
                                    updateLesson(lvl.id, sec.id, les.id, {
                                      title: e.target.value,
                                    })
                                  }
                                  placeholder="Cinwaanka casharka"
                                  className="md:col-span-6 px-3 py-2 rounded-lg bg-white border border-[#DCE6DC] text-xs text-[#171D19]"
                                />
                                <input
                                  type="text"
                                  value={les.duration}
                                  onChange={(e) =>
                                    updateLesson(lvl.id, sec.id, les.id, {
                                      duration: e.target.value,
                                    })
                                  }
                                  placeholder="12:30"
                                  className="md:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#DCE6DC] text-xs font-mono tabular-nums text-[#171D19]"
                                />
                                <label className="md:col-span-3 flex items-center gap-2 text-xs text-[#171D19] px-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={les.isFreePreview}
                                    onChange={(e) =>
                                      updateLesson(lvl.id, sec.id, les.id, {
                                        isFreePreview: e.target.checked,
                                      })
                                    }
                                    className="accent-[#006A47]"
                                  />
                                  Hordhac Bilaash
                                </label>
                                <button
                                  type="button"
                                  onClick={() => removeLesson(lvl.id, sec.id, les.id)}
                                  aria-label="Tirtir casharka"
                                  className="md:col-span-1 p-2 rounded-lg text-[#6B7A70] hover:text-[#B91C1C] justify-self-end"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-2.5">
                                <input
                                  type="url"
                                  value={les.videoUrl.startsWith('blob:') ? '' : les.videoUrl}
                                  onChange={(e) =>
                                    updateLesson(lvl.id, sec.id, les.id, {
                                      videoUrl: e.target.value,
                                    })
                                  }
                                  placeholder="URL Fiidiyowga (MP4, YouTube, Vimeo)..."
                                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#DCE6DC] text-xs text-[#171D19]"
                                />
                                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#006A47]/30 bg-white hover:bg-[#E7F2E8] text-xs font-semibold text-[#006A47] cursor-pointer whitespace-nowrap shrink-0">
                                  <Upload className="w-3.5 h-3.5" />
                                  {typeof uploadProgress[les.id] === 'number'
                                    ? `${uploadProgress[les.id]}%`
                                    : 'Soo Geli Fiidiyow'}
                                  <input
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) =>
                                      handleLessonVideoUpload(
                                        lvl.id,
                                        sec.id,
                                        les.id,
                                        e.target.files?.[0]
                                      )
                                    }
                                    className="sr-only"
                                  />
                                </label>
                                {les.videoUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewLessonId(previewLessonId === les.id ? null : les.id)
                                    }
                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE6DC] bg-white hover:bg-[#F5FBF4] text-xs font-medium text-[#171D19] whitespace-nowrap shrink-0"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    {previewLessonId === les.id ? 'Qari' : 'Fiiri'}
                                  </button>
                                )}
                              </div>

                              {/* Lesson audio language & optional subtitles */}
                              <div className="flex flex-wrap items-center gap-3 pt-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[11px] font-medium text-[#4E5D53]">
                                    Luqadda fiidiyowga:
                                  </span>
                                  <select
                                    value={les.language || ''}
                                    onChange={(e) =>
                                      updateLesson(lvl.id, sec.id, les.id, {
                                        language: e.target.value || undefined,
                                      })
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE6DC] text-xs text-[#171D19]"
                                  >
                                    <option value="">La mid koorsada</option>
                                    {languages.map((lang) => (
                                      <option key={lang.code} value={lang.code}>
                                        {lang.flag} {lang.nativeName}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[11px] font-medium text-[#4E5D53]">
                                    Qoraal hoose (CC):
                                  </span>
                                  {languages.map((lang) => {
                                    const active = (les.subtitles || []).includes(lang.code);
                                    return (
                                      <button
                                        key={lang.code}
                                        type="button"
                                        onClick={() =>
                                          toggleLessonSubtitle(lvl.id, sec.id, les.id, lang.code)
                                        }
                                        className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                                          active
                                            ? 'bg-[#006A47] border-[#006A47] text-white'
                                            : 'bg-white border-[#DCE6DC] text-[#4E5D53] hover:text-[#171D19]'
                                        }`}
                                      >
                                        {lang.code.toUpperCase()}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {previewLessonId === les.id && les.videoUrl && (
                                <div className="rounded-xl overflow-hidden bg-black aspect-video max-w-md border border-[#DCE6DC]">
                                  {/youtube\.com|youtu\.be|vimeo\.com/.test(les.videoUrl) ? (
                                    <p className="text-xs text-[#D7EDE2] p-4">
                                      Xiriirka fiidiyowga ({les.videoUrl}) si guul leh ayaa loo qabtay — wuxuu si toos ah uga shaqaynayaa bogga koorsada.
                                    </p>
                                  ) : (
                                    <video
                                      src={les.videoUrl}
                                      controls
                                      playsInline
                                      className="w-full h-full object-contain"
                                    />
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                          {sec.lessons.length === 0 && (
                            <p className="text-xs text-[#6B7A70] px-1">
                              Weli cashar fiidiyow ah laguma darin qaybtan.
                            </p>
                          )}
                        </div>

                        {/* Section Quiz Editor */}
                        <div className="pt-3 border-t border-[#EBF2EB] space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A47]">
                              <ClipboardCheck className="w-3.5 h-3.5" />
                              Imtixaanka Qaybta ({(sec.quiz || []).length} su’aalood)
                            </span>
                            <button
                              type="button"
                              onClick={() => addQuizQuestion(lvl.id, sec.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#006A47]/30 bg-[#E7F2E8]/60 hover:bg-[#E7F2E8] text-xs font-semibold text-[#006A47]"
                            >
                              <Plus className="w-3 h-3" />
                              Ku dar su’aal
                            </button>
                          </div>

                          {(sec.quiz || []).map((q, qIdx) => (
                            <div
                              key={q.id}
                              className="p-3.5 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] space-y-2.5"
                            >
                              <div className="flex items-start gap-2">
                                <span className="text-xs font-mono font-semibold text-[#006A47] pt-2">
                                  {qIdx + 1}.
                                </span>
                                <input
                                  type="text"
                                  value={q.question}
                                  onChange={(e) =>
                                    updateQuizQuestion(lvl.id, sec.id, q.id, {
                                      question: e.target.value,
                                    })
                                  }
                                  placeholder="Qor su’aasha imtixaanka..."
                                  className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#DCE6DC] text-xs text-[#171D19]"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeQuizQuestion(lvl.id, sec.id, q.id)}
                                  aria-label="Tirtir su’aasha"
                                  className="p-1.5 rounded-lg text-[#6B7A70] hover:text-[#B91C1C]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ps-5">
                                {q.options.map((opt, optIdx) => (
                                  <label
                                    key={optIdx}
                                    className="flex items-center gap-2 text-xs text-[#171D19]"
                                  >
                                    <input
                                      type="radio"
                                      name={`correct-${q.id}`}
                                      checked={q.correctIndex === optIdx}
                                      onChange={() =>
                                        updateQuizQuestion(lvl.id, sec.id, q.id, {
                                          correctIndex: optIdx,
                                        })
                                      }
                                      className="accent-[#006A47]"
                                    />
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) => {
                                        const nextOpts = [...q.options];
                                        nextOpts[optIdx] = e.target.value;
                                        updateQuizQuestion(lvl.id, sec.id, q.id, {
                                          options: nextOpts,
                                        });
                                      }}
                                      placeholder={`Doorasho ${optIdx + 1}`}
                                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE6DC] text-xs text-[#171D19]"
                                    />
                                  </label>
                                ))}
                              </div>

                              <div className="ps-5">
                                <input
                                  type="text"
                                  value={q.explanation || ''}
                                  onChange={(e) =>
                                    updateQuizQuestion(lvl.id, sec.id, q.id, {
                                      explanation: e.target.value,
                                    })
                                  }
                                  placeholder="Sharaxaad kooban oo jawaabta saxda ah (ikhtiyaari)"
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE6DC] text-xs text-[#171D19]"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#EBF2EB]">
              <button
                type="button"
                onClick={() => setTab('courses')}
                className="px-5 py-2.5 rounded-xl border border-[#DCE6DC] text-sm font-medium text-[#171D19] hover:bg-[#F5FBF4]"
              >
                Jooji
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <Check className="w-4 h-4" />
                {saving
                  ? 'Waa la kaydinayaa...'
                  : isCreatingNew
                    ? 'Daabac Koorsada Cusub'
                    : 'Kaydi Isbeddelka'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* 3B. LANGUAGES MANAGEMENT (Luqadaha) */}
      {tab === 'languages' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-editorial text-2xl font-semibold text-[#171D19]">
                Maamulka Luqadaha & Turjumaadaha
              </h2>
              <p className="text-sm text-[#4E5D53]">
                Ku dar luqado cusub, shid ama dami luqadaha ardayda, ama soo geli fayl JSON ah oo turjumaad ah.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplateJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCE6DC] bg-white hover:bg-[#F5FBF4] text-sm font-medium text-[#171D19] whitespace-nowrap self-start sm:self-auto"
            >
              <Download className="w-4 h-4 text-[#006A47]" />
              Soo Dejiso Template JSON
            </button>
          </div>

          {packStatus && (
            <div
              role="status"
              className={`rounded-2xl border px-4 py-3 text-sm flex items-start justify-between gap-3 ${
                packStatus.type === 'success'
                  ? 'bg-[#E7F2E8] border-[#006A47]/30 text-[#006A47]'
                  : 'bg-[#FEF2F2] border-[#B91C1C]/30 text-[#B91C1C]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {packStatus.type === 'success' ? (
                  <Check className="w-4 h-4 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                )}
                <span>{packStatus.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setPackStatus(null)}
                aria-label="Xir ogeysiiska"
                className="p-0.5 hover:opacity-70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Add / Edit Language Form */}
          <form
            onSubmit={handleSaveLanguageForm}
            className="bg-white border border-[#DCE6DC] rounded-3xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EBF2EB]">
              <h3 className="font-editorial text-xl font-semibold text-[#171D19]">
                {isEditingLang
                  ? `Wax Ka Beddel: ${langDraft.nativeName}`
                  : 'Ku Dar Luqad Cusub'}
              </h3>
              {isEditingLang && (
                <button
                  type="button"
                  onClick={resetLangForm}
                  className="text-xs font-semibold text-[#4E5D53] hover:text-[#171D19]"
                >
                  Jooji wax-ka-beddelka
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19]">Koodhka ISO *</label>
                <input
                  type="text"
                  value={langDraft.code}
                  disabled={isEditingLang}
                  onChange={(e) =>
                    setLangDraft({ ...langDraft, code: e.target.value.toLowerCase() })
                  }
                  placeholder="fr, om, sw..."
                  className={`w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] border text-sm font-mono text-[#171D19] disabled:opacity-60 focus:outline-none ${
                    langFormErrors.code
                      ? 'border-[#B91C1C]'
                      : 'border-[#DCE6DC] focus:border-[#006A47]'
                  }`}
                />
                {langFormErrors.code && (
                  <p className="text-xs text-[#B91C1C]">{langFormErrors.code}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19]">
                  Magaca Af-Soomaali *
                </label>
                <input
                  type="text"
                  value={langDraft.nameSo}
                  onChange={(e) => setLangDraft({ ...langDraft, nameSo: e.target.value })}
                  placeholder="Faransiis"
                  className={`w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] border text-sm text-[#171D19] focus:outline-none ${
                    langFormErrors.nameSo
                      ? 'border-[#B91C1C]'
                      : 'border-[#DCE6DC] focus:border-[#006A47]'
                  }`}
                />
                {langFormErrors.nameSo && (
                  <p className="text-xs text-[#B91C1C]">{langFormErrors.nameSo}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19]">
                  Magaca Asalka ah *
                </label>
                <input
                  type="text"
                  value={langDraft.nativeName}
                  onChange={(e) =>
                    setLangDraft({ ...langDraft, nativeName: e.target.value })
                  }
                  placeholder="Français"
                  className={`w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] border text-sm text-[#171D19] focus:outline-none ${
                    langFormErrors.nativeName
                      ? 'border-[#B91C1C]'
                      : 'border-[#DCE6DC] focus:border-[#006A47]'
                  }`}
                />
                {langFormErrors.nativeName && (
                  <p className="text-xs text-[#B91C1C]">{langFormErrors.nativeName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19]">Calan / Emoji</label>
                <input
                  type="text"
                  value={langDraft.flag}
                  onChange={(e) => setLangDraft({ ...langDraft, flag: e.target.value })}
                  placeholder="🇫🇷"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19] focus:outline-none focus:border-[#006A47]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19]">
                  Jihada Qoraalka
                </label>
                <select
                  value={langDraft.dir}
                  onChange={(e) =>
                    setLangDraft({ ...langDraft, dir: e.target.value as LanguageDirection })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F5FBF4] border border-[#DCE6DC] text-sm text-[#171D19]"
                >
                  <option value="ltr">LTR (Bidix → Midig)</option>
                  <option value="rtl">RTL (Midig → Bidix)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-sm text-[#171D19] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={langDraft.code === 'so' ? true : langDraft.active}
                    disabled={langDraft.code === 'so'}
                    onChange={(e) =>
                      setLangDraft({ ...langDraft, active: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#006A47]"
                  />
                  Firfircoon (ka muuji liiska ardayda)
                </label>

                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#006A47]/30 bg-[#E7F2E8]/60 hover:bg-[#E7F2E8] text-xs font-semibold text-[#006A47] cursor-pointer transition-colors">
                  <FileJson className="w-4 h-4" />
                  Soo Geli Language Pack (.json)
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleDraftPackUpload}
                    className="sr-only"
                  />
                </label>
                {Object.keys(langDraft.translations || {}).length > 0 && (
                  <span className="text-xs text-[#4E5D53] tabular-nums">
                    {Object.keys(langDraft.translations || {}).length} fure diyaar ah
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={savingLang}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <Check className="w-4 h-4" />
                {savingLang
                  ? 'Waa la kaydinayaa...'
                  : isEditingLang
                    ? 'Kaydi Isbeddelka'
                    : 'Ku Dar Luqad'}
              </button>
            </div>

            {draftPackInfo && (
              <p
                className={`text-xs rounded-xl px-3.5 py-2.5 border ${
                  draftPackInfo.type === 'success'
                    ? 'bg-[#E7F2E8] border-[#006A47]/30 text-[#006A47]'
                    : 'bg-[#FEF2F2] border-[#B91C1C]/30 text-[#B91C1C]'
                }`}
              >
                {draftPackInfo.message}
              </p>
            )}
          </form>

          {/* Languages List Table */}
          <div className="bg-white border border-[#DCE6DC] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="bg-[#F5FBF4] text-xs font-semibold text-[#4E5D53] border-b border-[#DCE6DC]">
                  <tr>
                    <th className="px-5 py-3.5 text-start">Luqadda</th>
                    <th className="px-4 py-3.5 text-start">Koodhka</th>
                    <th className="px-4 py-3.5 text-start">Jihada</th>
                    <th className="px-4 py-3.5 text-start">Turjumaad</th>
                    <th className="px-4 py-3.5 text-start">Xaaladda</th>
                    <th className="px-5 py-3.5 text-end">Ficillada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF2EB]">
                  {languages.map((lang) => {
                    const keyCount = Object.keys(lang.translations || {}).length;
                    const isDef = Boolean(lang.isDefault || lang.code === 'so');
                    return (
                      <tr key={lang.code} className="hover:bg-[#FAFDF9] transition-colors">
                        <td className="px-5 py-4 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <span className="text-xl leading-none" aria-hidden="true">
                              {lang.flag}
                            </span>
                            <div>
                              <p className="font-semibold text-[#171D19]">
                                {lang.nativeName}
                                {isDef && (
                                  <span className="ms-2 text-xs font-medium text-[#006A47]">
                                    (Aasaasi)
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-[#6B7A70]">{lang.nameSo}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs uppercase text-[#171D19]">
                          {lang.code}
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-[#4E5D53] uppercase">
                          {lang.dir}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#4E5D53] tabular-nums whitespace-nowrap">
                          {keyCount} fure
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={isDef}
                            onClick={() => void handleToggleLanguageActive(lang)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors disabled:cursor-default ${
                              lang.active
                                ? 'bg-[#E7F2E8] text-[#006A47] hover:bg-[#D5E9D7]'
                                : 'bg-[#F5FBF4] border border-[#DCE6DC] text-[#6B7A70] hover:text-[#171D19]'
                            }`}
                          >
                            {lang.active ? 'Firfircoon' : 'Aan firfircoonayn'}
                          </button>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-end">
                          <div className="inline-flex items-center gap-1.5">
                            <label
                              title="Soo geli fayl JSON turjumaad ah"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE6DC] bg-white hover:bg-[#E7F2E8] text-xs font-medium text-[#006A47] cursor-pointer transition-colors"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              JSON
                              <input
                                type="file"
                                accept=".json,application/json"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  void handleRowPackUpload(lang, f);
                                }}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => startEditLanguage(lang)}
                              aria-label="Wax ka beddel luqadda"
                              className="p-2 rounded-lg text-[#4E5D53] hover:text-[#006A47] hover:bg-[#E7F2E8] transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {!isDef &&
                              (confirmDeleteLangCode === lang.code ? (
                                <div className="inline-flex items-center gap-1.5 ps-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setConfirmDeleteLangCode(null);
                                      void onDeleteLanguage(lang.code);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]"
                                  >
                                    Tirtir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteLangCode(null)}
                                    className="px-2.5 py-1 rounded-lg border border-[#DCE6DC] text-xs font-medium text-[#4E5D53] hover:bg-[#F5FBF4]"
                                  >
                                    Maya
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteLangCode(lang.code)}
                                  aria-label="Tirtir luqadda"
                                  className="p-2 rounded-lg text-[#4E5D53] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. STUDENTS */}
      {tab === 'students' && (
        <div className="bg-white border border-[#DCE6DC] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-[#F5FBF4] text-xs font-semibold text-[#4E5D53] border-b border-[#DCE6DC]">
                <tr>
                  <th className="px-5 py-3.5 text-start">Magaca</th>
                  <th className="px-4 py-3.5 text-start">Email</th>
                  <th className="px-4 py-3.5 text-start">Doorka</th>
                  <th className="px-4 py-3.5 text-start">Telefoon</th>
                  <th className="px-5 py-3.5 text-start">Taariikhda Biirista</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF2EB]">
                {students.map((s) => (
                  <tr key={s.uid} className="hover:bg-[#FAFDF9]">
                    <td className="px-5 py-3.5 font-medium text-[#171D19]">{s.name}</td>
                    <td className="px-4 py-3.5 text-[#4E5D53]">{s.email}</td>
                    <td className="px-4 py-3.5 text-[#006A47] font-medium">
                      {s.role === 'admin' ? 'Maamule' : 'Arday'}
                    </td>
                    <td className="px-4 py-3.5 text-[#4E5D53] tabular-nums">
                      {s.phone || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[#6B7A70] tabular-nums">
                      {new Date(s.createdAt).toLocaleDateString('so-SO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. MESSAGES */}
      {tab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white border border-[#DCE6DC] rounded-2xl p-12 text-center text-sm text-[#4E5D53]">
              Weli ma jirto farriin ka timi bogga Nala Soo Xiriir.
            </div>
          ) : (
            messages.map((msg) => (
              <article
                key={msg.id}
                className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <h3 className="font-editorial text-xl font-semibold text-[#171D19]">
                      {msg.subject}
                    </h3>
                    <p className="text-xs text-[#4E5D53]">
                      <span className="font-semibold text-[#171D19]">{msg.name}</span> ·{' '}
                      {msg.email}
                      {msg.phone ? ` · ${msg.phone}` : ''} ·{' '}
                      <span className="tabular-nums">
                        {new Date(msg.createdAt).toLocaleDateString('so-SO')}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {(['cusub', 'akhrisay', 'jawaabay'] as MessageStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateMessageStatus(msg.id, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          msg.status === st
                            ? 'bg-[#006A47] text-white'
                            : 'bg-[#F5FBF4] border border-[#DCE6DC] text-[#4E5D53] hover:text-[#171D19]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#4E5D53] leading-relaxed">{msg.message}</p>
              </article>
            ))
          )}
        </div>
      )}
      {/* 3C. CERTIFICATES ISSUED */}
      {tab === 'certificates' && (
        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EBF2EB] dark:border-[#24382F] flex items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Shahaadooyinka La Bixiyay
              </h2>
              <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">
                Dhammaan shahaadooyinka ardayda dhammeeyay 100% koorsooyinka AqoonHub.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#006A47] dark:text-[#6EE7B7] font-semibold">
              {certificates.length} wadar
            </span>
          </div>

          {certificates.length === 0 ? (
            <div className="p-12 text-center space-y-2 text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
              <Award className="w-7 h-7 text-[#006A47] dark:text-[#6EE7B7] mx-auto" />
              <p>Weli wax shahaado ah lama bixin.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="bg-[#F5FBF4] dark:bg-[#0F1B15] text-xs font-semibold text-[#4E5D53] dark:text-[#A3B8AC] border-b border-[#DCE6DC] dark:border-[#24382F]">
                  <tr>
                    <th className="px-5 py-3.5 text-start">Ardayga</th>
                    <th className="px-4 py-3.5 text-start">Koorsada</th>
                    <th className="px-4 py-3.5 text-start">Verify Code</th>
                    <th className="px-4 py-3.5 text-start">Taariikhda</th>
                    <th className="px-5 py-3.5 text-end">Ficil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
                  {certificates.map((cert) => (
                    <tr
                      key={cert.id}
                      className="hover:bg-[#FAFDF9] dark:hover:bg-[#192B23] transition-colors"
                    >
                      <td className="px-5 py-3.5 font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                        {cert.studentName}
                      </td>
                      <td className="px-4 py-3.5 text-[#4E5D53] dark:text-[#A3B8AC]">
                        {cert.courseTitle}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#006A47] dark:text-[#6EE7B7] font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {cert.verifyCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#4E5D53] dark:text-[#A3B8AC] tabular-nums whitespace-nowrap">
                        {new Date(cert.issuedAt).toLocaleDateString('so-SO')}
                      </td>
                      <td className="px-5 py-3.5 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setPreviewCertificate(cert)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE7B7] text-xs font-semibold hover:bg-[#D5E9D7]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Eeg / Daabac
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3D. COMMENTS & REVIEWS MODERATION */}
      {tab === 'reviews' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Maamulka Faallooyinka
              </h2>
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">
                Qari ama tirtir faallooyinka aan ku habboonayn madasha AqoonHub.
              </p>
            </div>
            <select
              value={reviewFilterCourseId}
              onChange={(e) => setReviewFilterCourseId(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
            >
              <option value="all">Dhammaan koorsooyinka</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {reviews
              .filter((r) => reviewFilterCourseId === 'all' || r.courseId === reviewFilterCourseId)
              .map((rev) => {
                const courseTitle =
                  courses.find((c) => c.id === rev.courseId)?.title || rev.courseId;
                return (
                  <article
                    key={rev.id}
                    className={`bg-white dark:bg-[#14221C] border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                      rev.hidden
                        ? 'border-amber-400/60 dark:border-amber-500/40'
                        : 'border-[#DCE6DC] dark:border-[#24382F]'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                          {rev.authorName}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-mono text-[#C98A18]">
                          <Star className="w-3 h-3" fill="#C98A18" />
                          {rev.rating}.0
                        </span>
                        <span className="text-[#4E5D53] dark:text-[#A3B8AC] truncate">
                          · {courseTitle}
                        </span>
                        {rev.hidden && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                            Qarsoon
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#4E5D53] dark:text-[#C4D6CC] leading-relaxed">
                        {rev.comment}
                      </p>
                      <p className="text-[11px] text-[#6B7A70] dark:text-[#8BA396] tabular-nums">
                        {(rev.likes || []).length} jeclaysi · {(rev.replies || []).length} jawaab ·{' '}
                        {new Date(rev.createdAt).toLocaleDateString('so-SO')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onToggleHideReview && (
                        <button
                          type="button"
                          onClick={() => void onToggleHideReview(rev.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027]"
                        >
                          {rev.hidden ? (
                            <>
                              <Eye className="w-3.5 h-3.5 text-[#006A47]" />
                              Muuji
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                              Qari
                            </>
                          )}
                        </button>
                      )}
                      {onDeleteReview &&
                        (confirmDeleteReviewId === rev.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteReviewId(null);
                                void onDeleteReview(rev.id);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold"
                            >
                              Tirtir
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteReviewId(null)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#DCE6DC] dark:border-[#24382F] text-xs text-[#4E5D53] dark:text-[#A3B8AC]"
                            >
                              Maya
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteReviewId(rev.id)}
                            className="p-2 rounded-lg text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-red-950/30"
                            aria-label="Tirtir faallada"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ))}
                    </div>
                  </article>
                );
              })}
          </div>
        </div>
      )}

      {/* 3E. NOTIFICATIONS & ANNOUNCEMENTS */}
      {tab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSendNoticeSubmit}
            className="lg:col-span-5 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#006A47] dark:text-[#6EE7B7]">
              <Bell className="w-4 h-4" />
              <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                Dir Ogeysiis Cusub
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#171D19] dark:text-[#ECF4EF]">
                Loo dirayo
              </label>
              <select
                value={noticeTarget}
                onChange={(e) => setNoticeTarget(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
              >
                <option value="all">Dhammaan Ardayda</option>
                {students
                  .filter((s) => s.role !== 'admin')
                  .map((s) => (
                    <option key={s.uid} value={s.uid}>
                      {s.name} ({s.email})
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19] dark:text-[#ECF4EF]">
                  Nooca
                </label>
                <select
                  value={noticeType}
                  onChange={(e) => setNoticeType(e.target.value as NotificationType)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
                >
                  <option value="admin">Fariin Maamul</option>
                  <option value="course">Koorso Cusub</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#171D19] dark:text-[#ECF4EF]">
                  Koorso (ikhtiyaari)
                </label>
                <select
                  value={noticeCourseId}
                  onChange={(e) => setNoticeCourseId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
                >
                  <option value="">Midna</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#171D19] dark:text-[#ECF4EF]">
                Cinwaanka Ogeysiiska *
              </label>
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Tusaale: Koorso AI Cusub oo La Soo Daray"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#171D19] dark:text-[#ECF4EF]">
                Farriinta *
              </label>
              <textarea
                rows={4}
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                placeholder="Halkan ku qor faahfaahinta ogeysiiska..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm text-[#171D19] dark:text-[#ECF4EF]"
              />
            </div>

            <button
              type="submit"
              disabled={sendingNotice}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
              {sendingNotice ? 'Waa la dirayaa...' : 'Dir Ogeysiiska'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
            <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              Taariikhda Ogeysiisyada ({notifications.length})
            </h2>
            {notifications.length === 0 ? (
              <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC]">Weli ogeysiis lama dirin.</p>
            ) : (
              <div className="divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
                {notifications.map((n) => (
                  <div key={n.id} className="py-4 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                        {n.title}
                      </p>
                      <span className="text-[11px] font-medium text-[#006A47] dark:text-[#6EE7B7]">
                        {n.userId === 'all' ? 'Dhammaan ardayda' : 'Arday gaar ah'}
                      </span>
                    </div>
                    <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-[#6B7A70] dark:text-[#8BA396] tabular-nums">
                      {new Date(n.createdAt).toLocaleString('so-SO')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <AdminAnalyticsPanel
          courses={courses}
          enrolments={enrolments}
          orders={orders}
          languages={languages}
          onNotify={onNotify}
        />
      )}

      {(tab === 'orders' ||
        tab === 'instructors' ||
        tab === 'blog' ||
        tab === 'bundles' ||
        tab === 'live' ||
        tab === 'emails') && (
        <AdminContentManager
          mode={tab}
          courses={courses}
          orders={orders}
          instructors={instructors}
          posts={posts}
          bundles={bundles}
          coupons={coupons}
          liveSessions={liveSessions}
          emailQueue={emailQueue}
          onSaveInstructor={onSaveInstructor || (async () => {})}
          onDeleteInstructor={onDeleteInstructor || (async () => {})}
          onSavePost={onSavePost || (async () => {})}
          onDeletePost={onDeletePost || (async () => {})}
          onSaveBundle={onSaveBundle || (async () => {})}
          onDeleteBundle={onDeleteBundle || (async () => {})}
          onSaveCoupon={onSaveCoupon || (async () => {})}
          onDeleteCoupon={onDeleteCoupon || (async () => {})}
          onSaveLiveSession={onSaveLiveSession || (async () => {})}
          onDeleteLiveSession={onDeleteLiveSession || (async () => {})}
          onNotify={onNotify}
        />
      )}

      {previewCertificate && (
        <CertificateModal
          certificate={previewCertificate}
          onClose={() => setPreviewCertificate(null)}
        />
      )}
    </div>
  );
};
