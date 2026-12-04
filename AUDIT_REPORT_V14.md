# WONDER WORLD Class 10 Science — V14 Audit Report

Audit date: 2026-12-04  
Audited source: `main` branch snapshot, then prepared V14 changes on `v14-audit-upgrade`  
Live URL: https://vishwendrasir.github.io/Science-center-quiz-/wonder_world_class10.html

## Executive summary

- The live page responds and renders the V13.0 application shell.
- Repository contains 13 chapter JSON files with 500 entries each: **6,500 total entries**.
- All 13 chapter files parse as JSON and match the expected chapter structure.
- All 3,250 MCQ entries have four non-empty options and an in-range integer `answer_index`.
- The 6,500 entries are **not independently verified**. The former “6,500 Verified” wording was not supported by the source metadata and has been changed in the V14 branch.
- A normalized Hindi-stem comparison found **1,040 unique stems across 6,500 entries** (5,460 repeated stem instances after removing bracketed labels, punctuation and spacing differences). This is a stem-repeat signal, not proof that every repeated item is byte-for-byte identical; the bank contains repeated question templates with changed labels/contexts.
- 1,625 entries have no `source_status`; the remaining 4,875 explicitly say their year/source label has not been independently verified.

## Dataset inventory

| Category | Count |
|---|---:|
| MCQ | 3,250 |
| NCERT practice | 1,625 |
| Board-style descriptive | 1,625 |
| **Total** | **6,500** |

Each chapter JSON contains 500 entries. The chapter files are valid JSON and use a consistent top-level `questions` array.

### Structural checks

- 13/13 chapter JSON files parse successfully.
- 13/13 files contain 500 entries.
- MCQ records: four non-empty options and valid answer index in all 3,250 checked records.
- No duplicate question IDs were found.
- Descriptive records use `a_hi` / `a_en`, not MCQ `options` / `answer_index`; this is expected for that category.
- 1,625 records lack `source_status`.
- The dataset includes labels such as “UP Board 2026” and “NCERT”; those labels have not been authenticated against official paper/textbook sources.

## Application and deployment findings

1. The app loads chapter files using 13 parallel fetch requests and falls back to a built-in seed bank if loading fails. The browser console is the quickest way to confirm how many chapter files loaded.
2. The repository root includes `index.html`, `manifest.json`, all 13 chapter files, and the main HTML app.
3. The page uses Firebase Authentication and Firestore via Firebase CDN scripts. The Firebase web config is embedded in the client. A Firebase web API key is normally a public project identifier, **not an admin secret**; protection depends on Authentication and Firestore Security Rules.
4. No Firestore rules file was present in the repository root during this audit. The V14 branch adds a restrictive starter rules file. It must be reviewed and deployed in Firebase Console before relying on Firestore profile security.
5. Admin UI checks the Firebase custom claim `admin === true`. The claim must be assigned server-side using a trusted Admin SDK environment; never grant it from browser code.
6. The app uses `innerHTML` in multiple render paths. Treat all question-bank text as untrusted input and escape it before inserting into HTML. This remains a code-hardening task for a follow-up patch.
7. The page references Firebase CDN scripts, so authentication and Firestore require an internet connection. The question bank can load from same-origin JSON on GitHub Pages; offline behavior should be tested separately from sign-in.
8. The source contains literal backslash-n sequences around the manifest and admin panel markup. The V14 branch normalizes the affected markup.

## V14 changes prepared on the audit branch

- Updated visible app version from V13.0 to V14.0.
- Replaced unsupported “Verified Q&As” wording with “Practice Entries”.
- Added a visible data-provenance notice explaining that question/source verification is in progress.
- Added a restrictive `firestore.rules` starter policy:
  - students can create only their own student profile;
  - users can read their own profile;
  - only admins with the server-issued custom claim can list all profiles or delete profiles;
  - student updates are limited to display name and updated timestamp;
  - all other collections are denied by default.

## Not yet certified

This audit does **not** certify factual correctness of all 6,500 answers, exact UP Board/NCERT provenance, rendering on every Android browser, Firebase production rules deployment, Google sign-in redirect configuration, or end-to-end admin/student flows. Those require source-by-source academic review and live browser/device testing.

## Recommended release gate

1. Review repeated stems and replace template repetitions with distinct, source-backed questions.
2. Verify every answer and explanation against the prescribed NCERT/UP Board syllabus and label each source accurately.
3. Deploy and test the Firestore rules in Firebase Rules Playground / emulator before production.
4. Escape all question-bank content before any `innerHTML` insertion.
5. Test student registration, login, Google redirect, reset password, admin custom claim, chapter loading, OMR, timer, scorecard, bookmarks and offline fallback on Android.
6. Merge the V14 branch into `main` only after the release gate passes.
