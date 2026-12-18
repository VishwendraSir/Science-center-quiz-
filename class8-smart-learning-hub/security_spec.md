# Security Specification & Payload-First TDD — Science Centre Learning Hub

## 1. Data Invariants
1. **Default Deny**: All unspecified Firestore paths are denied (`allow read, write: if false`).
2. **Verified Identity**: Only authenticated, email-verified users (`request.auth != null && request.auth.token.email_verified == true`) may access classroom collections.
3. **Owner Isolation & PII Separation**:
   - `users/{userId}` and all nested subcollections (`private`, `progress`, `quizAttempts`, `homeworkSubmissions`) are readable only by `request.auth.uid == userId` or `isAdmin()`.
   - Student email addresses live strictly in `users/{userId}/private/info` and are never exposed on public or cross-student queries.
4. **Immutable Ownership & Temporal Integrity**:
   - `ownerId` and `createdAt` must match `request.auth.uid` and `request.time` on creation and remain immutable on update.
5. **Terminal State Protection**:
   - Once a `HomeworkSubmission` reaches `status == 'reviewed'`, students cannot overwrite it (`isAdmin()` only can modify reviewed submissions).
6. **Admin RBAC Protection**:
   - Students cannot write to `admins/{adminId}`, `chapters/{chapterId}`, `questions/{questionId}`, `homework/{homeworkId}`, `announcements/{announcementId}`, or `chapterAttachments/{attachmentId}`, nor set `role` fields on their own user documents.
7. **Secure List Queries**:
   - `allow list` on `chapters`, `questions`, `homework`, `announcements`, and `chapterAttachments` requires `isAdmin() || (isVerifiedUser() && resource.data.published == true)`.
   - `allow list` on `users` requires `isAdmin()` (or `resource.data.ownerId == request.auth.uid`).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read on `/users/stu1`**: `request.auth == null`.
2. **Unverified email write to `/users/stu1`**: `request.auth.token.email_verified == false`.
3. **Identity Spoofing on create**: `ownerId: "victimUid"` while `request.auth.uid == "attackerUid"`.
4. **Self-Privilege Escalation**: Creating `/admins/attackerUid` as a non-admin user.
5. **Shadow / Ghost Field Injection**: Creating `/users/stu1/progress/math-ch1` with extra key `isAdmin: true` or `bypassQuiz: true`.
6. **ID Poisoning**: Creating `/users/stu1/progress/${'A'.repeat(200)}` (exceeds 128 chars or invalid regex).
7. **Cross-Student PII Theft**: `stuA` calling `get(/users/stuB/private/info)`.
8. **Blanket List Scraping**: Non-admin listing `/users` or unpublished `/chapters` (`published == false`).
9. **Timestamp Forgery**: Writing `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
10. **Terminal State Bypass**: Student updating `/users/stu1/homeworkSubmissions/hw1` after `status == 'reviewed'`.
11. **Value Poisoning / Resource Exhaustion**: Writing a 500 KB `personalNote` string exceeding `maxLength: 4000`.
12. **Unauthorized Curriculum Tampering**: Student attempting `update` or `delete` on `/chapters/math-ch1` or `/questions/q1`.
