# AqoonHub Security Specification

## 1. Data Invariants
1. **Default Deny**: All unspecified Firestore paths deny read and write operations.
2. **Role Integrity**: Only a verified bootstrapped admin (`ayaanlehubaal@gmail.com`) or a user with a console-managed `/admins/{uid}` marker document may hold admin privileges. Users cannot self-assign `role: "admin"` during signup or mutate `role` during updates.
3. **PII Isolation**:
   - `/users/{userId}` contains private account data (`email`, `phone`, `bio`) and is strictly readable and writable only by the owning user or an admin.
   - `/messages/{messageId}` contains visitor contact details (`email`, `phone`) and is strictly readable, listable, updatable, and deletable only by an admin.
4. **Course Catalog Integrity**: `/courses/{courseId}` is publicly readable (non-PII catalog) and writable only by verified admins with strict field type, enum, size, and timestamp validation.
5. **Enrolment Ownership**: `/enrolments/{enrolmentId}` records are strictly scoped to `userId == request.auth.uid` (or admin), enforcing immutable `userId`, `courseId`, and `enrolledAt` fields, bounded `completedLessonIds` arrays, and valid `progressPercent` (0–100).
6. **Review Authenticity**: `/reviews/{reviewId}` documents require a verified signed-in author matching `userId == request.auth.uid`, an existing `courseId`, and bounded ratings (1–5).

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Self-Assigned Admin**: `POST /users/{uid}` with `{ role: "admin" }` by a normal user.
2. **Role Elevation Update**: `PATCH /users/{uid}` with `{ role: "admin" }` by owner.
3. **Shadow Field Injection**: `POST /users/{uid}` including undeclared field `{ isVerified: true }`.
4. **Cross-User PII Read**: `GET /users/{otherUid}` by a non-admin signed-in user.
5. **Unverified Admin Email Spoof**: Request with `email: "ayaanlehubaal@gmail.com"` and `email_verified: false`.
6. **Student Course Creation**: `POST /courses/fake-course` by a student user.
7. **ID Poisoning Attack**: `POST /courses/<200-char-invalid-id!@#>` by any user.
8. **Invalid Category / Negative Price**: `POST /courses/bad` with `{ category: "Hacking", price: -99 }`.
9. **Client Timestamp Forgery**: `POST /enrolments/abc` with forged `enrolledAt: "1999-01-01T00:00:00Z"`.
10. **Cross-User Enrolment List**: `LIST /enrolments` without scoping `where('userId', '==', auth.uid)`.
11. **Public Contact Message Leak**: `GET /messages/{msgId}` or `LIST /messages` by a non-admin user.
12. **Oversized Array / String Poisoning**: `PATCH /enrolments/{id}` with `completedLessonIds` length > 300 or `progressPercent: 500`.
