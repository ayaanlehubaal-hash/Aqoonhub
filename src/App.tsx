import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  BlogPost,
  CartItem,
  CertificateRecord,
  ContactMessage,
  Course,
  CourseBundle,
  CourseCategory,
  CourseReview,
  CouponCode,
  DEFAULT_EMAIL_PREFERENCES,
  EmailPreferences,
  EmailQueueItem,
  EnrolmentRecord,
  InstructorProfile,
  LanguageItem,
  LiveSession,
  MessageStatus,
  NotificationItem,
  NotificationType,
  OrderRecord,
  PageRoute,
  PaymentMethod,
  ReviewReply,
  ToastItem,
  UserProfile,
  UserRole,
  countCourseLessons,
  makeCertificateVerifyCode,
} from './types';
import {
  SEED_CERTIFICATES,
  SEED_COURSES,
  SEED_ENROLMENTS,
  SEED_MESSAGES,
  SEED_NOTIFICATIONS,
  SEED_REVIEWS,
  SEED_USERS,
} from './data/seedCourses';
import {
  SEED_BLOG_POSTS,
  SEED_BUNDLES,
  SEED_COUPONS,
  SEED_EMAIL_QUEUE,
  SEED_FAQS,
  SEED_INSTRUCTORS,
  SEED_LIVE_SESSIONS,
  SEED_ORDERS,
} from './data/seedExtras';
import { SEED_LANGUAGES, createTranslator } from './data/translations';
import { usePageSeo } from './utils/seo';
import {
  STORAGE_KEYS,
  auth,
  createReviewInFirestore,
  deleteCourseFromFirestore,
  deleteDocFromFirestore,
  deleteLanguageFromFirestore,
  deleteReviewFromFirestore,
  enqueueEmailToFirestore,
  fetchCertificatesForUser,
  fetchCoursesFromFirestore,
  fetchEmailQueueForAdmin,
  fetchEnrolmentsForUser,
  fetchLanguagesFromFirestore,
  fetchMessagesForAdmin,
  fetchNotificationsForUser,
  fetchOrdersForUser,
  fetchPublicCollection,
  fetchReviewsFromFirestore,
  fetchUsersForAdmin,
  getAuthErrorMessage,
  isExpectedAuthError,
  markNotificationReadInFirestore,
  readLocal,
  requestPasswordReset,
  saveBundleToFirestore,
  saveCertificateToFirestore,
  saveCouponToFirestore,
  saveCourseToFirestore,
  saveEnrolmentToFirestore,
  saveInstructorToFirestore,
  saveLanguageToFirestore,
  saveLiveSessionToFirestore,
  saveNotificationToFirestore,
  saveOrderToFirestore,
  savePostToFirestore,
  signInWithGooglePopup,
  signOutFirebase,
  submitContactMessageToFirestore,
  subscribeToAuth,
  syncFirebaseUserProfile,
  testConnection,
  updateFirebaseUserProfile,
  updateLiveSessionRsvpInFirestore,
  updateMessageStatusInFirestore,
  updateReviewInFirestore,
  writeLocal,
} from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { StudentDashboard, StudentTab } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { CheckoutPage } from './pages/CheckoutPage';
import { BundlesPage } from './pages/BundlesPage';
import { LiveClassesPage } from './pages/LiveClassesPage';
import { InstructorsPage } from './pages/InstructorsPage';
import { BlogPage } from './pages/BlogPage';
import { FaqPage } from './pages/FaqPage';
import { LegalPage } from './pages/LegalPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

const DEMO_PASSWORDS: Record<string, string> = {
  'admin@aqoonhub.so': 'admin123',
  'arday@aqoonhub.so': 'arday123',
};

const ROUTE_TO_HASH: Record<PageRoute, string> = {
  home: '#/aqoonhub_bogga_hore.html',
  courses: '#/aqoonhub_koorsooyinka.html',
  'course-detail': '#/aqoonhub_faahfaahinta_koorsada.html',
  about: '#/aqoonhub_nagu_saabsan.html',
  contact: '#/aqoonhub_nala_soo_xiriir.html',
  auth: '#/aqoonhub_gal_koontada.html',
  'student-dashboard': '#/bogga_ardayga',
  'admin-dashboard': '#/bogga_maamulaha',
  checkout: '#/lacag-bixinta',
  instructors: '#/macallimiinta',
  'instructor-detail': '#/macallin',
  blog: '#/blog',
  'blog-detail': '#/maqaal',
  faq: '#/suaalaha',
  privacy: '#/sirta',
  terms: '#/shuruudaha',
  bundles: '#/xirmooyinka',
  'live-classes': '#/fasalada-tooska-ah',
  profile: '#/dejinta-koontada',
  'not-found': '#/404',
};

function parseHashRoute(): {
  route: PageRoute;
  courseId?: string;
  instructorId?: string;
  postId?: string;
} {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { route: 'home' };
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const courseId = params.get('id') || undefined;

  if (pathPart.startsWith('macallin/')) {
    return { route: 'instructor-detail', instructorId: decodeURIComponent(pathPart.slice(9)) };
  }
  if (pathPart.startsWith('maqaal/')) {
    return { route: 'blog-detail', postId: decodeURIComponent(pathPart.slice(7)) };
  }

  switch (pathPart) {
    case 'aqoonhub_bogga_hore.html':
    case 'home':
    case 'hore':
      return { route: 'home' };
    case 'aqoonhub_koorsooyinka.html':
    case 'koorsooyinka':
    case 'courses':
      return { route: 'courses' };
    case 'aqoonhub_faahfaahinta_koorsada.html':
    case 'faahfaahin':
    case 'course':
      return { route: 'course-detail', courseId };
    case 'aqoonhub_nagu_saabsan.html':
    case 'nagu-saabsan':
    case 'about':
      return { route: 'about' };
    case 'aqoonhub_nala_soo_xiriir.html':
    case 'xiriir':
    case 'contact':
      return { route: 'contact' };
    case 'aqoonhub_gal_koontada.html':
    case 'gal':
    case 'auth':
      return { route: 'auth' };
    case 'bogga_ardayga':
    case 'ardayga':
      return { route: 'student-dashboard' };
    case 'bogga_maamulaha':
    case 'maamulaha':
      return { route: 'admin-dashboard' };
    case 'lacag-bixinta':
    case 'checkout':
      return { route: 'checkout' };
    case 'macallimiinta':
    case 'instructors':
      return { route: 'instructors' };
    case 'macallin':
      return { route: 'instructor-detail', instructorId: params.get('id') || undefined };
    case 'blog':
    case 'wararka':
      return { route: 'blog' };
    case 'maqaal':
      return { route: 'blog-detail', postId: params.get('id') || undefined };
    case 'suaalaha':
    case 'faq':
      return { route: 'faq' };
    case 'sirta':
    case 'privacy':
      return { route: 'privacy' };
    case 'shuruudaha':
    case 'terms':
      return { route: 'terms' };
    case 'xirmooyinka':
    case 'bundles':
      return { route: 'bundles' };
    case 'fasalada-tooska-ah':
    case 'live-classes':
      return { route: 'live-classes' };
    case 'dejinta-koontada':
    case 'profile':
      return { route: 'profile' };
    case '404':
      return { route: 'not-found' };
    default:
      return { route: 'not-found' };
  }
}

function getTodayIsoDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function AqoonHubApp() {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute().route);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => parseHashRoute().courseId || SEED_COURSES[0].id
  );
  const [selectedInstructorId, setSelectedInstructorId] = useState<string | null>(
    () => parseHashRoute().instructorId || null
  );
  const [selectedPostId, setSelectedPostId] = useState<string | null>(
    () => parseHashRoute().postId || null
  );
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<CourseCategory | 'Dhammaan'>('Dhammaan');
  const [studentInitialTab, setStudentInitialTab] = useState<StudentTab>('enrolled');
  const [pendingResumeLessonId, setPendingResumeLessonId] = useState<string | null>(null);

  // Dark mode (respects saved preference or system prefers-color-scheme)
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = readLocal<string | null>(STORAGE_KEYS.theme, null);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return (
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
    );
  });

  // Persisted domain state
  const [courses, setCourses] = useState<Course[]>(() => {
    const stored = readLocal<Course[]>(STORAGE_KEYS.courses, []);
    return stored.length > 0 ? stored : SEED_COURSES;
  });
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const stored = readLocal<UserProfile[]>(STORAGE_KEYS.users, []);
    return stored.length > 0 ? stored : SEED_USERS;
  });
  const [enrolments, setEnrolments] = useState<EnrolmentRecord[]>(() => {
    const stored = readLocal<EnrolmentRecord[]>(STORAGE_KEYS.enrolments, []);
    return stored.length > 0 ? stored : SEED_ENROLMENTS;
  });
  const [messages, setMessages] = useState<ContactMessage[]>(() => {
    const stored = readLocal<ContactMessage[]>(STORAGE_KEYS.messages, []);
    return stored.length > 0 ? stored : SEED_MESSAGES;
  });
  const [reviews, setReviews] = useState<CourseReview[]>(() => {
    const stored = readLocal<CourseReview[]>(STORAGE_KEYS.reviews, []);
    return stored.length > 0 ? stored : SEED_REVIEWS;
  });
  const [languages, setLanguages] = useState<LanguageItem[]>(() => {
    const stored = readLocal<LanguageItem[]>(STORAGE_KEYS.languages, []);
    return stored.length > 0 ? stored : SEED_LANGUAGES;
  });
  const [certificates, setCertificates] = useState<CertificateRecord[]>(() => {
    const stored = readLocal<CertificateRecord[]>(STORAGE_KEYS.certificates, []);
    return stored.length > 0 ? stored : SEED_CERTIFICATES;
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const stored = readLocal<NotificationItem[]>(STORAGE_KEYS.notifications, []);
    return stored.length > 0 ? stored : SEED_NOTIFICATIONS;
  });
  const [cart, setCart] = useState<CartItem[]>(() => readLocal<CartItem[]>(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    const stored = readLocal<OrderRecord[]>(STORAGE_KEYS.orders, []);
    return stored.length > 0 ? stored : SEED_ORDERS;
  });
  const [instructors, setInstructors] = useState<InstructorProfile[]>(() => {
    const stored = readLocal<InstructorProfile[]>(STORAGE_KEYS.instructors, []);
    return stored.length > 0 ? stored : SEED_INSTRUCTORS;
  });
  const [posts, setPosts] = useState<BlogPost[]>(() => {
    const stored = readLocal<BlogPost[]>(STORAGE_KEYS.posts, []);
    return stored.length > 0 ? stored : SEED_BLOG_POSTS;
  });
  const [bundles, setBundles] = useState<CourseBundle[]>(() => {
    const stored = readLocal<CourseBundle[]>(STORAGE_KEYS.bundles, []);
    return stored.length > 0 ? stored : SEED_BUNDLES;
  });
  const [coupons, setCoupons] = useState<CouponCode[]>(() => {
    const stored = readLocal<CouponCode[]>(STORAGE_KEYS.coupons, []);
    return stored.length > 0 ? stored : SEED_COUPONS;
  });
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>(() => {
    const stored = readLocal<LiveSession[]>(STORAGE_KEYS.liveSessions, []);
    return stored.length > 0 ? stored : SEED_LIVE_SESSIONS;
  });
  const [emailQueue, setEmailQueue] = useState<EmailQueueItem[]>(() => {
    const stored = readLocal<EmailQueueItem[]>(STORAGE_KEYS.emailQueue, []);
    return stored.length > 0 ? stored : SEED_EMAIL_QUEUE;
  });
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readLocal<string[]>(STORAGE_KEYS.recentSearches, [])
  );
  const [uiLang, setUiLang] = useState<string>(() => {
    const stored = readLocal<string>(STORAGE_KEYS.uiLang, 'so');
    return typeof stored === 'string' && stored.trim() ? stored.trim().toLowerCase() : 'so';
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    readLocal<UserProfile | null>(STORAGE_KEYS.sessionUser, null)
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  // Sync dark class & theme persistence
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    writeLocal(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
  }, [isDark]);

  // Persist domain state to localStorage
  useEffect(() => writeLocal(STORAGE_KEYS.courses, courses), [courses]);
  useEffect(() => writeLocal(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeLocal(STORAGE_KEYS.enrolments, enrolments), [enrolments]);
  useEffect(() => writeLocal(STORAGE_KEYS.messages, messages), [messages]);
  useEffect(() => writeLocal(STORAGE_KEYS.reviews, reviews), [reviews]);
  useEffect(() => writeLocal(STORAGE_KEYS.languages, languages), [languages]);
  useEffect(() => writeLocal(STORAGE_KEYS.certificates, certificates), [certificates]);
  useEffect(() => writeLocal(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => writeLocal(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeLocal(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeLocal(STORAGE_KEYS.instructors, instructors), [instructors]);
  useEffect(() => writeLocal(STORAGE_KEYS.posts, posts), [posts]);
  useEffect(() => writeLocal(STORAGE_KEYS.bundles, bundles), [bundles]);
  useEffect(() => writeLocal(STORAGE_KEYS.coupons, coupons), [coupons]);
  useEffect(() => writeLocal(STORAGE_KEYS.liveSessions, liveSessions), [liveSessions]);
  useEffect(() => writeLocal(STORAGE_KEYS.emailQueue, emailQueue), [emailQueue]);
  useEffect(() => writeLocal(STORAGE_KEYS.recentSearches, recentSearches), [recentSearches]);
  useEffect(() => writeLocal(STORAGE_KEYS.uiLang, uiLang), [uiLang]);
  useEffect(() => writeLocal(STORAGE_KEYS.sessionUser, currentUser), [currentUser]);

  // Sync <html lang dir>
  useEffect(() => {
    const found = languages.find((l) => l.code === uiLang);
    if (!found || !found.active) {
      if (uiLang !== 'so') {
        setUiLang('so');
        return;
      }
      document.documentElement.lang = 'so';
      document.documentElement.dir = 'ltr';
      return;
    }
    document.documentElement.lang = found.code;
    document.documentElement.dir = found.dir === 'rtl' ? 'rtl' : 'ltr';
  }, [uiLang, languages]);

  const t = useMemo(() => createTranslator(uiLang, languages), [uiLang, languages]);

  const seoMeta = useMemo(() => {
    const activeCourseObj = courses.find((c) => c.id === selectedCourseId);
    const activePostObj = posts.find((p) => p.id === selectedPostId);
    const activeInstObj = instructors.find((i) => i.id === selectedInstructorId);

    const map: Record<
      PageRoute,
      { title: string; description: string; jsonLd?: Record<string, unknown> | null }
    > = {
      home: {
        title: 'AqoonHub — Barashada Xirfadaha Casriga ah',
        description:
          'Madal Soomaaliyeed oo lagu barto xirfadaha teknoolojiyada, ganacsiga, naqshadeynta, xogta & AI, iyo luqadaha.',
      },
      courses: {
        title: 'Koorsooyinka — AqoonHub',
        description:
          'Sahami koorsooyin tayo sare leh oo ku baxa Soomaali, Ingiriisi, iyo Carabi.',
      },
      'course-detail': {
        title: `${activeCourseObj?.title || 'Koorsada'} — AqoonHub`,
        description:
          activeCourseObj?.shortDescription ||
          'Faahfaahinta koorsada, manhajka, iyo macallinka AqoonHub.',
        jsonLd: activeCourseObj
          ? {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: activeCourseObj.title,
              description: activeCourseObj.shortDescription,
              provider: {
                '@type': 'EducationalOrganization',
                name: 'AqoonHub',
              },
            }
          : null,
      },
      about: {
        title: 'Nagu Saabsan — AqoonHub',
        description: 'Hadafka, qiimayaasha, iyo kooxda AqoonHub ee horumarinta xirfadaha Soomaalida.',
      },
      contact: {
        title: 'Nala Soo Xiriir — AqoonHub',
        description: 'La xiriir kooxda taageerada iyo macallimiinta AqoonHub.',
      },
      auth: {
        title: 'Gal Koontada — AqoonHub',
        description: 'Gal ama abuur koonto AqoonHub si aad u bilowdo barashada.',
      },
      'student-dashboard': {
        title: 'Bogga Ardayga — AqoonHub',
        description: 'La soco koorsooyinkaaga, horumarkaaga, iyo shahaadooyinkaaga.',
      },
      'admin-dashboard': {
        title: 'Bogga Maamulaha — AqoonHub',
        description: 'Maamul koorsooyinka, falanqaynta, macallimiinta, blog-ga, iyo dalabaadka.',
      },
      checkout: {
        title: 'Lacag Bixinta (Tijaabo) — AqoonHub',
        description: 'Gaadhiga iibka iyo tijaabada lacag bixinta EVC Plus, ZAAD, Sahal, iyo e-Dahab.',
      },
      instructors: {
        title: 'Macallimiinta — AqoonHub',
        description: 'Baro macallimiinta khibradda leh ee wax ka dhiga AqoonHub.',
      },
      'instructor-detail': {
        title: `${activeInstObj?.name || 'Macallinka'} — AqoonHub`,
        description: activeInstObj?.bio || 'Taariikhda iyo koorsooyinka macallinka AqoonHub.',
      },
      blog: {
        title: 'Wararka & Blog — AqoonHub',
        description: 'Maqaallo ku saabsan shaqooyinka, tiknoolojiyada, iyo talooyinka waxbarashada.',
      },
      'blog-detail': {
        title: `${activePostObj?.title || 'Maqaalka'} — AqoonHub`,
        description: activePostObj?.excerpt || 'Maqaal ka tirsan blog-ga AqoonHub.',
        jsonLd: activePostObj
          ? {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: activePostObj.title,
              description: activePostObj.excerpt,
              author: { '@type': 'Person', name: activePostObj.authorName },
              datePublished: activePostObj.createdAt,
            }
          : null,
      },
      faq: {
        title: "Su'aalaha Inta Badan La Isweydiiyo — AqoonHub",
        description: 'Jawaabaha su’aalaha ku saabsan koorsooyinka, shahaadooyinka, iyo farsamada.',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: SEED_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      },
      privacy: {
        title: 'Siyaasadda Sirta — AqoonHub',
        description: 'Sida AqoonHub u ilaaliyo xogta iyo sirta ardayda.',
      },
      terms: {
        title: 'Shuruudaha Adeegga — AqoonHub',
        description: 'Shuruudaha isticmaalka madasha waxbarashada AqoonHub.',
      },
      bundles: {
        title: 'Xirmooyinka Koorsooyinka — AqoonHub',
        description: 'Isku dar koorsooyin is dhammaystiraya oo ku kaydso qiimaha.',
      },
      'live-classes': {
        title: 'Fasalada Tooska ah — AqoonHub',
        description: 'Ku biir kulammada Q&A iyo workshop-yada tooska ah ee AqoonHub (EAT).',
      },
      profile: {
        title: 'Dejinta Koontada — AqoonHub',
        description: 'Maamul xogtaada, sawirka, luqadda, iyo doorbidka emailka.',
      },
      'not-found': {
        title: 'Boggan Lama Helin (404) — AqoonHub',
        description: 'Bogga aad raadinayso lama helin.',
      },
    };
    return map[route] || map.home;
  }, [route, selectedCourseId, selectedPostId, selectedInstructorId, courses, posts, instructors]);

  usePageSeo({
    title: seoMeta.title,
    description: seoMeta.description,
    path: ROUTE_TO_HASH[route] || ROUTE_TO_HASH.home,
    jsonLd: seoMeta.jsonLd,
  });

  // Startup Firebase connectivity check + public & user-scoped hydration
  useEffect(() => {
    let cancelled = false;
    let hydratedPublic = false;

    const hydratePublicCollections = async () => {
      if (hydratedPublic || cancelled) return;
      const isReachable = await testConnection();
      if (!isReachable || cancelled) return;
      hydratedPublic = true;

      const [
        remoteCourses,
        remoteReviews,
        remoteLanguages,
        remoteInstructors,
        remotePosts,
        remoteBundles,
        remoteCoupons,
        remoteLive,
      ] = await Promise.all([
        fetchCoursesFromFirestore(),
        fetchReviewsFromFirestore(),
        fetchLanguagesFromFirestore(),
        fetchPublicCollection<InstructorProfile>('instructors'),
        fetchPublicCollection<BlogPost>('posts'),
        fetchPublicCollection<CourseBundle>('bundles'),
        fetchPublicCollection<CouponCode>('coupons'),
        fetchPublicCollection<LiveSession>('liveSessions'),
      ]);
      if (cancelled) return;
      if (remoteCourses && remoteCourses.length > 0) {
        setCourses((prev) => {
          const map = new Map<string, Course>();
          prev.forEach((c) => map.set(c.id, c));
          remoteCourses.forEach((c) => map.set(c.id, c));
          return Array.from(map.values());
        });
      }
      if (remoteReviews && remoteReviews.length > 0) {
        setReviews((prev) => {
          const map = new Map<string, CourseReview>();
          prev.forEach((r) => map.set(r.id, r));
          remoteReviews.forEach((r) => map.set(r.id, r));
          return Array.from(map.values());
        });
      }
      if (remoteLanguages && remoteLanguages.length > 0) {
        setLanguages((prev) => {
          const map = new Map<string, LanguageItem>();
          prev.forEach((l) => map.set(l.code, l));
          remoteLanguages.forEach((l) => map.set(l.code, l));
          return Array.from(map.values());
        });
      }
      if (remoteInstructors && remoteInstructors.length > 0) {
        setInstructors((prev) => {
          const map = new Map<string, InstructorProfile>();
          prev.forEach((x) => map.set(x.id, x));
          remoteInstructors.forEach((x) => map.set(x.id, x));
          return Array.from(map.values());
        });
      }
      if (remotePosts && remotePosts.length > 0) {
        setPosts((prev) => {
          const map = new Map<string, BlogPost>();
          prev.forEach((x) => map.set(x.id, x));
          remotePosts.forEach((x) => map.set(x.id, x));
          return Array.from(map.values());
        });
      }
      if (remoteBundles && remoteBundles.length > 0) {
        setBundles((prev) => {
          const map = new Map<string, CourseBundle>();
          prev.forEach((x) => map.set(x.id, x));
          remoteBundles.forEach((x) => map.set(x.id, x));
          return Array.from(map.values());
        });
      }
      if (remoteCoupons && remoteCoupons.length > 0) {
        setCoupons((prev) => {
          const map = new Map<string, CouponCode>();
          prev.forEach((x) => map.set(x.id, x));
          remoteCoupons.forEach((x) => map.set(x.id, x));
          return Array.from(map.values());
        });
      }
      if (remoteLive && remoteLive.length > 0) {
        setLiveSessions((prev) => {
          const map = new Map<string, LiveSession>();
          prev.forEach((x) => map.set(x.id, x));
          remoteLive.forEach((x) => map.set(x.id, x));
          return Array.from(map.values());
        });
      }
    };

    void hydratePublicCollections();
    const handleOnline = () => {
      void hydratePublicCollections();
    };
    window.addEventListener('online', handleOnline);

    const unsubscribe = subscribeToAuth(async (fbUser) => {
      if (!fbUser || !auth.currentUser || auth.currentUser.uid !== fbUser.uid) return;
      try {
        const profile = await syncFirebaseUserProfile(fbUser);
        setCurrentUser(profile);
        if (profile.preferredLanguage) setUiLang(profile.preferredLanguage);
        setUsers((prev) => {
          const exists = prev.some((u) => u.uid === profile.uid);
          return exists
            ? prev.map((u) => (u.uid === profile.uid ? profile : u))
            : [profile, ...prev];
        });

        const isAdmin = profile.role === 'admin';
        const [remoteEnrols, remoteCerts, remoteNotifs, remoteOrders] = await Promise.all([
          fetchEnrolmentsForUser(fbUser.uid).catch(() => []),
          fetchCertificatesForUser(fbUser.uid, isAdmin).catch(() => []),
          fetchNotificationsForUser(fbUser.uid).catch(() => []),
          fetchOrdersForUser(fbUser.uid, isAdmin).catch(() => []),
        ]);

        if (remoteEnrols.length > 0) {
          setEnrolments((prev) => {
            const map = new Map<string, EnrolmentRecord>();
            prev.forEach((e) => map.set(e.id, e));
            remoteEnrols.forEach((e) => map.set(e.id, e));
            return Array.from(map.values());
          });
        }
        if (remoteCerts.length > 0) {
          setCertificates((prev) => {
            const map = new Map<string, CertificateRecord>();
            prev.forEach((c) => map.set(c.id, c));
            remoteCerts.forEach((c) => map.set(c.id, c));
            return Array.from(map.values());
          });
        }
        if (remoteNotifs.length > 0) {
          setNotifications((prev) => {
            const map = new Map<string, NotificationItem>();
            prev.forEach((n) => map.set(n.id, n));
            remoteNotifs.forEach((n) => map.set(n.id, n));
            return Array.from(map.values());
          });
        }
        if (remoteOrders.length > 0) {
          setOrders((prev) => {
            const map = new Map<string, OrderRecord>();
            prev.forEach((o) => map.set(o.id, o));
            remoteOrders.forEach((o) => map.set(o.id, o));
            return Array.from(map.values());
          });
        }

        if (isAdmin) {
          const [remoteMsgs, remoteUsers, remoteEmails] = await Promise.all([
            fetchMessagesForAdmin().catch(() => []),
            fetchUsersForAdmin().catch(() => []),
            fetchEmailQueueForAdmin().catch(() => []),
          ]);
          if (remoteMsgs.length > 0) {
            setMessages((prev) => {
              const map = new Map<string, ContactMessage>();
              prev.forEach((m) => map.set(m.id, m));
              remoteMsgs.forEach((m) => map.set(m.id, m));
              return Array.from(map.values());
            });
          }
          if (remoteUsers.length > 0) {
            setUsers((prev) => {
              const map = new Map<string, UserProfile>();
              prev.forEach((u) => map.set(u.uid, u));
              remoteUsers.forEach((u) => map.set(u.uid, u));
              return Array.from(map.values());
            });
          }
          if (remoteEmails.length > 0) {
            setEmailQueue((prev) => {
              const map = new Map<string, EmailQueueItem>();
              prev.forEach((e) => map.set(e.id, e));
              remoteEmails.forEach((e) => map.set(e.id, e));
              return Array.from(map.values());
            });
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message === 'AUTH_SESSION_ENDED') return;
        console.warn('Firebase user sync notice:', err);
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      if (parsed.courseId) setSelectedCourseId(parsed.courseId);
      if (parsed.instructorId !== undefined) setSelectedInstructorId(parsed.instructorId || null);
      if (parsed.postId !== undefined) setSelectedPostId(parsed.postId || null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const pushNotification = useCallback(
    (payload: {
      userId: string;
      type: NotificationType;
      title: string;
      message: string;
      courseId?: string;
    }) => {
      const item: NotificationItem = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: payload.userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        courseId: payload.courseId,
        readBy: [],
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [item, ...prev]);
      if (auth.currentUser && currentUser?.authProvider === 'firebase') {
        void saveNotificationToFirestore(item).catch(() => {});
      }
      return item;
    },
    [currentUser]
  );

  const navigateTo = useCallback((page: PageRoute) => {
    if (page === 'auth') setAuthInitialMode('login');
    if (page === 'student-dashboard') setStudentInitialTab('enrolled');
    setRoute(page);
    const nextHash = ROUTE_TO_HASH[page];
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthSignup = useCallback(() => {
    setAuthInitialMode('signup');
    setRoute('auth');
    window.location.hash = ROUTE_TO_HASH.auth;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCourse = useCallback((courseId: string) => {
    setSelectedCourseId(courseId);
    setRoute('course-detail');
    window.location.hash = `${ROUTE_TO_HASH['course-detail']}?id=${encodeURIComponent(courseId)}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResumeCourseFromHome = useCallback(
    (course: Course, lessonId: string) => {
      setPendingResumeLessonId(lessonId);
      openCourse(course.id);
    },
    [openCourse]
  );

  const handleOpenWishlist = useCallback(() => {
    if (!currentUser) {
      navigateTo('auth');
      return;
    }
    setStudentInitialTab('saved');
    setRoute('student-dashboard');
    window.location.hash = ROUTE_TO_HASH['student-dashboard'];
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentUser, navigateTo]);

  const handleRecordSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const handleClearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const handleSearchFromHeader = (query: string) => {
    if (query.trim()) handleRecordSearch(query);
    setCatalogSearch(query);
    setCatalogCategory('Dhammaan');
    navigateTo('courses');
  };

  const handleSelectCategory = (cat: CourseCategory) => {
    setCatalogCategory(cat);
    setCatalogSearch('');
    navigateTo('courses');
  };

  const handleToggleDark = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  // Auth Handlers
  const handleLocalLogin = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalized = email.toLowerCase();
    const match = users.find((u) => u.email.toLowerCase() === normalized);
    if (!match) {
      return {
        ok: false,
        error: 'Koontadan lama helin. Fadlan hubi emailkaaga ama isdiiwaangeli.',
      };
    }
    const expected = DEMO_PASSWORDS[normalized];
    if (expected && password !== expected) {
      return { ok: false, error: 'Furaha sirta ahi waa khalad. Fadlan isku day mar kale.' };
    }
    setCurrentUser(match);
    if (
      match.preferredLanguage &&
      languages.some((l) => l.code === match.preferredLanguage && l.active)
    ) {
      setUiLang(match.preferredLanguage);
    }
    notify(`Kusoo dhowow ${match.name.split(' ')[0]}!`, 'success');
    navigateTo(match.role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
    return { ok: true };
  };

  const handleLocalSignup = async (
    name: string,
    email: string,
    _password: string,
    role: UserRole
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalized = email.toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return {
        ok: false,
        error: 'Emailkan mar hore ayaa lagu diiwaangeliyay AqoonHub.',
      };
    }
    const now = new Date().toISOString();
    const newUser: UserProfile = {
      uid: `local-${Date.now()}`,
      name,
      email: normalized,
      role,
      phone: '',
      bio: '',
      authProvider: 'local',
      createdAt: now,
      updatedAt: now,
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    notify('Koontadaada si guul leh ayaa loo abuuray!', 'success');
    navigateTo(role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
    return { ok: true };
  };

  const handleGoogleLogin = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const fbUser = await signInWithGooglePopup();
      const profile = await syncFirebaseUserProfile(fbUser);
      setCurrentUser(profile);
      if (
        profile.preferredLanguage &&
        languages.some((l) => l.code === profile.preferredLanguage && l.active)
      ) {
        setUiLang(profile.preferredLanguage);
      }
      notify(`Kusoo dhowow ${profile.name.split(' ')[0]}!`, 'success');
      navigateTo(profile.role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
      return { ok: true };
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const errorMessage = getAuthErrorMessage(err);
      if (isExpectedAuthError(err)) {
        console.warn('Google login notice:', err);
      } else {
        console.error('Google login error:', err);
      }
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        notify(errorMessage, 'error');
      }
      return {
        ok: false,
        error: errorMessage,
      };
    }
  };

  const handleLogout = async () => {
    if (currentUser?.authProvider === 'firebase') {
      await signOutFirebase();
    }
    setCurrentUser(null);
    notify('Si nabad ah ayaad uga baxday koontadaada.', 'info');
    navigateTo('home');
  };

  // Certificate helper (idempotent per user + course)
  const handleEnsureCertificate = useCallback(
    (course: Course): CertificateRecord | null => {
      if (!currentUser) return null;
      const existing = certificates.find(
        (c) => c.userId === currentUser.uid && c.courseId === course.id
      );
      if (existing) return existing;

      const certId = `cert-${currentUser.uid.slice(0, 8)}-${course.id.slice(-8)}`;
      const verifyCode = makeCertificateVerifyCode(currentUser.uid, course.id);
      const issuedAt = new Date().toISOString();
      const cert: CertificateRecord = {
        id: certId,
        userId: currentUser.uid,
        studentName: currentUser.name,
        courseId: course.id,
        courseTitle: course.title,
        instructorName: course.instructorName,
        issuedAt,
        verifyCode,
      };
      setCertificates((prev) => [cert, ...prev.filter((c) => c.id !== cert.id)]);
      if (auth.currentUser && currentUser.authProvider === 'firebase') {
        void saveCertificateToFirestore(cert).catch(() => {});
      }

      const enrolId = `${currentUser.uid}_${course.id}`;
      setEnrolments((prev) =>
        prev.map((e) =>
          e.id === enrolId
            ? {
                ...e,
                certificateIssued: true,
                certificateId: cert.id,
                certificateCode: cert.verifyCode,
                certificateIssuedAt: issuedAt,
                updatedAt: issuedAt,
              }
            : e
        )
      );
      return cert;
    },
    [currentUser, certificates]
  );

  // Enrolment, Wishlist, Progress & Tracking Handlers
  const handleToggleSave = (courseId: string) => {
    if (!currentUser) {
      notify('Fadlan gal koontadaada si aad koorsada u kaydisato.', 'info');
      navigateTo('auth');
      return;
    }
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const enrolId = `${currentUser.uid}_${courseId}`;
    const existing = enrolments.find((e) => e.id === enrolId);
    const now = new Date().toISOString();

    if (existing) {
      const updated: EnrolmentRecord = {
        ...existing,
        saved: !existing.saved,
        updatedAt: now,
      };
      setEnrolments((prev) => prev.map((e) => (e.id === enrolId ? updated : e)));
      if (auth.currentUser && currentUser.authProvider === 'firebase') {
        void saveEnrolmentToFirestore(updated, false).catch(() => {});
      }
      notify(
        updated.saved ? 'Koorsada waa la kaydiyay.' : 'Koorsada waa laga saaray kuwa kaydsan.',
        'info'
      );
    } else {
      const created: EnrolmentRecord = {
        id: enrolId,
        userId: currentUser.uid,
        courseId,
        courseTitle: course.title,
        completedLessonIds: [],
        progressPercent: 0,
        saved: true,
        isEnrolled: false,
        certificateIssued: false,
        enrolledAt: now,
        updatedAt: now,
      };
      setEnrolments((prev) => [created, ...prev]);
      if (auth.currentUser && currentUser.authProvider === 'firebase') {
        void saveEnrolmentToFirestore(created, true).catch(() => {});
      }
      notify('Koorsada waa la kaydiyay.', 'success');
    }
  };

  const handleEnrol = (course: Course) => {
    if (!currentUser) {
      notify('Fadlan gal koontadaada si aad isaga diiwaangeliso koorsada.', 'info');
      navigateTo('auth');
      return;
    }
    const enrolId = `${currentUser.uid}_${course.id}`;
    const existing = enrolments.find((e) => e.id === enrolId);
    if (existing && existing.isEnrolled !== false) {
      notify('Mar hore ayaad ugu diiwaangashan tahay koorsadan!', 'info');
      return;
    }
    const now = new Date().toISOString();
    const today = getTodayIsoDay();
    const prevDates = existing?.activityDates || [];
    const record: EnrolmentRecord = {
      id: enrolId,
      userId: currentUser.uid,
      courseId: course.id,
      courseTitle: course.title,
      completedLessonIds: existing?.completedLessonIds || [],
      progressPercent: existing?.progressPercent || 0,
      saved: existing?.saved || false,
      isEnrolled: true,
      certificateIssued: existing?.certificateIssued || false,
      lastPositionSeconds: existing?.lastPositionSeconds || {},
      watchSeconds: existing?.watchSeconds || 0,
      quizScores: existing?.quizScores || {},
      activityDates: prevDates.includes(today) ? prevDates : [...prevDates, today],
      enrolledAt: now,
      updatedAt: now,
    };
    setEnrolments((prev) => [record, ...prev.filter((e) => e.id !== enrolId)]);
    setCourses((prev) =>
      prev.map((c) =>
        c.id === course.id ? { ...c, studentsCount: c.studentsCount + 1 } : c
      )
    );
    if (auth.currentUser && currentUser.authProvider === 'firebase') {
      void saveEnrolmentToFirestore(record, !existing).catch(() => {});
    }
    pushNotification({
      userId: currentUser.uid,
      type: 'enrolment',
      title: `Waad ku biirtay: ${course.title}`,
      message: 'Bilow casharka ugu horreeya oo la soco horumarkaaga Bogga Ardayga.',
      courseId: course.id,
    });
    notify(`Hambalyo! Waad ku biirtay "${course.title}".`, 'success');
  };

  const handleToggleLessonComplete = (course: Course, lessonId: string) => {
    if (!currentUser) return;
    const enrolId = `${currentUser.uid}_${course.id}`;
    const existing = enrolments.find((e) => e.id === enrolId);
    if (!existing) return;

    const already = existing.completedLessonIds.includes(lessonId);
    const nextCompleted = already
      ? existing.completedLessonIds.filter((id) => id !== lessonId)
      : [...existing.completedLessonIds, lessonId];
    const total = Math.max(1, countCourseLessons(course));
    const progressPercent = Math.min(100, Math.round((nextCompleted.length / total) * 100));
    const today = getTodayIsoDay();
    const prevDates = existing.activityDates || [];
    const nextDates = prevDates.includes(today) ? prevDates : [...prevDates, today];
    const justCompleted = progressPercent >= 100 && !existing.certificateIssued;

    const certCode = justCompleted
      ? makeCertificateVerifyCode(currentUser.uid, course.id)
      : existing.certificateCode;
    const certId = justCompleted
      ? `cert-${currentUser.uid.slice(0, 8)}-${course.id.slice(-8)}`
      : existing.certificateId;
    const now = new Date().toISOString();

    const updated: EnrolmentRecord = {
      ...existing,
      completedLessonIds: nextCompleted,
      progressPercent,
      certificateIssued: progressPercent >= 100 || existing.certificateIssued,
      certificateId: certId,
      certificateCode: certCode,
      certificateIssuedAt: justCompleted ? now : existing.certificateIssuedAt,
      lastLessonId: lessonId,
      activityDates: nextDates,
      updatedAt: now,
    };

    setEnrolments((prev) => prev.map((e) => (e.id === enrolId ? updated : e)));
    if (auth.currentUser && currentUser.authProvider === 'firebase') {
      void saveEnrolmentToFirestore(updated, false).catch(() => {});
    }

    if (justCompleted && certId && certCode) {
      const cert: CertificateRecord = {
        id: certId,
        userId: currentUser.uid,
        studentName: currentUser.name,
        courseId: course.id,
        courseTitle: course.title,
        instructorName: course.instructorName,
        issuedAt: now,
        verifyCode: certCode,
      };
      setCertificates((prev) => [cert, ...prev.filter((c) => c.id !== cert.id)]);
      if (auth.currentUser && currentUser.authProvider === 'firebase') {
        void saveCertificateToFirestore(cert).catch(() => {});
      }
      pushNotification({
        userId: currentUser.uid,
        type: 'certificate',
        title: `Shahaado diyaar ah: ${course.title}`,
        message: `Hambalyo! Waad dhammaysay 100% koorsada. Hubintaada: ${certCode}.`,
        courseId: course.id,
      });
      notify('Hambalyo! Waad dhammaysay koorsada — shahaadadaadu way diyaar tahay!', 'success');
    } else {
      notify(
        already
          ? 'Calaamaddii dhammaystirka waa laga qaaday.'
          : 'Casharka waa la calaamadeeyay in la dhammeeyay.',
        'success'
      );
    }
  };

  const handleSaveLessonPosition = useCallback(
    (course: Course, lessonId: string, seconds: number) => {
      if (!currentUser) return;
      const enrolId = `${currentUser.uid}_${course.id}`;
      setEnrolments((prev) =>
        prev.map((e) => {
          if (e.id !== enrolId) return e;
          const updated: EnrolmentRecord = {
            ...e,
            lastLessonId: lessonId,
            lastPositionSeconds: {
              ...(e.lastPositionSeconds || {}),
              [lessonId]: Math.max(0, Math.floor(seconds)),
            },
            updatedAt: new Date().toISOString(),
          };
          if (auth.currentUser && currentUser.authProvider === 'firebase') {
            void saveEnrolmentToFirestore(updated, false).catch(() => {});
          }
          return updated;
        })
      );
    },
    [currentUser]
  );

  const handleAddWatchTime = useCallback(
    (course: Course, seconds: number) => {
      if (!currentUser || seconds <= 0) return;
      const enrolId = `${currentUser.uid}_${course.id}`;
      const today = getTodayIsoDay();
      setEnrolments((prev) =>
        prev.map((e) => {
          if (e.id !== enrolId) return e;
          const prevDates = e.activityDates || [];
          const updated: EnrolmentRecord = {
            ...e,
            watchSeconds: (e.watchSeconds || 0) + Math.round(seconds),
            activityDates: prevDates.includes(today) ? prevDates : [...prevDates, today],
            updatedAt: new Date().toISOString(),
          };
          if (auth.currentUser && currentUser.authProvider === 'firebase') {
            void saveEnrolmentToFirestore(updated, false).catch(() => {});
          }
          return updated;
        })
      );
    },
    [currentUser]
  );

  const handleQuizComplete = useCallback(
    (
      course: Course,
      sectionId: string,
      sectionTitle: string,
      scorePercent: number,
      passed: boolean
    ) => {
      if (!currentUser) return;
      const enrolId = `${currentUser.uid}_${course.id}`;
      const existing = enrolments.find((e) => e.id === enrolId);
      const today = getTodayIsoDay();
      const now = new Date().toISOString();

      if (existing) {
        const prevBest = existing.quizScores?.[sectionId] ?? 0;
        const best = Math.max(prevBest, scorePercent);
        const prevDates = existing.activityDates || [];
        const updated: EnrolmentRecord = {
          ...existing,
          quizScores: { ...(existing.quizScores || {}), [sectionId]: best },
          activityDates: prevDates.includes(today) ? prevDates : [...prevDates, today],
          updatedAt: now,
        };
        setEnrolments((prev) => prev.map((e) => (e.id === enrolId ? updated : e)));
        if (auth.currentUser && currentUser.authProvider === 'firebase') {
          void saveEnrolmentToFirestore(updated, false).catch(() => {});
        }
      }

      pushNotification({
        userId: currentUser.uid,
        type: 'quiz',
        title: passed ? `Imtixaan waad gudubtay (${scorePercent}%)` : `Natiijada imtixaanka: ${scorePercent}%`,
        message: `${sectionTitle} · ${course.title}`,
        courseId: course.id,
      });
      notify(
        passed
          ? `Hambalyo! Waad gudubtay imtixaanka (${scorePercent}%).`
          : `Waxaad heshay ${scorePercent}%. Waad dib u qaadan kartaa mar kasta.`,
        passed ? 'success' : 'info'
      );
    },
    [currentUser, enrolments, pushNotification, notify]
  );

  // Notifications handlers
  const handleMarkNotificationRead = useCallback(
    (id: string) => {
      if (!currentUser) return;
      setNotifications((prev) =>
        prev.map((n) => {
          if (n.id !== id) return n;
          if ((n.readBy || []).includes(currentUser.uid)) return n;
          const nextRead = [...(n.readBy || []), currentUser.uid];
          if (auth.currentUser && currentUser.authProvider === 'firebase') {
            void markNotificationReadInFirestore(id, nextRead).catch(() => {});
          }
          return { ...n, readBy: nextRead };
        })
      );
    },
    [currentUser]
  );

  const handleMarkAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => {
        if ((n.readBy || []).includes(currentUser.uid)) return n;
        const nextRead = [...(n.readBy || []), currentUser.uid];
        if (auth.currentUser && currentUser.authProvider === 'firebase') {
          void markNotificationReadInFirestore(n.id, nextRead).catch(() => {});
        }
        return { ...n, readBy: nextRead };
      })
    );
  }, [currentUser]);

  const handleSendAdminNotification = async (payload: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    courseId?: string;
  }) => {
    pushNotification(payload);
    notify('Ogeysiiska si guul leh ayaa loo diray!', 'success');
  };

  // Language switching & admin language CRUD
  const handleChangeLang = useCallback(
    (code: string) => {
      const target = languages.find((l) => l.code === code && l.active);
      if (!target) return;
      setUiLang(target.code);
      if (currentUser) {
        const updated: UserProfile = {
          ...currentUser,
          preferredLanguage: target.code,
          updatedAt: new Date().toISOString(),
        };
        setCurrentUser(updated);
        setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
        if (auth.currentUser && currentUser.authProvider === 'firebase') {
          void updateFirebaseUserProfile(updated.uid, {
            preferredLanguage: target.code,
          }).catch(() => {});
        }
      }
    },
    [languages, currentUser]
  );

  const handleSaveLanguage = async (lang: LanguageItem, isNew: boolean) => {
    setLanguages((prev) => {
      const exists = prev.some((l) => l.code === lang.code);
      if (isNew && !exists) return [...prev, lang];
      return prev.map((l) => (l.code === lang.code ? lang : l));
    });
    if (
      auth.currentUser &&
      currentUser?.role === 'admin' &&
      currentUser.authProvider === 'firebase'
    ) {
      try {
        await saveLanguageToFirestore(lang, isNew);
      } catch (err) {
        console.warn('Firestore language sync notice:', err);
      }
    }
    notify(
      isNew
        ? `Luqadda "${lang.nativeName}" waa lagu daray!`
        : `Luqadda "${lang.nativeName}" waa la cusboonaysiiyay!`,
      'success'
    );
  };

  const handleDeleteLanguage = async (code: string) => {
    if (code === 'so') {
      notify('Luqadda aasaasiga ah ee Soomaali lama tirtiri karo.', 'error');
      return;
    }
    const target = languages.find((l) => l.code === code);
    setLanguages((prev) => prev.filter((l) => l.code !== code));
    if (uiLang === code) setUiLang('so');
    if (
      auth.currentUser &&
      currentUser?.role === 'admin' &&
      currentUser.authProvider === 'firebase'
    ) {
      try {
        await deleteLanguageFromFirestore(code);
      } catch (err) {
        console.warn('Firestore delete language notice:', err);
      }
    }
    notify(`Luqadda "${target?.nativeName || code}" waa la tirtiray.`, 'info');
  };

  // Profile Update
  const handleUpdateProfile = async (updates: {
    name: string;
    phone: string;
    bio: string;
    preferredLanguage?: string;
  }) => {
    if (!currentUser) return;
    const updated: UserProfile = {
      ...currentUser,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
    if (
      updates.preferredLanguage &&
      languages.some((l) => l.code === updates.preferredLanguage && l.active)
    ) {
      setUiLang(updates.preferredLanguage);
    }
    if (auth.currentUser && currentUser.authProvider === 'firebase') {
      try {
        await updateFirebaseUserProfile(updated.uid, updates);
      } catch (err) {
        console.warn('Firestore profile update warning:', err);
      }
    }
    notify('Xogtaada si guul leh ayaa loo kaydiyay.', 'success');
  };

  // Contact Messages
  const handleSendMessage = async (
    payload: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    const msg: ContactMessage = {
      id: `msg-${Date.now()}`,
      ...payload,
      status: 'cusub',
      createdAt: now,
      updatedAt: now,
    };
    setMessages((prev) => [msg, ...prev]);
    await submitContactMessageToFirestore(msg);
    notify('Fariintaada si guul leh ayaa loo diray!', 'success');
  };

  const handleUpdateMessageStatus = async (id: string, status: MessageStatus) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status, updatedAt: new Date().toISOString() } : m
      )
    );
    if (
      auth.currentUser &&
      currentUser?.role === 'admin' &&
      currentUser.authProvider === 'firebase'
    ) {
      void updateMessageStatusInFirestore(id, status).catch(() => {});
    }
    notify('Xaaladda farriinta waa la cusboonaysiiyay.', 'info');
  };

  // Reviews: create, like, reply, edit, delete, admin hide/unhide
  const handleAddReview = async (courseId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    const newRev: CourseReview = {
      id: `rev-${Date.now()}`,
      courseId,
      userId: currentUser.uid,
      authorName: currentUser.name,
      authorRole: currentUser.role === 'admin' ? 'Maamule AqoonHub' : 'Arday AqoonHub',
      rating,
      comment,
      likes: [],
      replies: [],
      hidden: false,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [newRev, ...prev]);
    if (auth.currentUser && currentUser.authProvider === 'firebase') {
      void createReviewInFirestore(newRev).catch(() => {});
    }
    notify('Mahadsanid! Faalladaada waa la daabacay.', 'success');
  };

  const handleToggleLikeReview = (reviewId: string) => {
    if (!currentUser) return;
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId) return r;
        const curr = new Set(r.likes || []);
        if (curr.has(currentUser.uid)) curr.delete(currentUser.uid);
        else curr.add(currentUser.uid);
        const likes = Array.from(curr);
        if (auth.currentUser && currentUser.authProvider === 'firebase') {
          void updateReviewInFirestore(reviewId, { likes }).catch(() => {});
        }
        return { ...r, likes };
      })
    );
  };

  const handleReplyReview = async (reviewId: string, comment: string) => {
    if (!currentUser) return;
    const reply: ReviewReply = {
      id: `rep-${Date.now()}`,
      userId: currentUser.uid,
      authorName: currentUser.name,
      authorRole: currentUser.role === 'admin' ? 'Maamule' : 'Arday',
      comment,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId) return r;
        const replies = [...(r.replies || []), reply];
        if (auth.currentUser && currentUser.authProvider === 'firebase') {
          void updateReviewInFirestore(reviewId, { replies }).catch(() => {});
        }
        return { ...r, replies };
      })
    );
    notify('Jawaabtaada waa la daray.', 'success');
  };

  const handleEditReview = async (reviewId: string, rating: number, comment: string) => {
    const updatedAt = new Date().toISOString();
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, rating, comment, updatedAt } : r))
    );
    if (auth.currentUser && currentUser?.authProvider === 'firebase') {
      void updateReviewInFirestore(reviewId, { rating, comment }).catch(() => {});
    }
    notify('Faalladaada waa la cusboonaysiiyay.', 'success');
  };

  const handleDeleteReview = async (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    if (auth.currentUser && currentUser?.authProvider === 'firebase') {
      void deleteReviewFromFirestore(reviewId).catch(() => {});
    }
    notify('Faallada waa la tirtiray.', 'info');
  };

  const handleToggleHideReview = async (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId) return r;
        const hidden = !r.hidden;
        if (
          auth.currentUser &&
          currentUser?.role === 'admin' &&
          currentUser.authProvider === 'firebase'
        ) {
          void updateReviewInFirestore(reviewId, { hidden }).catch(() => {});
        }
        return { ...r, hidden };
      })
    );
    notify('Muuqaalka faallada waa la cusboonaysiiyay.', 'info');
  };

  // Admin Course CRUD
  const handleSaveCourse = async (course: Course, isNew: boolean) => {
    setCourses((prev) =>
      isNew ? [course, ...prev] : prev.map((c) => (c.id === course.id ? course : c))
    );
    if (
      auth.currentUser &&
      currentUser?.role === 'admin' &&
      currentUser.authProvider === 'firebase'
    ) {
      try {
        await saveCourseToFirestore(course, isNew);
      } catch (err) {
        console.warn('Firestore course sync notice:', err);
      }
    }
    if (isNew) {
      pushNotification({
        userId: 'all',
        type: 'course',
        title: `Koorso cusub: ${course.title}`,
        message: `${course.category} · ${course.level} · Macallinka: ${course.instructorName}`,
        courseId: course.id,
      });
    }
    notify(
      isNew
        ? `Koorsada "${course.title}" waa la daabacay!`
        : `Isbeddelka "${course.title}" waa la kaydiyay!`,
      'success'
    );
  };

  const handleDeleteCourse = async (courseId: string) => {
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (
      auth.currentUser &&
      currentUser?.role === 'admin' &&
      currentUser.authProvider === 'firebase'
    ) {
      try {
        await deleteCourseFromFirestore(courseId);
      } catch (err) {
        console.warn('Firestore delete notice:', err);
      }
    }
    notify(`Koorsada "${target?.title || ''}" waa la tirtiray.`, 'info');
  };

  // Email queue placeholder helper (no real emails sent)
  const queuePlaceholderEmail = useCallback(
    (payload: Omit<EmailQueueItem, 'id' | 'status' | 'createdAt'>) => {
      const item: EmailQueueItem = {
        id: `em-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...payload,
        status: 'queued_placeholder',
        createdAt: new Date().toISOString(),
      };
      setEmailQueue((prev) => [item, ...prev]);
      void enqueueEmailToFirestore(item).catch(() => {});
    },
    []
  );

  // Password reset handler
  const handleResetPassword = async (email: string) => {
    const res = await requestPasswordReset(email);
    queuePlaceholderEmail({
      toEmail: email,
      toName: email.split('@')[0],
      template: 'password_reset',
      subject: 'Dib-u-dejinta furaha sirta ah — AqoonHub',
      previewBody: res.message,
      note: 'placeholder — connect provider later',
    });
    return { ok: res.ok, message: res.message };
  };

  // Extended Profile Settings handler (photo preview + email prefs)
  const handleSaveFullProfile = async (updates: {
    name: string;
    phone: string;
    bio: string;
    photoURL?: string;
    preferredLanguage: string;
    emailPreferences: EmailPreferences;
  }) => {
    if (!currentUser) return;
    const updated: UserProfile = {
      ...currentUser,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
    if (languages.some((l) => l.code === updates.preferredLanguage && l.active)) {
      setUiLang(updates.preferredLanguage);
    }
    if (auth.currentUser && currentUser.authProvider === 'firebase') {
      try {
        await updateFirebaseUserProfile(updated.uid, updates);
      } catch (err) {
        console.warn('Firestore full profile update notice:', err);
      }
    }
    notify('Dejinta koontadaada waa la kaydiyay!', 'success');
  };

  // Cart & Demo Checkout Handlers (NO real payment)
  const handleAddCourseToCart = useCallback(
    (course: Course) => {
      setCart((prev) => {
        if (prev.some((i) => i.id === course.id && i.kind === 'course')) {
          notify('Koorsadan mar hore ayay ku jirtaa gaadhiga.', 'info');
          return prev;
        }
        notify(`"${course.title}" waa lagu daray gaadhiga.`, 'success');
        return [
          ...prev,
          {
            id: course.id,
            kind: 'course',
            title: course.title,
            price: course.price,
            originalPrice: course.originalPrice,
            courseIds: [course.id],
          },
        ];
      });
    },
    [notify]
  );

  const handleAddBundleToCart = useCallback(
    (bundle: CourseBundle) => {
      setCart((prev) => {
        if (prev.some((i) => i.id === bundle.id && i.kind === 'bundle')) {
          notify('Xirmadan mar hore ayay ku jirtaa gaadhiga.', 'info');
          navigateTo('checkout');
          return prev;
        }
        notify(`Xirmada "${bundle.title}" waa lagu daray gaadhiga.`, 'success');
        return [
          ...prev,
          {
            id: bundle.id,
            kind: 'bundle',
            title: bundle.title,
            price: bundle.price,
            originalPrice: bundle.originalPrice,
            courseIds: bundle.courseIds,
          },
        ];
      });
      navigateTo('checkout');
    },
    [notify, navigateTo]
  );

  const handleRemoveFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleCompleteOrder = async (payload: {
    items: CartItem[];
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    total: number;
    paymentMethod: PaymentMethod;
    phoneNumber?: string;
    simulateFailure: boolean;
  }): Promise<OrderRecord> => {
    const now = new Date().toISOString();
    const orderId = `ord-${Date.now()}`;
    const receiptCode = `AH-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const userId = currentUser?.uid || 'guest';
    const userName = currentUser?.name || 'Marti AqoonHub';
    const userEmail = currentUser?.email || 'guest@aqoonhub.so';

    const record: OrderRecord = {
      id: orderId,
      userId,
      userName,
      userEmail,
      items: payload.items,
      subtotal: payload.subtotal,
      discountAmount: payload.discountAmount,
      couponCode: payload.couponCode,
      total: payload.total,
      paymentMethod: payload.paymentMethod,
      phoneNumber: payload.phoneNumber,
      status: payload.simulateFailure ? 'failed_demo' : 'completed_demo',
      receiptCode,
      isDemo: true,
      failureReason: payload.simulateFailure
        ? 'Tijaabo fashil ah — lacag dhab ah lama qaadin. Fadlan mar kale isku day.'
        : undefined,
      createdAt: now,
    };

    setOrders((prev) => [record, ...prev]);
    if (auth.currentUser && currentUser?.authProvider === 'firebase') {
      void saveOrderToFirestore(record).catch(() => {});
    }

    if (!payload.simulateFailure) {
      if (payload.couponCode) {
        const match = coupons.find((c) => c.code.toUpperCase() === payload.couponCode!.toUpperCase());
        if (match) {
          const updatedCoupon = { ...match, usedCount: (match.usedCount || 0) + 1 };
          setCoupons((prev) => prev.map((c) => (c.id === match.id ? updatedCoupon : c)));
          if (auth.currentUser && currentUser?.role === 'admin') {
            void saveCouponToFirestore(updatedCoupon, false).catch(() => {});
          }
        }
      }

      // Activate enrolments for all included courses
      if (currentUser) {
        const allCourseIds = Array.from(new Set(payload.items.flatMap((i) => i.courseIds)));
        const today = getTodayIsoDay();
        const toAdd: EnrolmentRecord[] = [];
        allCourseIds.forEach((cid) => {
          const course = courses.find((c) => c.id === cid);
          if (!course) return;
          const enrolId = `${currentUser.uid}_${cid}`;
          const existing = enrolments.find((e) => e.id === enrolId);
          if (existing && existing.isEnrolled !== false) return;
          const prevDates = existing?.activityDates || [];
          const rec: EnrolmentRecord = {
            id: enrolId,
            userId: currentUser.uid,
            courseId: cid,
            courseTitle: course.title,
            completedLessonIds: existing?.completedLessonIds || [],
            progressPercent: existing?.progressPercent || 0,
            saved: existing?.saved || false,
            isEnrolled: true,
            certificateIssued: existing?.certificateIssued || false,
            lastPositionSeconds: existing?.lastPositionSeconds || {},
            watchSeconds: existing?.watchSeconds || 0,
            quizScores: existing?.quizScores || {},
            activityDates: prevDates.includes(today) ? prevDates : [...prevDates, today],
            enrolledAt: now,
            updatedAt: now,
          };
          toAdd.push(rec);
          if (auth.currentUser && currentUser.authProvider === 'firebase') {
            void saveEnrolmentToFirestore(rec, !existing).catch(() => {});
          }
        });
        if (toAdd.length > 0) {
          setEnrolments((prev) => {
            const ids = new Set(toAdd.map((r) => r.id));
            return [...toAdd, ...prev.filter((e) => !ids.has(e.id))];
          });
        }

        const prefs = { ...DEFAULT_EMAIL_PREFERENCES, ...(currentUser.emailPreferences || {}) };
        if (prefs.enrolment) {
          queuePlaceholderEmail({
            toEmail: userEmail,
            toName: userName,
            template: 'enrolment',
            subject: `Xaqiijinta dalabka tijaabada: ${receiptCode}`,
            previewBody: `Waad ku guulaysatay tijaabada lacag bixinta ($${payload.total.toFixed(2)}). Koorsooyinkaagu hadda way kuu furan yihiin.`,
            note: 'placeholder — connect provider later',
          });
        }
      }
      setCart([]);
    }

    return record;
  };

  // Instructors & Blog navigation helpers
  const handleSelectInstructor = useCallback((id: string | null) => {
    setSelectedInstructorId(id);
    if (id) {
      setRoute('instructor-detail');
      window.location.hash = `#/macallin/${encodeURIComponent(id)}`;
    } else {
      setRoute('instructors');
      window.location.hash = ROUTE_TO_HASH.instructors;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenInstructorByName = useCallback(
    (instructorName: string) => {
      const normalized = instructorName.trim().toLowerCase();
      const found = instructors.find((i) => i.name.trim().toLowerCase() === normalized);
      if (found) {
        handleSelectInstructor(found.id);
      } else {
        handleSelectInstructor(null);
      }
    },
    [instructors, handleSelectInstructor]
  );

  const handleSelectPost = useCallback((id: string | null) => {
    setSelectedPostId(id);
    if (id) {
      setRoute('blog-detail');
      window.location.hash = `#/maqaal/${encodeURIComponent(id)}`;
    } else {
      setRoute('blog');
      window.location.hash = ROUTE_TO_HASH.blog;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Live class RSVP
  const handleToggleLiveRsvp = (sessionId: string) => {
    if (!currentUser) {
      notify('Fadlan gal koontadaada si aad boos ugu qabsato.', 'info');
      navigateTo('auth');
      return;
    }
    const target = liveSessions.find((s) => s.id === sessionId);
    if (!target) return;
    const joined = target.rsvpUserIds.includes(currentUser.uid);
    const nextIds = joined
      ? target.rsvpUserIds.filter((uid) => uid !== currentUser.uid)
      : [...target.rsvpUserIds, currentUser.uid];
    setLiveSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, rsvpUserIds: nextIds } : s))
    );
    if (auth.currentUser && currentUser.authProvider === 'firebase') {
      void updateLiveSessionRsvpInFirestore(sessionId, nextIds).catch(() => {});
    }
    if (!joined) {
      const prefs = { ...DEFAULT_EMAIL_PREFERENCES, ...(currentUser.emailPreferences || {}) };
      if (prefs.liveClassReminder) {
        queuePlaceholderEmail({
          toEmail: currentUser.email,
          toName: currentUser.name,
          template: 'live_class',
          subject: `Xusuusin fasal toos ah: ${target.title}`,
          previewBody: `Waxaad boos ka qabsatay "${target.title}". Link placeholder: ${target.meetingLinkPlaceholder}`,
          note: 'placeholder — connect provider later',
        });
      }
      notify('Booskaaga waa la xaqiijiyay!', 'success');
    } else {
      notify('Booskii fasalka waad ka noqotay.', 'info');
    }
  };

  // Admin Content CRUD handlers
  const handleSaveInstructor = async (inst: InstructorProfile, isNew: boolean) => {
    setInstructors((prev) =>
      isNew ? [inst, ...prev] : prev.map((i) => (i.id === inst.id ? inst : i))
    );
    if (auth.currentUser && currentUser?.role === 'admin') {
      void saveInstructorToFirestore(inst, isNew).catch(() => {});
    }
    notify(isNew ? 'Macallin cusub waa lagu daray.' : 'Macallinka waa la cusboonaysiiyay.', 'success');
  };

  const handleDeleteInstructor = async (id: string) => {
    setInstructors((prev) => prev.filter((i) => i.id !== id));
    if (auth.currentUser && currentUser?.role === 'admin') {
      void deleteDocFromFirestore('instructors', id).catch(() => {});
    }
    notify('Macallinka waa la tirtiray.', 'info');
  };

  const handleSavePost = async (post: BlogPost, isNew: boolean) => {
    setPosts((prev) =>
      isNew ? [post, ...prev] : prev.map((p) => (p.id === post.id ? post : p))
    );
    if (auth.currentUser && currentUser?.role === 'admin') {
      void savePostToFirestore(post, isNew).catch(() => {});
    }
    notify(isNew ? 'Maqaalka waa la daabacay.' : 'Maqaalka waa la cusboonaysiiyay.', 'success');
  };

  const handleDeletePost = async (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (auth.currentUser && currentUser?.role === 'admin') {
      void deleteDocFromFirestore('posts', id).catch(() => {});
    }
    notify('Maqaalka waa la tirtiray.', 'info');
  };

  const handleSaveBundle = async (bundle: CourseBundle, isNew: boolean) => {
    setBundles((prev) =>
      isNew ? [bundle, ...prev] : prev.map((b) => (b.id === bundle.id ? bundle : b))
    );
    if (auth.currentUser && currentUser?.role === 'admin') {
      void saveBundleToFirestore(bundle, isNew).catch(() => {});
    }
    notify(isNew ? 'Xirmo cusub waa la abuuray.' : 'Xirmada waa la cusboonaysiiyay.', 'success');
  };

  const handleDeleteBundle = async (id: string) => {
    setBundles((prev) => prev.filter((b) => b.id !== id));
    if (auth.currentUser && currentUser?.role === 'admin') {
      void deleteDocFromFirestore('bundles', id).catch(() => {});
    }
    notify('Xirmada waa la tirtiray.', 'info');
  };

  const handleSaveCoupon = async (coupon: CouponCode, isNew: boolean) => {
    setCoupons((prev) =>
      isNew ? [coupon, ...prev] : prev.map((c) => (c.id === coupon.id ? coupon : c))
    );
    if (auth.currentUser && currentUser?.role === 'admin') {
      void saveCouponToFirestore(coupon, isNew).catch(() => {});
    }
    notify(isNew ? 'Kuuboon cusub waa la abuuray.' : 'Kuuboonka waa la cusboonaysiiyay.', 'success');
  };

  const handleDeleteCoupon = async (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    if (auth.currentUser && currentUser?.role === 'admin') {
      void deleteDocFromFirestore('coupons', id).catch(() => {});
    }
    notify('Kuuboonka waa la tirtiray.', 'info');
  };

  const handleSaveLiveSession = async (session: LiveSession, isNew: boolean) => {
    setLiveSessions((prev) =>
      isNew ? [session, ...prev] : prev.map((s) => (s.id === session.id ? session : s))
    );
    if (auth.currentUser && currentUser?.role === 'admin') {
      void saveLiveSessionToFirestore(session, isNew).catch(() => {});
    }
    notify(isNew ? 'Fasal toos ah waa la qorsheeyay.' : 'Fasalka waa la cusboonaysiiyay.', 'success');
  };

  const handleDeleteLiveSession = async (id: string) => {
    setLiveSessions((prev) => prev.filter((s) => s.id !== id));
    if (auth.currentUser && currentUser?.role === 'admin') {
      void deleteDocFromFirestore('liveSessions', id).catch(() => {});
    }
    notify('Fasalka tooska ah waa la tirtiray.', 'info');
  };

  // Derived helpers
  const savedCourseIds = currentUser
    ? enrolments
        .filter((e) => e.userId === currentUser.uid && e.saved)
        .map((e) => e.courseId)
    : [];

  const visibleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications
      .filter((n) => n.userId === 'all' || n.userId === currentUser.uid)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [notifications, currentUser]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const relatedCourses = activeCourse
    ? courses
        .filter((c) => c.id !== activeCourse.id && c.category === activeCourse.category)
        .slice(0, 3)
    : [];

  const activeEnrolment =
    currentUser && activeCourse
      ? enrolments.find(
          (e) => e.userId === currentUser.uid && e.courseId === activeCourse.id
        )
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBF4] dark:bg-[#0A130F] text-[#171D19] dark:text-[#ECF4EF] transition-colors pb-16 md:pb-0">
      <Header
        currentPage={route}
        user={currentUser}
        courses={courses}
        languages={languages}
        activeLang={uiLang}
        isDark={isDark}
        notifications={visibleNotifications}
        recentSearches={recentSearches}
        wishlistCount={savedCourseIds.length}
        cartCount={cart.length}
        t={t}
        onChangeLang={handleChangeLang}
        onToggleDark={handleToggleDark}
        onNavigate={navigateTo}
        onOpenCourse={openCourse}
        onSearchSubmit={handleSearchFromHeader}
        onSelectCategory={handleSelectCategory}
        onClearRecentSearches={handleClearRecentSearches}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onOpenWishlist={handleOpenWishlist}
        onLogout={handleLogout}
      />

      <main id="main-content" className="flex-1">
        <div key={route} className="animate-page-in">
        {route === 'home' && (
          <HomePage
            courses={courses}
            languagesList={languages}
            t={t}
            savedCourseIds={savedCourseIds}
            user={currentUser}
            enrolments={enrolments}
            reviews={reviews}
            onToggleSave={handleToggleSave}
            onOpenCourse={openCourse}
            onResumeCourse={handleResumeCourseFromHome}
            onNavigate={navigateTo}
            onOpenAuthSignup={openAuthSignup}
            onSearchCourses={handleSearchFromHeader}
            onSelectCategory={handleSelectCategory}
            onOpenInstructor={handleOpenInstructorByName}
            onAddToCart={handleAddCourseToCart}
            onNotify={notify}
          />
        )}

        {route === 'courses' && (
          <CoursesPage
            courses={courses}
            languagesList={languages}
            t={t}
            initialSearch={catalogSearch}
            initialCategory={catalogCategory}
            savedCourseIds={savedCourseIds}
            reviews={reviews}
            recentSearches={recentSearches}
            onRecordSearch={handleRecordSearch}
            onToggleSave={handleToggleSave}
            onOpenCourse={openCourse}
            onOpenInstructor={handleOpenInstructorByName}
            onAddToCart={handleAddCourseToCart}
          />
        )}

        {route === 'course-detail' && activeCourse && (
          <CourseDetailPage
            course={activeCourse}
            relatedCourses={relatedCourses.length > 0 ? relatedCourses : courses.slice(0, 3)}
            reviews={reviews.filter((r) => r.courseId === activeCourse.id)}
            languagesList={languages}
            t={t}
            user={currentUser}
            enrolment={activeEnrolment}
            certificates={certificates}
            isSaved={savedCourseIds.includes(activeCourse.id)}
            autoOpenLessonId={pendingResumeLessonId}
            onClearAutoOpen={() => setPendingResumeLessonId(null)}
            onBack={() => navigateTo('courses')}
            onOpenCourse={openCourse}
            onEnrol={handleEnrol}
            onToggleSave={handleToggleSave}
            onToggleLessonComplete={handleToggleLessonComplete}
            onSaveLessonPosition={handleSaveLessonPosition}
            onAddWatchTime={handleAddWatchTime}
            onQuizComplete={handleQuizComplete}
            onEnsureCertificate={handleEnsureCertificate}
            onAddReview={handleAddReview}
            onToggleLikeReview={handleToggleLikeReview}
            onReplyReview={handleReplyReview}
            onEditReview={handleEditReview}
            onDeleteReview={handleDeleteReview}
            onToggleHideReview={handleToggleHideReview}
            onGoToAuth={() => navigateTo('auth')}
            onGoToDashboard={() =>
              navigateTo(
                currentUser?.role === 'admin' ? 'admin-dashboard' : 'student-dashboard'
              )
            }
            onOpenInstructor={handleOpenInstructorByName}
            onAddToCart={handleAddCourseToCart}
          />
        )}

        {route === 'about' && (
          <AboutPage coursesCount={courses.length} onNavigate={navigateTo} />
        )}

        {route === 'contact' && <ContactPage onSendMessage={handleSendMessage} />}

        {route === 'checkout' && (
          <CheckoutPage
            cart={cart}
            coupons={coupons}
            user={currentUser}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onCompleteOrder={handleCompleteOrder}
            onNavigate={navigateTo}
            onNotify={notify}
          />
        )}

        {route === 'bundles' && (
          <BundlesPage
            bundles={bundles}
            courses={courses}
            onAddBundleToCart={handleAddBundleToCart}
            onOpenCourse={openCourse}
          />
        )}

        {route === 'live-classes' && (
          <LiveClassesPage
            sessions={liveSessions}
            user={currentUser}
            onToggleRsvp={handleToggleLiveRsvp}
            onOpenCourse={openCourse}
            onRequireAuth={() => navigateTo('auth')}
            onNotify={notify}
          />
        )}

        {(route === 'instructors' || route === 'instructor-detail') && (
          <InstructorsPage
            instructors={instructors}
            courses={courses}
            languagesList={languages}
            selectedInstructorId={route === 'instructor-detail' ? selectedInstructorId : null}
            onSelectInstructor={handleSelectInstructor}
            onOpenCourse={openCourse}
          />
        )}

        {(route === 'blog' || route === 'blog-detail') && (
          <BlogPage
            posts={posts}
            selectedPostId={route === 'blog-detail' ? selectedPostId : null}
            onSelectPost={handleSelectPost}
          />
        )}

        {route === 'faq' && <FaqPage onNavigate={navigateTo} />}

        {route === 'privacy' && <LegalPage mode="privacy" onNavigate={navigateTo} />}

        {route === 'terms' && <LegalPage mode="terms" onNavigate={navigateTo} />}

        {route === 'profile' && currentUser && (
          <ProfileSettingsPage
            user={currentUser}
            languages={languages}
            onSaveProfile={handleSaveFullProfile}
            onNotify={notify}
          />
        )}

        {route === 'profile' && !currentUser && (
          <AuthPage
            onLocalLogin={handleLocalLogin}
            onLocalSignup={handleLocalSignup}
            onGoogleLogin={handleGoogleLogin}
            onResetPassword={handleResetPassword}
          />
        )}

        {route === 'not-found' && <NotFoundPage onNavigate={navigateTo} />}

        {route === 'auth' && (
          <AuthPage
            initialMode={authInitialMode}
            onLocalLogin={handleLocalLogin}
            onLocalSignup={handleLocalSignup}
            onGoogleLogin={handleGoogleLogin}
            onResetPassword={handleResetPassword}
          />
        )}

        {route === 'student-dashboard' && currentUser && (
          <StudentDashboard
            user={currentUser}
            courses={courses}
            enrolments={enrolments}
            languagesList={languages}
            activeLang={uiLang}
            initialTab={studentInitialTab}
            certificates={certificates}
            notifications={visibleNotifications}
            reviews={reviews}
            orders={orders}
            liveSessions={liveSessions}
            t={t}
            onChangeLang={handleChangeLang}
            onOpenCourse={openCourse}
            onEnrol={handleEnrol}
            onToggleSave={handleToggleSave}
            onToggleLessonComplete={handleToggleLessonComplete}
            onSaveLessonPosition={handleSaveLessonPosition}
            onAddWatchTime={handleAddWatchTime}
            onQuizComplete={handleQuizComplete}
            onEnsureCertificate={handleEnsureCertificate}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            onUpdateProfile={handleUpdateProfile}
            onNavigate={navigateTo}
          />
        )}

        {route === 'student-dashboard' && !currentUser && (
          <AuthPage
            onLocalLogin={handleLocalLogin}
            onLocalSignup={handleLocalSignup}
            onGoogleLogin={handleGoogleLogin}
            onResetPassword={handleResetPassword}
          />
        )}

        {route === 'admin-dashboard' && currentUser?.role === 'admin' && (
          <AdminDashboard
            user={currentUser}
            courses={courses}
            students={users}
            messages={messages}
            languages={languages}
            certificates={certificates}
            reviews={reviews}
            notifications={notifications}
            enrolments={enrolments}
            orders={orders}
            instructors={instructors}
            posts={posts}
            bundles={bundles}
            coupons={coupons}
            liveSessions={liveSessions}
            emailQueue={emailQueue}
            t={t}
            onSaveCourse={handleSaveCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateMessageStatus={handleUpdateMessageStatus}
            onSaveLanguage={handleSaveLanguage}
            onDeleteLanguage={handleDeleteLanguage}
            onToggleHideReview={handleToggleHideReview}
            onDeleteReview={handleDeleteReview}
            onSendNotification={handleSendAdminNotification}
            onSaveInstructor={handleSaveInstructor}
            onDeleteInstructor={handleDeleteInstructor}
            onSavePost={handleSavePost}
            onDeletePost={handleDeletePost}
            onSaveBundle={handleSaveBundle}
            onDeleteBundle={handleDeleteBundle}
            onSaveCoupon={handleSaveCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            onSaveLiveSession={handleSaveLiveSession}
            onDeleteLiveSession={handleDeleteLiveSession}
            onOpenCoursePublic={openCourse}
            onNotify={notify}
          />
        )}

        {route === 'admin-dashboard' && currentUser?.role !== 'admin' && (
          <AuthPage
            onLocalLogin={handleLocalLogin}
            onLocalSignup={handleLocalSignup}
            onGoogleLogin={handleGoogleLogin}
            onResetPassword={handleResetPassword}
          />
        )}
        </div>
      </main>

      <Footer
        t={t}
        onNavigate={navigateTo}
        onSelectCategory={handleSelectCategory}
        onNotify={notify}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AqoonHubApp />
    </ErrorBoundary>
  );
}
