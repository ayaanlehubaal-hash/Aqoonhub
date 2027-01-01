/**
 * ============================================================================
 * AqoonHub — Firebase & LocalStorage Hybrid Data Layer
 * ============================================================================
 *
 * HAGITAANKA DEJINTA FIREBASE (FIREBASE SETUP README):
 * 1. Tag Firebase Console (https://console.firebase.google.com) -> abuur project.
 * 2. Daar (Enable) adeegyada:
 *    - Authentication -> Google Sign-in (si ammaan ah oo toos ah)
 *      (Haddii aad u baahato Email/Password, si gacan ah uga daar Firebase Console).
 *    - Cloud Firestore -> Database (aqoonhub collections).
 *    - Storage -> Kaydinta sawirrada & fiidiyowyada koorsada (markaad diyaariso).
 * 3. AI Studio waxa uu si otomaatig ah u buuxiyay `firebase-applet-config.json`.
 *    Haddii aad rabto inaad ku xirto project kale oo adiga kuu gaar ah, ku beddel
 *    qiyamka `firebase-applet-config.json` oo geli xogtaada:
 *      {
 *        apiKey: "YOUR_API_KEY",
 *        authDomain: "YOUR_PROJECT.firebaseapp.com",
 *        projectId: "YOUR_PROJECT_ID",
 *        firestoreDatabaseId: "YOUR_DATABASE_ID",
 *        storageBucket: "YOUR_PROJECT.firebasestorage.app",
 *        messagingSenderId: "...",
 *        appId: "..."
 *      }
 *
 * QAAB-DHISMEEDKA XOGTA FIRESTORE (DATA MODEL):
 * - /courses/{courseId}      : Koorsooyinka (levels[] -> sections[] -> lessons[])
 * - /users/{userId}          : Xogta ardayga & maamulaha (PII gaar u ilaalsan)
 * - /admins/{userId}         : Calaamadaha maamulayaasha la oggol yahay
 * - /enrolments/{id}         : Diiwaangelinta ardayga, horumarka, & shahaadooyinka
 * - /messages/{messageId}    : Farriimaha bogga xiriirka (maamulaha kaliya ayaa akhriya)
 * - /reviews/{reviewId}      : Faallooyinka koorsooyinka
 *
 * Nidaamkan wuxuu si toos ah ugu xiran yahay Firestore marka uu qofku ku soo galo
 * Google Sign-in, isla markaana wuxuu hayaa kayd `localStorage` ah si app-ku
 * isla markiiba u shaqeeyo xitaa ka hor gelitaanka.
 * ============================================================================
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AnalyticsSnapshot,
  BlogPost,
  CertificateRecord,
  ContactMessage,
  Course,
  CourseBundle,
  CourseReview,
  CouponCode,
  EmailPreferences,
  EmailQueueItem,
  EnrolmentRecord,
  InstructorProfile,
  LanguageItem,
  LiveSession,
  NotificationItem,
  OrderRecord,
  UserProfile,
} from './types';

// Placeholder check: true when a real project config is loaded from firebase-applet-config.json
export const isFirebaseConfigured = Boolean(
  firebaseConfig &&
    firebaseConfig.projectId &&
    firebaseConfig.apiKey &&
    firebaseConfig.firestoreDatabaseId
);

// Initialize Firebase App, Auth, Firestore (explicit databaseId REQUIRED), and Storage
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(
  app,
  { experimentalForceLongPolling: true },
  firebaseConfig.firestoreDatabaseId
);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Bootstrapped runtime admin email (enforced identically in firestore.rules)
export const BOOTSTRAPPED_ADMIN_EMAIL = 'ayaanlehubaal@gmail.com';

// Structured Firestore Error Handling (required by security diagnostics)
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity check (runs once on boot)
export async function testConnection(): Promise<boolean> {
  if (!isFirebaseConfigured) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    // permission-denied / not-found means Cloud Firestore responded over the network
    if (code === 'permission-denied' || code === 'not-found') {
      return true;
    }
    if (
      code !== 'unavailable' &&
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return false;
      }
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

// LocalStorage Keys
export const STORAGE_KEYS = {
  courses: 'aqoonhub_courses_v1',
  users: 'aqoonhub_users_v1',
  enrolments: 'aqoonhub_enrolments_v1',
  messages: 'aqoonhub_messages_v1',
  reviews: 'aqoonhub_reviews_v1',
  languages: 'aqoonhub_languages_v1',
  uiLang: 'aqoonhub_ui_lang_v1',
  certificates: 'aqoonhub_certificates_v1',
  notifications: 'aqoonhub_notifications_v1',
  recentSearches: 'aqoonhub_recent_searches_v1',
  theme: 'aqoonhub_theme_v1',
  sessionUser: 'aqoonhub_session_user_v1',
  cart: 'aqoonhub_cart_v1',
  orders: 'aqoonhub_orders_v1',
  instructors: 'aqoonhub_instructors_v1',
  posts: 'aqoonhub_posts_v1',
  bundles: 'aqoonhub_bundles_v1',
  coupons: 'aqoonhub_coupons_v1',
  liveSessions: 'aqoonhub_live_sessions_v1',
  emailQueue: 'aqoonhub_email_queue_v1',
  analytics: 'aqoonhub_analytics_v1',
} as const;

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

// Subscribe to Firebase Auth changes
export function subscribeToAuth(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export function getAuthErrorCode(err: unknown): string {
  return typeof err === 'object' && err !== null && 'code' in err
    ? String((err as { code?: unknown }).code || '')
    : '';
}

export function isExpectedAuthError(err: unknown): boolean {
  const code = getAuthErrorCode(err);
  return (
    code === 'auth/network-request-failed' ||
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/popup-blocked'
  );
}

export function getAuthErrorMessage(err: unknown): string {
  const code = getAuthErrorCode(err);
  switch (code) {
    case 'auth/popup-blocked':
      return 'Browser-ku wuxuu xannibay daaqadda Google (popup). Fadlan oggolow popups oo mar kale isku day.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Daaqadda galitaanka Google waa la xiray ka hor intaan la dhammaystirin. Fadlan mar kale isku day.';
    case 'auth/unauthorized-domain':
      return 'Domain-kan weli laguma darin Authorized Domains ee Firebase Console (Authentication -> Settings).';
    case 'auth/network-request-failed':
      return 'Xiriirka Google/Firebase Auth waa la gaari waayay. Fadlan hubi internetkaaga, jooji ad-blocker ama VPN haddii uu xannibayo Google, oo mar kale isku day.';
    case 'auth/internal-error':
      return 'Cilad ku-meel-gaar ah ayaa ka dhacday adeegga Google Sign-In. Fadlan oggolow popups/cookies ama mar kale isku day.';
    default:
      return 'Galitaanka Google wuu fashilmay ama waa la joojiyay. Fadlan isku day mar kale.';
  }
}

export async function signInWithGooglePopup(): Promise<FirebaseUser> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const offlineErr = new Error('Network unavailable') as Error & { code: string };
    offlineErr.code = 'auth/network-request-failed';
    throw offlineErr;
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    console.warn('Firebase signOut notice:', err);
  }
}

export async function requestPasswordReset(
  email: string
): Promise<{ ok: boolean; source: 'firebase' | 'demo'; message: string }> {
  const cleaned = email.trim().toLowerCase();
  if (!isFirebaseConfigured) {
    return {
      ok: true,
      source: 'demo',
      message: `Haddii koonto la xiriirta ${cleaned} ay jirto, fariin dib-u-dejin fure ah ayaa loo diray (habka tijaabada).`,
    };
  }
  try {
    await sendPasswordResetEmail(auth, cleaned);
    return {
      ok: true,
      source: 'firebase',
      message: `Linkiga dib-u-dejinta furaha sirta ah waxaa loo diray ${cleaned}. Fadlan hubi Inbox-kaaga ama Spam.`,
    };
  } catch (err) {
    console.warn('Password reset fallback to demo notice:', err);
    return {
      ok: true,
      source: 'demo',
      message: `Tijaabo: Codsiga dib-u-dejinta furaha ee ${cleaned} waa la diiwaangeliyay (email dhab ah lama dirin marka provider-ka aan la daaraynin).`,
    };
  }
}

// Convert ISO/Firestore timestamp safely to ISO string
function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

// Check if current Firebase user is admin
export async function checkIsFirebaseAdmin(fbUser: FirebaseUser | null): Promise<boolean> {
  if (!fbUser) return false;
  if (fbUser.emailVerified && fbUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const marker = await getDoc(doc(db, 'admins', fbUser.uid));
    return marker.exists();
  } catch {
    return false;
  }
}

// Deduplicate concurrent profile sync calls (prevents onAuthStateChanged + handleGoogleLogin racing into a second setDoc!)
const inFlightProfileSync = new Map<string, Promise<UserProfile>>();

function mapUserDocToProfile(
  fbUser: FirebaseUser,
  data: Record<string, unknown>,
  isAdmin: boolean
): UserProfile {
  return {
    uid: fbUser.uid,
    name: String(data.name || fbUser.displayName || 'Arday AqoonHub'),
    email: String(data.email || fbUser.email || ''),
    role: isAdmin ? 'admin' : data.role === 'admin' ? 'admin' : 'student',
    phone: typeof data.phone === 'string' ? data.phone : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : fbUser.photoURL || '',
    preferredLanguage:
      typeof data.preferredLanguage === 'string' ? data.preferredLanguage : undefined,
    emailPreferences:
      typeof data.emailPreferences === 'object' && data.emailPreferences !== null
        ? (data.emailPreferences as EmailPreferences)
        : undefined,
    authProvider: 'firebase',
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

// Ensure/fetch user profile in Firestore
export async function syncFirebaseUserProfile(fbUser: FirebaseUser): Promise<UserProfile> {
  const existingTask = inFlightProfileSync.get(fbUser.uid);
  if (existingTask) return existingTask;

  const task = (async (): Promise<UserProfile> => {
    const path = `users/${fbUser.uid}`;
    // Ensure auth state is still active and ID token is ready before Firestore read
    if (!auth.currentUser || auth.currentUser.uid !== fbUser.uid) {
      throw new Error('AUTH_SESSION_ENDED');
    }
    try {
      await fbUser.getIdToken();
    } catch {
      // Ignore transient token refresh issues; Firestore check below handles validity
    }
    if (!auth.currentUser || auth.currentUser.uid !== fbUser.uid) {
      throw new Error('AUTH_SESSION_ENDED');
    }

    const isAdmin = await checkIsFirebaseAdmin(fbUser);
    const ref = doc(db, 'users', fbUser.uid);

    let snap;
    try {
      snap = await getDoc(ref);
    } catch (error) {
      // If user signed out mid-flight, don't report a bogus permission error
      if (!auth.currentUser || auth.currentUser.uid !== fbUser.uid) {
        throw new Error('AUTH_SESSION_ENDED');
      }
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (snap.exists()) {
      return mapUserDocToProfile(fbUser, snap.data() as Record<string, unknown>, isAdmin);
    }

    const rawName = (fbUser.displayName || '').trim();
    const safeName = rawName.length >= 2 ? rawName.slice(0, 120) : 'Arday AqoonHub';
    const rawEmail = (fbUser.email || '').trim();
    const safeEmail = rawEmail.length >= 5 ? rawEmail.slice(0, 200) : `${fbUser.uid}@aqoonhub.local`;

    const newProfilePayload = {
      uid: fbUser.uid,
      name: safeName,
      email: safeEmail,
      role: 'student' as const, // Never self-assign admin on create; admin checked via email/admins doc
      phone: '',
      bio: '',
      photoURL: (fbUser.photoURL || '').slice(0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(ref, newProfilePayload);
      return {
        uid: fbUser.uid,
        name: newProfilePayload.name,
        email: newProfilePayload.email,
        role: isAdmin ? 'admin' : 'student',
        phone: '',
        bio: '',
        photoURL: newProfilePayload.photoURL,
        authProvider: 'firebase',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      // If another tab/listener created the doc between getDoc and setDoc, re-read once
      try {
        const retrySnap = await getDoc(ref);
        if (retrySnap.exists()) {
          return mapUserDocToProfile(fbUser, retrySnap.data() as Record<string, unknown>, isAdmin);
        }
      } catch {
        // Fall through to structured error handler below
      }
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  })().finally(() => {
    inFlightProfileSync.delete(fbUser.uid);
  });

  inFlightProfileSync.set(fbUser.uid, task);
  return task;
}

export async function updateFirebaseUserProfile(
  uid: string,
  updates: {
    name?: string;
    phone?: string;
    bio?: string;
    photoURL?: string;
    preferredLanguage?: string;
    emailPreferences?: EmailPreferences;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...(updates.name !== undefined ? { name: updates.name.trim().slice(0, 120) } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone.trim().slice(0, 40) } : {}),
      ...(updates.bio !== undefined ? { bio: updates.bio.trim().slice(0, 600) } : {}),
      ...(updates.photoURL !== undefined && !updates.photoURL.startsWith('data:')
        ? { photoURL: updates.photoURL.trim().slice(0, 1000) }
        : {}),
      ...(updates.preferredLanguage !== undefined
        ? { preferredLanguage: updates.preferredLanguage.trim().slice(0, 12) }
        : {}),
      ...(updates.emailPreferences !== undefined
        ? { emailPreferences: updates.emailPreferences }
        : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Courses Service ----------
export async function fetchCoursesFromFirestore(): Promise<Course[] | null> {
  if (!isFirebaseConfigured) return null;
  const path = 'courses';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Course),
        id: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    console.warn('Could not fetch courses from Firestore, using local catalog.', error);
    return null;
  }
}

export async function saveCourseToFirestore(course: Course, isNew: boolean): Promise<void> {
  const path = `courses/${course.id}`;
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const docRef = doc(db, 'courses', course.id);
  let effectiveIsNew = isNew;

  if (!effectiveIsNew) {
    try {
      const existingSnap = await getDoc(docRef);
      if (!existingSnap.exists()) {
        effectiveIsNew = true;
      }
    } catch {
      // Proceed with update attempt; rules error will be surfaced by handleFirestoreError
    }
  }

  try {
    const safePrice = Number.isFinite(Number(course.price))
      ? Math.min(10000, Math.max(0, Number(course.price)))
      : 0;
    const safeOriginal = Number.isFinite(Number(course.originalPrice))
      ? Math.min(10000, Math.max(0, Number(course.originalPrice)))
      : safePrice;
    const safeRating = Number.isFinite(Number(course.rating))
      ? Math.min(5, Math.max(0, Number(course.rating)))
      : 4.8;
    const safeDesc = course.description.trim();
    const boundedDesc = (
      safeDesc.length >= 20
        ? safeDesc
        : `${safeDesc} — Koorso waxbarasho oo AqoonHub ah.`.trim()
    ).slice(0, 4000);
    const rawThumb = course.thumbnail || '';
    const safeThumb =
      rawThumb.startsWith('data:') || rawThumb.startsWith('blob:')
        ? ''
        : rawThumb.slice(0, 1000);

    const commonPayload = {
      id: course.id,
      title: course.title.trim().slice(0, 160),
      slug: (course.slug || course.id).slice(0, 160),
      shortDescription: (course.shortDescription || boundedDesc.slice(0, 160)).slice(0, 400),
      description: boundedDesc,
      category: course.category,
      level: course.level,
      price: safePrice,
      originalPrice: safeOriginal,
      duration: (course.duration || '').slice(0, 60),
      rating: safeRating,
      reviewCount: Math.max(0, Number(course.reviewCount) || 0),
      studentsCount: Math.max(0, Number(course.studentsCount) || 0),
      instructorName: course.instructorName.trim().slice(0, 120),
      instructorRole: (course.instructorRole || '').slice(0, 160),
      instructorBio: (course.instructorBio || '').slice(0, 1200),
      thumbnail: safeThumb,
      visualKey: (course.visualKey || 'web').slice(0, 64),
      featured: Boolean(course.featured),
      primaryLanguage: (course.primaryLanguage || 'so').slice(0, 12),
      languages: (course.languages && course.languages.length > 0 ? course.languages : ['so']).slice(
        0,
        20
      ),
      whatYouWillLearn: (course.whatYouWillLearn || []).slice(0, 12),
      levels: (course.levels || []).slice(0, 8),
      updatedAt: serverTimestamp(),
    };

    if (effectiveIsNew) {
      await setDoc(docRef, {
        ...commonPayload,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, commonPayload);
    }
  } catch (error) {
    handleFirestoreError(error, effectiveIsNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCourseFromFirestore(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Enrolments Service ----------
export async function fetchEnrolmentsForUser(uid: string): Promise<EnrolmentRecord[]> {
  const path = 'enrolments';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as EnrolmentRecord),
        id: d.id,
        enrolledAt: toIsoString(data.enrolledAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveEnrolmentToFirestore(
  enrolment: EnrolmentRecord,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return;
  const canonicalId = `${uid}_${enrolment.courseId}`;
  const path = `enrolments/${canonicalId}`;
  const docRef = doc(db, 'enrolments', canonicalId);

  let effectiveIsNew = isNew;
  if (!effectiveIsNew) {
    try {
      const existingSnap = await getDoc(docRef);
      if (!existingSnap.exists()) {
        effectiveIsNew = true;
      }
    } catch {
      // Fall through to update attempt; error handler surfaces details if truly denied
    }
  }

  try {
    const payloadBase = {
      completedLessonIds: (enrolment.completedLessonIds || []).slice(0, 300),
      progressPercent: Math.min(100, Math.max(0, Math.round(enrolment.progressPercent || 0))),
      saved: Boolean(enrolment.saved),
      isEnrolled: Boolean(enrolment.isEnrolled ?? true),
      certificateIssued: Boolean(enrolment.certificateIssued),
      ...(enrolment.certificateId ? { certificateId: enrolment.certificateId.slice(0, 128) } : {}),
      ...(enrolment.certificateCode ? { certificateCode: enrolment.certificateCode.slice(0, 64) } : {}),
      ...(enrolment.certificateIssuedAt ? { certificateIssuedAt: enrolment.certificateIssuedAt.slice(0, 64) } : {}),
      lastLessonId: (enrolment.lastLessonId || '').slice(0, 128),
      lastPositionSeconds: enrolment.lastPositionSeconds || {},
      watchSeconds: Math.max(0, Math.round(enrolment.watchSeconds || 0)),
      quizScores: enrolment.quizScores || {},
      activityDates: (enrolment.activityDates || []).slice(-180),
      updatedAt: serverTimestamp(),
    };
    if (effectiveIsNew) {
      await setDoc(docRef, {
        id: canonicalId,
        userId: uid,
        courseId: enrolment.courseId,
        courseTitle: (enrolment.courseTitle || 'Koorso AqoonHub').slice(0, 160),
        ...payloadBase,
        enrolledAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, payloadBase);
    }
  } catch (error) {
    handleFirestoreError(error, effectiveIsNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

// ---------- Contact Messages Service ----------
export async function submitContactMessageToFirestore(msg: ContactMessage): Promise<void> {
  if (!isFirebaseConfigured) return;
  const path = `messages/${msg.id}`;
  try {
    await setDoc(doc(db, 'messages', msg.id), {
      id: msg.id,
      name: msg.name.slice(0, 120),
      email: msg.email.slice(0, 200),
      phone: (msg.phone || '').slice(0, 40),
      subject: msg.subject.slice(0, 180),
      message: msg.message.slice(0, 3000),
      status: 'cusub',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // Do not block guest visitors if offline; log cleanly
    console.warn('Contact message Firestore sync skipped:', error);
  }
}

export async function fetchMessagesForAdmin(): Promise<ContactMessage[]> {
  const path = 'messages';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as ContactMessage),
        id: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMessageStatusInFirestore(
  id: string,
  status: ContactMessage['status']
): Promise<void> {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUsersForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as UserProfile),
        uid: d.id,
        authProvider: 'firebase',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------- Reviews Service ----------
export async function fetchReviewsFromFirestore(): Promise<CourseReview[] | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const q = query(collection(db, 'reviews'), limit(150));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as CourseReview),
        id: d.id,
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    console.warn('Could not load reviews from Firestore:', error);
    return null;
  }
}

export async function createReviewInFirestore(review: CourseReview): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const path = `reviews/${review.id}`;
  try {
    await setDoc(doc(db, 'reviews', review.id), {
      id: review.id,
      courseId: review.courseId,
      userId: uid,
      authorName: review.authorName.slice(0, 100),
      authorRole: (review.authorRole || 'Arday AqoonHub').slice(0, 100),
      rating: Math.min(5, Math.max(1, Math.round(review.rating))),
      comment: review.comment.slice(0, 1200),
      likes: review.likes || [],
      replies: review.replies || [],
      hidden: Boolean(review.hidden),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateReviewInFirestore(
  reviewId: string,
  updates: Partial<Pick<CourseReview, 'rating' | 'comment' | 'likes' | 'replies' | 'hidden'>>
): Promise<void> {
  if (!auth.currentUser) return;
  const path = `reviews/${reviewId}`;
  try {
    await updateDoc(doc(db, 'reviews', reviewId), {
      ...(updates.rating !== undefined
        ? { rating: Math.min(5, Math.max(1, Math.round(updates.rating))) }
        : {}),
      ...(updates.comment !== undefined ? { comment: updates.comment.slice(0, 1200) } : {}),
      ...(updates.likes !== undefined ? { likes: updates.likes.slice(0, 500) } : {}),
      ...(updates.replies !== undefined ? { replies: updates.replies.slice(0, 100) } : {}),
      ...(updates.hidden !== undefined ? { hidden: Boolean(updates.hidden) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReviewFromFirestore(reviewId: string): Promise<void> {
  if (!auth.currentUser) return;
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Certificates Service ----------
export async function fetchCertificatesForUser(
  uid: string,
  isAdmin = false
): Promise<CertificateRecord[]> {
  if (!isFirebaseConfigured || !auth.currentUser) return [];
  try {
    const q = isAdmin
      ? query(collection(db, 'certificates'), limit(200))
      : query(collection(db, 'certificates'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as CertificateRecord),
        id: d.id,
        issuedAt: toIsoString(data.issuedAt),
      };
    });
  } catch (error) {
    console.warn('Could not load certificates from Firestore:', error);
    return [];
  }
}

export async function saveCertificateToFirestore(cert: CertificateRecord): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const path = `certificates/${cert.id}`;
  try {
    await setDoc(doc(db, 'certificates', cert.id), {
      id: cert.id,
      userId: uid,
      studentName: cert.studentName.slice(0, 120),
      courseId: cert.courseId,
      courseTitle: cert.courseTitle.slice(0, 160),
      instructorName: cert.instructorName.slice(0, 120),
      verifyCode: cert.verifyCode.slice(0, 64),
      issuedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Notifications Service ----------
export async function fetchNotificationsForUser(uid: string): Promise<NotificationItem[]> {
  if (!isFirebaseConfigured || !auth.currentUser) return [];
  try {
    const [ownSnap, allSnap] = await Promise.all([
      getDocs(query(collection(db, 'notifications'), where('userId', '==', uid), limit(50))),
      getDocs(query(collection(db, 'notifications'), where('userId', '==', 'all'), limit(50))),
    ]);
    const map = new Map<string, NotificationItem>();
    [...ownSnap.docs, ...allSnap.docs].forEach((d) => {
      const data = d.data();
      map.set(d.id, {
        ...(data as NotificationItem),
        id: d.id,
        createdAt: toIsoString(data.createdAt),
      });
    });
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    console.warn('Could not load notifications from Firestore:', error);
    return [];
  }
}

export async function saveNotificationToFirestore(notif: NotificationItem): Promise<void> {
  if (!auth.currentUser) return;
  const path = `notifications/${notif.id}`;
  try {
    await setDoc(doc(db, 'notifications', notif.id), {
      id: notif.id,
      userId: notif.userId.slice(0, 128),
      type: notif.type,
      title: notif.title.slice(0, 160),
      message: notif.message.slice(0, 1000),
      ...(notif.courseId ? { courseId: notif.courseId.slice(0, 128) } : {}),
      readBy: (notif.readBy || []).slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markNotificationReadInFirestore(
  notifId: string,
  readBy: string[]
): Promise<void> {
  if (!auth.currentUser) return;
  const path = `notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'notifications', notifId), {
      readBy: readBy.slice(0, 500),
    });
  } catch (error) {
    console.warn('Notification read sync notice:', error);
  }
}

// ---------- Languages Service ----------
export async function fetchLanguagesFromFirestore(): Promise<LanguageItem[] | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const q = query(collection(db, 'languages'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as LanguageItem),
        code: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    console.warn('Could not load languages from Firestore:', error);
    return null;
  }
}

export async function saveLanguageToFirestore(
  lang: LanguageItem,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const path = `languages/${lang.code}`;
  try {
    const payload = {
      code: lang.code.toLowerCase().slice(0, 12),
      nameSo: lang.nameSo.slice(0, 80),
      nativeName: lang.nativeName.slice(0, 80),
      flag: (lang.flag || '🌐').slice(0, 16),
      dir: lang.dir === 'rtl' ? 'rtl' : 'ltr',
      active: Boolean(lang.active),
      isDefault: Boolean(lang.isDefault),
      translations: lang.translations || {},
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'languages', lang.code), payload);
    } else {
      try {
        await updateDoc(doc(db, 'languages', lang.code), payload);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('No document to update') || msg.includes('not-found')) {
          await setDoc(doc(db, 'languages', lang.code), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          throw err;
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteLanguageFromFirestore(code: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const path = `languages/${code}`;
  try {
    await deleteDoc(doc(db, 'languages', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * ============================================================================
 * Firebase Storage Upload Helper (with automatic local preview fallback)
 * ============================================================================
 *
 * HAGITAANKA KAYDINTA SAWIRRADA & FIIDIYOWYADA (STORAGE NOTES):
 * - Marka Firebase Storage la daarayo:
 *   1. Tag Firebase Console -> Storage -> "Get started".
 *   2. Deji rules oggolaanaya in maamulaha kaliya wax soo geliyo:
 *        match /courses/{allPaths=**} {
 *          allow read: if true;
 *          allow write: if request.auth != null && request.auth.token.email_verified == true;
 *        }
 * - Haddii Storage aan weli la daarin (ama maamuluhu ku jiro qaabka tijaabada
 *   ee local demo), function-kani si toos ah ayuu ugu noqonayaa kaydka maxalliga
 *   ah (local preview) iyadoo aan wax lacag ah ama tijaabo ah loo baahnayn.
 */
