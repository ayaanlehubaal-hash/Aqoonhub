export type CourseCategory =
  | 'Teknoloojiyad'
  | 'Ganacsi'
  | 'Naqshadeyn'
  | 'Xog & AI'
  | 'Suuqgeyn'
  | 'Luqado';

export type CourseLevel = 'Bilow' | 'Dhexe' | 'Sare';

export type UserRole = 'student' | 'admin';

export type LanguageDirection = 'ltr' | 'rtl';

export interface LanguageItem {
  code: string; // ISO code e.g. 'so', 'en', 'ar'
  nameSo: string; // Name in Somali e.g. 'Carabi'
  nativeName: string; // Native name e.g. 'العربية'
  flag: string; // Flag emoji e.g. '🇸🇴'
  dir: LanguageDirection;
  active: boolean;
  isDefault?: boolean;
  translations?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export type MessageStatus = 'cusub' | 'akhrisay' | 'jawaabay';

export type PageRoute =
  | 'home'
  | 'courses'
  | 'course-detail'
  | 'about'
  | 'contact'
  | 'auth'
  | 'student-dashboard'
  | 'admin-dashboard'
  | 'checkout'
  | 'instructors'
  | 'instructor-detail'
  | 'blog'
  | 'blog-detail'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'bundles'
  | 'live-classes'
  | 'profile'
  | 'not-found';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface LessonItem {
  id: string;
  title: string;
  duration: string; // e.g. "12:40"
  videoUrl: string;
  isFreePreview: boolean;
  summary?: string;
  language?: string; // Audio language ISO code
  subtitles?: string[]; // Caption language ISO codes
}

export interface CourseSection {
  id: string;
  title: string; // e.g. "Qaybta 1: Hordhaca"
  language?: string;
  lessons: LessonItem[];
  quiz?: QuizQuestion[];
}

export interface CourseLevelBlock {
  id: string;
  title: string; // e.g. "Heerka 1: Aasaaska"
  description?: string;
  language?: string;
  sections: CourseSection[];
}

export interface ReviewReply {
  id: string;
  userId: string;
  authorName: string;
  authorRole?: string;
  comment: string;
  createdAt: string;
}

export interface CourseReview {
  id: string;
  courseId: string;
  userId: string;
  authorName: string;
  authorRole?: string;
  rating: number;
  comment: string;
  likes?: string[]; // Array of userIds who liked this review
  replies?: ReviewReply[];
  hidden?: boolean; // Moderated/hidden by admin
  createdAt: string;
  updatedAt?: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: CourseCategory;
  level: CourseLevel;
  price: number;
  originalPrice?: number;
  duration: string;
  rating: number;
  reviewCount: number;
  studentsCount: number;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  thumbnail: string;
  visualKey?: string;
  featured: boolean;
  primaryLanguage?: string;
  languages?: string[];
  whatYouWillLearn: string[];
  levels: CourseLevelBlock[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  bio?: string;
  photoURL?: string;
  preferredLanguage?: string;
  emailPreferences?: EmailPreferences;
  authProvider?: 'firebase' | 'local';
  createdAt: string;
  updatedAt: string;
}

export interface EnrolmentRecord {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  completedLessonIds: string[];
  progressPercent: number;
  saved: boolean;
  isEnrolled?: boolean;
  certificateIssued: boolean;
  certificateId?: string;
  certificateCode?: string;
  certificateIssuedAt?: string;
  lastLessonId?: string;
  lastPositionSeconds?: Record<string, number>; // lessonId -> resume seconds
  watchSeconds?: number; // Total time watched in this course
  quizScores?: Record<string, number>; // sectionId -> best percent (0-100)
  activityDates?: string[]; // YYYY-MM-DD days student was active
  enrolledAt: string;
  updatedAt: string;
}

export interface CertificateRecord {
  id: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  verifyCode: string;
  issuedAt: string;
}

export type NotificationType = 'course' | 'quiz' | 'certificate' | 'admin' | 'enrolment';

export interface NotificationItem {
  id: string;
  userId: string; // specific uid or 'all' for broadcast announcements
  type: NotificationType;
  title: string;
  message: string;
  courseId?: string;
  readBy?: string[]; // uids that have read this notification
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

// ============================================================================
// Extended Modern Education Platform Entities
// ============================================================================

export type PaymentMethod = 'evc_plus' | 'zaad' | 'sahal' | 'edahab' | 'card_demo';

export type OrderStatus = 'completed_demo' | 'failed_demo' | 'pending_demo';

export interface CartItem {
  kind: 'course' | 'bundle';
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  courseIds: string[];
  thumbnail?: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: {
    kind: 'course' | 'bundle';
    id: string;
    title: string;
    price: number;
    courseIds: string[];
  }[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  total: number;
  paymentMethod: PaymentMethod;
  phoneNumber?: string;
  status: OrderStatus;
  receiptCode: string;
  isDemo: boolean;
  failureReason?: string;
  createdAt: string;
}

export interface InstructorSocials {
  website?: string;
  linkedin?: string;
  x?: string;
  github?: string;
}

export interface InstructorProfile {
  id: string;
  name: string;
  role: string;
  location: string;
  bio: string;
  photoURL: string;
  expertise: string[];
  languages: string[];
  rating: number;
  studentsCount: number;
  socials?: InstructorSocials;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BlogCategory = 'Shaqooyin' | 'Teknoloojiyad' | 'Talooyin Waxbarasho' | 'Wararka AqoonHub';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  authorName: string;
  authorRole: string;
  coverImage: string;
  readTimeMinutes: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FaqCategory =
  | 'Guud'
  | 'Koorsooyinka'
  | 'Lacag Bixinta'
  | 'Shahaadooyinka'
  | 'Farsamo';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export interface CourseBundle {
  id: string;
  title: string;
  description: string;
  courseIds: string[];
  price: number;
  originalPrice: number;
  badge?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CouponType = 'percent' | 'fixed';

export interface CouponCode {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  expiryDate: string; // YYYY-MM-DD
  usageLimit: number;
  usedCount: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LiveSession {
  id: string;
  title: string;
  description: string;
  instructorName: string;
  courseId?: string;
  courseTitle?: string;
  dateTimeIso: string; // ISO string displayed in Africa/Mogadishu
  durationMinutes: number;
  meetingLinkPlaceholder: string;
  capacity: number;
  rsvpUserIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface EmailPreferences {
  enrolment: boolean;
  certificate: boolean;
  newCourse: boolean;
  liveClassReminder: boolean;
}

export const DEFAULT_EMAIL_PREFERENCES: EmailPreferences = {
  enrolment: true,
  certificate: true,
  newCourse: true,
  liveClassReminder: true,
};

export type EmailTemplateKind = 'enrolment' | 'certificate' | 'new_course' | 'live_class' | 'password_reset';

export interface EmailQueueItem {
  id: string;
  toEmail: string;
  toName: string;
  template: EmailTemplateKind;
  subject: string;
  previewBody: string;
  status: 'queued_placeholder' | 'sent_demo';
  note: string;
  createdAt: string;
}

export interface AnalyticsSnapshot {
  id: string;
  label: string;
  dateRange: '7d' | '30d' | '90d' | 'all';
  totalEnrolments: number;
  demoRevenueUsd: number;
  activeStudents: number;
  quizPassRate: number;
  updatedAt: string;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, { label: string; provider: string; hint: string }> = {
  evc_plus: { label: 'EVC Plus', provider: 'Hormuud', hint: '61 / 68 (tusaale: +252 61 555 0190)' },
  zaad: { label: 'ZAAD', provider: 'Telesom', hint: '63 (tusaale: +252 63 444 0190)' },
  sahal: { label: 'Sahal', provider: 'Golis', hint: '90 (tusaale: +252 90 777 0190)' },
  edahab: { label: 'e-Dahab', provider: 'Somtel', hint: '62 / 65 (tusaale: +252 65 888 0190)' },
  card_demo: { label: 'Kaarka (Placeholder)', provider: 'Visa / Mastercard Demo', hint: 'Wax lacag dhab ah lagama jarayo' },
};

export function validateSomaliPhone(raw: string): boolean {
  const digits = raw.replace(/[\s\-()]/g, '');
  // Accept +252XXXXXXXXX, 252XXXXXXXXX, 06XXXXXXXX, or 6XXXXXXXX (9 digits local)
  return /^(\+?252)?0?(6[1-9]|90|77)\d{7}$/.test(digits);
}

export function formatMogadishuDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('so-SO', {
      timeZone: 'Africa/Mogadishu',
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso)) + ' EAT';
  } catch {
    return new Date(iso).toLocaleString('so-SO') + ' EAT';
  }
}

export function calculateCouponDiscount(subtotal: number, coupon: CouponCode | null): number {
  if (!coupon || !coupon.active || subtotal <= 0) return 0;
  const today = new Date().toISOString().slice(0, 10);
  if (coupon.expiryDate && coupon.expiryDate < today) return 0;
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return 0;
  if (coupon.type === 'percent') {
    return Math.min(subtotal, Math.round((subtotal * Math.min(100, Math.max(0, coupon.value))) / 100 * 100) / 100);
  }
  return Math.min(subtotal, Math.max(0, coupon.value));
}

// Validation constants synced verbatim with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  TITLE_MIN: 3,
  TITLE_MAX: 160,
  SHORT_DESC_MIN: 10,
  SHORT_DESC_MAX: 400,
  DESC_MIN: 20,
  DESC_MAX: 4000,
  NAME_MIN: 2,
  NAME_MAX: 120,
  EMAIL_MAX: 200,
  PHONE_MAX: 40,
  SUBJECT_MIN: 3,
  SUBJECT_MAX: 180,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 3000,
  BIO_MAX: 600,
  URL_MAX: 1000,
  REVIEW_MIN: 5,
  REVIEW_MAX: 1200,
  MAX_LEVELS: 8,
  MAX_OUTCOMES: 12,
  MAX_COMPLETED_LESSONS: 300,
} as const;

export const COURSE_CATEGORIES: CourseCategory[] = [
  'Teknoloojiyad',
  'Ganacsi',
  'Naqshadeyn',
  'Xog & AI',
  'Suuqgeyn',
  'Luqado',
];

export const COURSE_LEVELS: CourseLevel[] = ['Bilow', 'Dhexe', 'Sare'];

export function countCourseLessons(course: Course): number {
  return course.levels.reduce(
    (lvlAcc, lvl) =>
      lvlAcc + lvl.sections.reduce((secAcc, sec) => secAcc + sec.lessons.length, 0),
    0
  );
}

export function getAllCourseLessons(course: Course): LessonItem[] {
  const list: LessonItem[] = [];
  for (const lvl of course.levels) {
    for (const sec of lvl.sections) {
      for (const lesson of sec.lessons) {
        list.push(lesson);
      }
    }
  }
  return list;
}

export function findLessonLocation(
  course: Course,
  lessonId: string
): { levelTitle: string; sectionTitle: string; lesson: LessonItem } | null {
  for (const lvl of course.levels) {
    for (const sec of lvl.sections) {
      for (const lesson of sec.lessons) {
        if (lesson.id === lessonId) {
          return { levelTitle: lvl.title, sectionTitle: sec.title, lesson };
        }
      }
    }
  }
  return null;
}

export function parseCourseDurationHours(duration: string): number {
  const match = duration.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 10;
}

export function parseLessonDurationSeconds(duration: string): number {
  const parts = duration.split(':').map((p) => parseInt(p, 10));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 600;
}

export function formatWatchDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hrs > 0) return `${hrs}s ${mins}d`;
  if (mins > 0) return `${mins} daq`;
  return `${safe} ilb`;
}

export function getCourseEffectiveRating(
  course: Course,
  reviews: CourseReview[]
): { rating: number; count: number } {
  const visible = reviews.filter((r) => r.courseId === course.id && !r.hidden);
  if (visible.length === 0) {
    return { rating: course.rating, count: course.reviewCount };
  }
  // Blend seeded historical rating slightly if course has many reviews, otherwise exact mean
  const sum = visible.reduce((acc, r) => acc + r.rating, 0);
  const avg = sum / visible.length;
  if (course.reviewCount > visible.length * 3) {
    const baseCount = Math.max(1, Math.min(8, course.reviewCount));
    const blended = (course.rating * baseCount + sum) / (baseCount + visible.length);
    return {
      rating: Number(blended.toFixed(1)),
      count: course.reviewCount + Math.max(0, visible.length - 1),
    };
  }
  return { rating: Number(avg.toFixed(1)), count: visible.length };
}

export function calculateStreakDays(activityDates: string[]): number {
  if (!activityDates || activityDates.length === 0) return 0;
  const unique = Array.from(new Set(activityDates)).sort().reverse();
  const today = new Date();
  const toKey = (d: Date) => d.toISOString().slice(0, 10);

  let streak = 0;
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

  // Allow streak to stay alive if last activity was today or yesterday
  const todayKey = toKey(cursor);
  const yesterday = new Date(cursor);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  if (!unique.includes(todayKey) && !unique.includes(toKey(yesterday))) {
    return 0;
  }

  while (true) {
    const key = toKey(cursor);
    if (unique.includes(key)) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (streak === 0) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function makeCertificateVerifyCode(userId: string, courseId: string): string {
  const raw = `${userId}-${courseId}`.toUpperCase();
  let hash = 0;
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  const partA = hash.toString(36).toUpperCase().padStart(6, 'A').slice(0, 6);
  const partB = courseId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-4) || 'AQ01';
  return `AQH-${partB}-${partA}`;
}

export function slugifySomali(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}
