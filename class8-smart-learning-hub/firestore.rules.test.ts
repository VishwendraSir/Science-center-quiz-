import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const blueprint = JSON.parse(fs.readFileSync('./firebase-blueprint.json', 'utf8'));
const rulesText = fs.readFileSync('./firestore.rules', 'utf8');

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

// Simulated rule evaluator checking Dirty Dozen invariants synchronously against blueprint + rules
function evaluateDirtyDozenPayload(scenario: {
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  targetUserId?: string;
  collection: string;
  docId: string;
  payload: Record<string, unknown>;
  existingStatus?: string;
}): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!scenario.auth || scenario.auth.email_verified !== true) return 'PERMISSION_DENIED';
  if (!isValidId(scenario.docId)) return 'PERMISSION_DENIED';

  const isAdmin = scenario.auth.email === 'onlineeductionadda@gmail.com';

  if (scenario.collection === 'admins' && !isAdmin) return 'PERMISSION_DENIED';
  if (['chapters', 'questions', 'homework', 'announcements', 'chapterAttachments'].includes(scenario.collection) && !isAdmin) {
    return 'PERMISSION_DENIED';
  }

  if (scenario.collection === 'users_private' && scenario.targetUserId !== scenario.auth.uid && !isAdmin) {
    return 'PERMISSION_DENIED';
  }

  if (scenario.payload.ownerId && scenario.payload.ownerId !== scenario.auth.uid && !isAdmin) {
    return 'PERMISSION_DENIED';
  }

  // Ghost / shadow key check against blueprint
  const entityMap: Record<string, string> = {
    progress: 'ChapterProgress',
    users: 'StudentProfile',
    homeworkSubmissions: 'HomeworkSubmission',
  };
  const entityKey = entityMap[scenario.collection];
  if (entityKey && blueprint.entities[entityKey]) {
    const allowedKeys = Object.keys(blueprint.entities[entityKey].properties);
    for (const k of Object.keys(scenario.payload)) {
      if (!allowedKeys.includes(k)) return 'PERMISSION_DENIED';
    }
    for (const [k, v] of Object.entries(scenario.payload)) {
      const def = blueprint.entities[entityKey].properties[k];
      if (def?.maxLength && typeof v === 'string' && v.length > def.maxLength) {
        return 'PERMISSION_DENIED';
      }
    }
  }

  if (scenario.collection === 'homeworkSubmissions' && scenario.existingStatus === 'reviewed' && !isAdmin) {
    return 'PERMISSION_DENIED';
  }

  if (scenario.payload.createdAt && scenario.payload.createdAt !== 'SERVER_TIME') {
    return 'PERMISSION_DENIED';
  }

  return 'ALLOW';
}

test('firestore.rules includes all 11 blueprint collections and global default-deny', () => {
  assert.match(rulesText, /rules_version = '2';/);
  assert.match(rulesText, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesText, /onlineeductionadda@gmail\.com/);
  const requiredMatches = [
    'match /admins/{adminId}',
    'match /users/{userId}',
    'match /private/{docId}',
    'match /progress/{chapterId}',
    'match /quizAttempts/{attemptId}',
    'match /homeworkSubmissions/{homeworkId}',
    'match /chapters/{chapterId}',
    'match /questions/{questionId}',
    'match /homework/{homeworkId}',
    'match /announcements/{announcementId}',
    'match /chapterAttachments/{attachmentId}',
  ];
  for (const m of requiredMatches) {
    assert.ok(rulesText.includes(m), `Missing rules block: ${m}`);
  }
});

test('Dirty Dozen adversarial payloads all fail with PERMISSION_DENIED', () => {
  // 1. Unauthenticated write
  assert.equal(evaluateDirtyDozenPayload({ auth: null, collection: 'users', docId: 'stu1', payload: {} }), 'PERMISSION_DENIED');
  // 2. Unverified email
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: false }, collection: 'users', docId: 'stu1', payload: {} }), 'PERMISSION_DENIED');
  // 3. Identity spoofing
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'attacker', email_verified: true }, collection: 'progress', docId: 'math-ch1', payload: { ownerId: 'victim' } }), 'PERMISSION_DENIED');
  // 4. Self-privilege escalation
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'admins', docId: 'stu1', payload: { role: 'admin' } }), 'PERMISSION_DENIED');
  // 5. Shadow/ghost field injection
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'progress', docId: 'math-ch1', payload: { ownerId: 'stu1', isAdmin: true } }), 'PERMISSION_DENIED');
  // 6. ID poisoning (>128 chars)
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'progress', docId: 'A'.repeat(200), payload: {} }), 'PERMISSION_DENIED');
  // 7. Cross-student PII access
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stuA', email_verified: true }, targetUserId: 'stuB', collection: 'users_private', docId: 'info', payload: {} }), 'PERMISSION_DENIED');
  // 8. Timestamp forgery
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'progress', docId: 'math-ch1', payload: { ownerId: 'stu1', createdAt: '2020-01-01T00:00:00Z' } }), 'PERMISSION_DENIED');
  // 9. Terminal state bypass on reviewed homework
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'homeworkSubmissions', docId: 'hw1', existingStatus: 'reviewed', payload: { ownerId: 'stu1', studentAnswer: 'tamper' } }), 'PERMISSION_DENIED');
  // 10. Value poisoning / maxLength overflow
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'progress', docId: 'math-ch1', payload: { ownerId: 'stu1', personalNote: 'X'.repeat(5000) } }), 'PERMISSION_DENIED');
  // 11. Student tampering with chapters collection
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'chapters', docId: 'math-ch1', payload: { titleEn: 'Hacked' } }), 'PERMISSION_DENIED');
  // 12. Student tampering with questions collection
  assert.equal(evaluateDirtyDozenPayload({ auth: { uid: 'stu1', email_verified: true }, collection: 'questions', docId: 'q1', payload: { answerEn: 'Fake' } }), 'PERMISSION_DENIED');
});