export interface MediaUploadResult {
  url: string;
  source: 'storage' | 'local';
  note?: string;
}

function fileToLocalPreviewUrl(file: File, kind: 'image' | 'video'): Promise<string> {
  if (kind === 'video') {
    return Promise.resolve(URL.createObjectURL(file));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read image preview'));
    };
    reader.onerror = () => reject(new Error('Could not read image preview'));
    reader.readAsDataURL(file);
  });
}

export async function uploadCourseMediaToStorage(
  file: File,
  kind: 'image' | 'video',
  courseId: string,
  onProgress?: (percent: number) => void
): Promise<MediaUploadResult> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);

  // If user is not authenticated via Firebase Auth, use instant local preview fallback
  if (!isFirebaseConfigured || !firebaseConfig.storageBucket || !auth.currentUser) {
    const localUrl = await fileToLocalPreviewUrl(file, kind);
    return {
      url: localUrl,
      source: 'local',
      note: 'Waxaa si ku-meel-gaar ah loogu kaydiyay browser-ka (local preview). Ku gal Google Auth marka Storage la daarayo si uu online u raago.',
    };
  }

  try {
    const path = `courses/${courseId}/${kind}s/${Date.now()}_${safeName}`;
    const targetRef = storageRef(storage, path);
    const task = uploadBytesResumable(targetRef, file);

    const downloadUrl = await new Promise<string>((resolve, reject) => {
      task.on(
        'state_changed',
        (snap) => {
          if (snap.totalBytes > 0 && onProgress) {
            onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
          }
        },
        (err) => reject(err),
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (urlErr) {
            reject(urlErr);
          }
        }
      );
    });

    return { url: downloadUrl, source: 'storage' };
  } catch (err) {
    console.warn('Firebase Storage unavailable, falling back to local preview:', err);
    const localUrl = await fileToLocalPreviewUrl(file, kind);
    return {
      url: localUrl,
      source: 'local',
      note: 'Firebase Storage weli ma furna ama xuquuq ma laha — waxaa loo isticmaalay local preview.',
    };
  }
}

