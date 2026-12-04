# WONDER WORLD Class 10 Science — V14.1 Audit Report

Audit date: 2026-12-04  
Source repository: `VishwendraSir/Science-center-quiz-`  
Working branch: `v14-audit-upgrade`  
Live production page: https://vishwendrasir.github.io/Science-center-quiz-/wonder_world_class10.html

## Release decision

**Do not merge or deploy yet.** The language-rendering fix and question-bank provenance/duplicate annotations are committed to the draft branch. Full replacement of repeated questions with independently verified content, complete answer-key validation, production Firestore deployment, and end-to-end Android testing remain release blockers.

## Question-bank audit

The 13 chapter JSON files contain 500 entries each (6,500 total). Each chapter has:
- 250 MCQ entries
- 125 NCERT-style practice entries
- 125 board-style descriptive entries

All chapter files parse as JSON. All 3,250 MCQ records have four non-empty options and an integer answer index within the four-option range. No duplicate IDs were found in the original audit.

### Repeated-stem findings

After removing bracketed year/label prefixes, punctuation and spacing differences, every chapter has the same pattern:

| Per chapter | Entries | Unique normalized stems | Repeated instances |
|---|---:|---:|---:|
| MCQ | 250 | 60 | 190 |
| NCERT practice | 125 | 10 | 115 |
| Board-style | 125 | 10 | 115 |
| **Total** | **500** | **80** | **420** |

Across all 13 chapters this is 1,040 unique normalized stems and 5,460 repeated instances. This is a normalized-stem comparison, not a semantic paraphrase detector. It is strong evidence that the existing bank is template-repeated and must not be advertised as 6,500 unique questions.

### Corrections committed to chapter JSON

- Repeated normalized stems are now marked with `review_status: "repeat-stem-review"` and `duplicate_of` pointing to the first matching ID within that chapter/category.
- First occurrences are marked `review_status: "content-verification-required"`.
- The 1,625 NCERT-based practice records now carry explicit `source` and `source_status` metadata stating that they are practice templates and are not verified verbatim against NCERT. Their existing NCERT-based practice labels are retained.
- Existing UP Board/year labels remain marked as not independently verified.

**Important:** repeated entries have been flagged, not deleted or replaced. Their factual answers have not been certified. Replacing them requires source-backed, distinct questions; generating filler replacements would repeat the original quality problem.

## Language-mode defect and V14.1 fix

The original selector only toggled CSS classes. The MCQ options were stored as a single mixed-language string, so English Only could hide the English question wrapper while leaving Hindi option text visible.

The V14.1 branch now:
- rebuilds chapter cards or the active Quiz Studio after a language selection;
- renders question options through a language-aware formatter;
- uses English in parentheses where present and a small explicit glossary for common terms;
- shows “English translation pending” rather than silently presenting Hindi when no English equivalent is available;
- applies the selected language to the correct answer inside Class Teacher Notes.

This is a partial translation layer, not yet a complete human-reviewed English translation of every option. Any “translation pending” item must be translated and reviewed before release.

## Application hardening committed

- Added HTML escaping for question IDs, labels, stems, option text, explanations, search input, and teacher-note answer content in the main question and quiz render paths.
- Removed the app's false “FULL AUDIT PASSED” alert; it now reports a structural check and explicitly warns that content/source correctness is not certified.
- Existing `innerHTML` remains in use for template rendering. The question-facing insertion paths above are escaped, but a complete security review of every dynamic rendering path is still required.

## Firebase / access-control review

- Firebase client configuration is embedded in the HTML. A Firebase web API key is a public client identifier, not an admin secret; security depends on Firebase Authentication and Firestore Rules.
- Admin login checks the server-issued custom claim `admin === true`. Do not assign this claim from client-side JavaScript.
- A restrictive starter `firestore.rules` file is present in this branch. It is **not deployed** to the Firebase project. Test it in the Rules Simulator/emulator, then deploy through Firebase Console/CLI.
- No production claim is made about deployed rules or verified account permissions.

## Known repository consistency issue

The app loads `chapter_01.json` through `chapter_13.json` at runtime; those 13 files have the V14.1 provenance and duplicate-review metadata. The separate `wonder_world_class10_all_6500_questions.json` master bundle could not be updated in this pass and remains a stale V13.0 snapshot. Do not distribute that master file as the current V14.1 database until it is regenerated from the corrected chapter files.

## Automated validation workflow

A GitHub Actions workflow was added to validate all 13 chapter files, total counts, unique IDs, MCQ option/answer-index structure, duplicate review markers, NCERT provenance metadata, and inline JavaScript syntax. The workflow has not yet reported a run in GitHub Actions, so its result is still pending.

## Android / browser testing status

Not yet certified on a real Android device. Required checks:
1. Hindi + English, Hindi Only and English Only in chapter cards.
2. Same three language modes inside Quiz Studio and Class Teacher Notes.
3. Every “English translation pending” option is replaced by a reviewed translation.
4. Student registration, login, Google redirect and password reset.
5. Student profile ownership and denied cross-user reads/writes.
6. Admin custom claim and admin-only profile listing.
7. OMR, timer, scorecard, bookmarks, mistakes and logout.
8. Chapter JSON loading, network failure, offline behavior and reload persistence.
9. XSS test strings in question/option/teacher-note content.

## Merge gate

Keep this pull request in draft until the repeated questions are replaced with distinct source-backed questions, answer keys are independently checked, the master JSON is synchronized, Firestore Rules are tested and deployed, and Android tests pass.