// ============================================================================
// Extended Collections: Orders, Instructors, Blog, Bundles, Coupons, Live, EmailQueue, Analytics
// ============================================================================

export async function fetchOrdersForUser(uid: string, isAdmin = false): Promise<OrderRecord[]> {
  if (!isFirebaseConfigured || !auth.currentUser) return [];
  try {
    const q = isAdmin
      ? query(collection(db, 'orders'), limit(200))
      : query(collection(db, 'orders'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as OrderRecord),
      id: d.id,
      createdAt: toIsoString(d.data().createdAt),
    }));
  } catch (err) {
    console.warn('Could not load orders:', err);
    return [];
  }
}

export async function saveOrderToFirestore(order: OrderRecord): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    await setDoc(doc(db, 'orders', order.id), {
      id: order.id,
      userId: auth.currentUser.uid,
      userName: order.userName.slice(0, 120),
      userEmail: order.userEmail.slice(0, 200),
      items: order.items.slice(0, 50),
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      ...(order.couponCode ? { couponCode: order.couponCode.slice(0, 40) } : {}),
      total: Number(order.total),
      paymentMethod: order.paymentMethod,
      ...(order.phoneNumber ? { phoneNumber: order.phoneNumber.slice(0, 40) } : {}),
      status: order.status,
      receiptCode: order.receiptCode.slice(0, 64),
      isDemo: true,
      ...(order.failureReason ? { failureReason: order.failureReason.slice(0, 240) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Order Firestore sync skipped:', err);
  }
}

export async function fetchPublicCollection<T extends { id: string }>(
  colName: 'instructors' | 'posts' | 'bundles' | 'coupons' | 'liveSessions'
): Promise<T[] | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const snap = await getDocs(query(collection(db, colName), limit(100)));
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as T),
        id: d.id,
        ...(data.createdAt ? { createdAt: toIsoString(data.createdAt) } : {}),
        ...(data.updatedAt ? { updatedAt: toIsoString(data.updatedAt) } : {}),
      };
    });
  } catch (err) {
    console.warn(`Could not fetch ${colName} from Firestore:`, err);
    return null;
  }
}

export async function saveInstructorToFirestore(inst: InstructorProfile, isNew: boolean): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    const payload = {
      id: inst.id,
      name: inst.name.slice(0, 120),
      role: inst.role.slice(0, 160),
      location: inst.location.slice(0, 120),
      bio: inst.bio.slice(0, 2000),
      photoURL: inst.photoURL.startsWith('data:') ? '' : inst.photoURL.slice(0, 1000),
      expertise: inst.expertise.slice(0, 20),
      languages: inst.languages.slice(0, 12),
      rating: Number(inst.rating || 4.8),
      studentsCount: Number(inst.studentsCount || 0),
      socials: inst.socials || {},
      featured: Boolean(inst.featured),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) await setDoc(doc(db, 'instructors', inst.id), payload);
    else {
      try {
        await updateDoc(doc(db, 'instructors', inst.id), payload);
      } catch {
        await setDoc(doc(db, 'instructors', inst.id), { ...payload, createdAt: serverTimestamp() });
      }
    }
  } catch (err) {
    console.warn('Instructor sync skipped:', err);
  }
}

export async function deleteDocFromFirestore(
  colName: 'instructors' | 'posts' | 'bundles' | 'coupons' | 'liveSessions' | 'emailQueue',
  id: string
): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    console.warn(`Delete from ${colName} skipped:`, err);
  }
}

export async function savePostToFirestore(post: BlogPost, isNew: boolean): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    const payload = {
      id: post.id,
      title: post.title.slice(0, 200),
      slug: post.slug.slice(0, 160),
      excerpt: post.excerpt.slice(0, 500),
      content: post.content.slice(0, 15000),
      category: post.category,
      authorName: post.authorName.slice(0, 120),
      authorRole: post.authorRole.slice(0, 120),
      coverImage: post.coverImage.startsWith('data:') ? '' : post.coverImage.slice(0, 1000),
      readTimeMinutes: Number(post.readTimeMinutes || 4),
      published: Boolean(post.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) await setDoc(doc(db, 'posts', post.id), payload);
    else {
      try {
        await updateDoc(doc(db, 'posts', post.id), payload);
      } catch {
        await setDoc(doc(db, 'posts', post.id), { ...payload, createdAt: serverTimestamp() });
      }
    }
  } catch (err) {
    console.warn('Post sync skipped:', err);
  }
}

export async function saveBundleToFirestore(bundle: CourseBundle, isNew: boolean): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    const payload = {
      id: bundle.id,
      title: bundle.title.slice(0, 160),
      description: bundle.description.slice(0, 1200),
      courseIds: bundle.courseIds.slice(0, 20),
      price: Number(bundle.price),
      originalPrice: Number(bundle.originalPrice),
      badge: (bundle.badge || '').slice(0, 60),
      active: Boolean(bundle.active),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) await setDoc(doc(db, 'bundles', bundle.id), payload);
    else {
      try {
        await updateDoc(doc(db, 'bundles', bundle.id), payload);
      } catch {
        await setDoc(doc(db, 'bundles', bundle.id), { ...payload, createdAt: serverTimestamp() });
      }
    }
  } catch (err) {
    console.warn('Bundle sync skipped:', err);
  }
}

export async function saveCouponToFirestore(coupon: CouponCode, isNew: boolean): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    const payload = {
      id: coupon.id,
      code: coupon.code.toUpperCase().slice(0, 40),
      type: coupon.type,
      value: Number(coupon.value),
      expiryDate: coupon.expiryDate.slice(0, 20),
      usageLimit: Number(coupon.usageLimit || 0),
      usedCount: Number(coupon.usedCount || 0),
      active: Boolean(coupon.active),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) await setDoc(doc(db, 'coupons', coupon.id), payload);
    else {
      try {
        await updateDoc(doc(db, 'coupons', coupon.id), payload);
      } catch {
        await setDoc(doc(db, 'coupons', coupon.id), { ...payload, createdAt: serverTimestamp() });
      }
    }
  } catch (err) {
    console.warn('Coupon sync skipped:', err);
  }
}

export async function saveLiveSessionToFirestore(session: LiveSession, isNew: boolean): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    const payload = {
      id: session.id,
      title: session.title.slice(0, 200),
      description: session.description.slice(0, 1200),
      instructorName: session.instructorName.slice(0, 120),
      ...(session.courseId ? { courseId: session.courseId.slice(0, 128) } : {}),
      ...(session.courseTitle ? { courseTitle: session.courseTitle.slice(0, 160) } : {}),
      dateTimeIso: session.dateTimeIso.slice(0, 64),
      durationMinutes: Number(session.durationMinutes || 60),
      meetingLinkPlaceholder: session.meetingLinkPlaceholder.slice(0, 400),
      capacity: Number(session.capacity || 100),
      rsvpUserIds: session.rsvpUserIds.slice(0, 500),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) await setDoc(doc(db, 'liveSessions', session.id), payload);
    else {
      try {
        await updateDoc(doc(db, 'liveSessions', session.id), payload);
      } catch {
        await setDoc(doc(db, 'liveSessions', session.id), { ...payload, createdAt: serverTimestamp() });
      }
    }
  } catch (err) {
    console.warn('Live session sync skipped:', err);
  }
}

export async function updateLiveSessionRsvpInFirestore(
  sessionId: string,
  rsvpUserIds: string[]
): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    await updateDoc(doc(db, 'liveSessions', sessionId), {
      rsvpUserIds: rsvpUserIds.slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Live RSVP sync skipped:', err);
  }
}

export async function enqueueEmailToFirestore(item: EmailQueueItem): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    await setDoc(doc(db, 'emailQueue', item.id), {
      id: item.id,
      toEmail: item.toEmail.slice(0, 200),
      toName: item.toName.slice(0, 120),
      template: item.template,
      subject: item.subject.slice(0, 240),
      previewBody: item.previewBody.slice(0, 2000),
      status: 'queued_placeholder',
      note: item.note.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Email queue Firestore sync skipped:', err);
  }
}

export async function fetchEmailQueueForAdmin(): Promise<EmailQueueItem[]> {
  if (!isFirebaseConfigured || !auth.currentUser) return [];
  try {
    const snap = await getDocs(query(collection(db, 'emailQueue'), limit(100)));
    return snap.docs.map((d) => ({
      ...(d.data() as EmailQueueItem),
      id: d.id,
      createdAt: toIsoString(d.data().createdAt),
    }));
  } catch (err) {
    console.warn('Email queue fetch skipped:', err);
    return [];
  }
}

export async function saveAnalyticsSnapshotToFirestore(snap: AnalyticsSnapshot): Promise<void> {
  if (!isFirebaseConfigured || !auth.currentUser) return;
  try {
    await setDoc(doc(db, 'analytics', snap.id), {
      ...snap,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Analytics snapshot sync skipped:', err);
  }
}


