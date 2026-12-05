# V14.2 — 6,500-question authentic rebuild plan

## Locked target
- Keep exactly 6,500 questions: 13 chapters × 500 entries.
- Keep the existing application-facing chapter JSON contract until a complete replacement chapter passes validation.
- Do not publish partial replacement batches into production chapter files.
- Each replacement must be distinct in concept and wording, bilingual, answer-keyed, explained in both languages, and mapped to an inspectable official source.
- Do not claim a question is an actual UP Board past-paper question unless its exact paper, year, question number and official source are recorded.

## Official source hierarchy
1. NCERT Class X Science, Reprint 2026–27, chapter-level PDF. Use it as the concept and syllabus reference. Questions must be newly authored; do not reproduce textbook passages, exercises or question wording. NCERT's copyright notice prohibits republication of its material.
2. UPMSP Class 10 Science Model Paper, session 2026–27 (subject code 931). Use it to align the assessment pattern and difficulty, not to copy the paper.
3. UPMSP official question-bank and syllabus pages, when a Class 10 Science resource is available and can be individually identified. Record exact URLs and page/question locators. Do not infer provenance from a generic portal page.

## Current NCERT chapter map (2026–27 edition)
| App chapter | Official chapter title | PDF page range |
|---:|---|---:|
| 1 | Chemical Reactions and Equations | 1–16 |
| 2 | Acids, Bases and Salts | 17–36 |
| 3 | Metals and Non-metals | 37–57 |
| 4 | Carbon and its Compounds | 58–78 |
| 5 | Life Processes | 79–99 |
| 6 | Control and Coordination | 100–112 |
| 7 | How do Organisms Reproduce? | 113–127 |
| 8 | Heredity | 128–133 |
| 9 | Light – Reflection and Refraction | 134–160 |
| 10 | The Human Eye and the Colourful World | 161–170 |
| 11 | Electricity | 171–194 |
| 12 | Magnetic Effects of Electric Current | 195–207 |
| 13 | Our Environment | 208–217 |

## Per-chapter distribution (preserve existing totals)
- 250 MCQ / assertion-reason / application / numerical / diagram-based entries.
- 125 original concept-practice entries (do not label these as verbatim NCERT questions).
- 125 original board-pattern descriptive entries (do not label these as actual UP Board questions without exact official-paper provenance).

## Required fields per replacement
- Stable unique id and chapter id.
- Hindi and English question stems.
- Hindi and English options for MCQs; no mixed-language option strings.
- Correct answer index and explicit answer text.
- Hindi and English explanation.
- Type, marks where applicable, difficulty and learning objective.
- `provenance.source_id`, exact official URL, chapter/section/page locator, and source edition/session.
- `question_origin: original`; `source_status: source-mapped`; `review_status` must distinguish automated checks from teacher approval.

## Quality gates
1. Parse and schema validation.
2. Unique IDs across all chapters.
3. Exact duplicate and normalized near-duplicate checks across Hindi and English stems.
4. MCQ option count and answer-index validation.
5. Bilingual completeness and language-purity checks (Hindi field must not silently contain English option text and vice versa).
6. Scientific answer-key and explanation verification against cited source.
7. Scope check against the 2026–27 chapter contents.
8. Teacher review sign-off before production replacement.
9. Full application regression tests, including Hindi-only, English-only and Both modes.

## Rebuild progress (isolated candidate batches; not production)

- Chapter 1 batch 01: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_01.json`.
- Chapter 1 batch 02: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_02.json`.
- Chapter 1 batch 03: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_03.json`.
- Chapter 1 batch 04: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_04.json`.
- Chapter 1 batch 05: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_05.json`.
- Chapter 1 batch 06: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_06.json`.
- Chapter 1 batch 07: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_07.json`.
- Chapter 1 batch 08: 20 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_08.json` (questions 141–160).
- Chapter 1 batch 09: 50 original bilingual MCQs in `question_bank_rebuild/chapter_01_batch_09.json` (questions 161–210), as requested.
- Automated validation across batches 01–09: 210/210 unique IDs, 210/210 unique normalized English stems and 210/210 unique normalized Hindi stems; all entries have four Hindi and four English options, valid answer indices, answer text aligned with the selected option in both languages, bilingual explanations, and source locators. This is a structural/content-consistency check, not independent teacher sign-off.
- Batch 04 covers equation balancing, equation notation, combination and exothermic reactions, decomposition, displacement, precipitation, redox, corrosion and rancidity.
- Batch 05 covers magnesium ribbon preparation, reaction indicators, word-equation notation, conservation of atoms, balancing rules, state symbols, reaction conditions, combination, combustion, respiration, decomposition, photolysis, electrolysis and endothermic reactions.
- Batch 06 covers thermal and photolytic decomposition, displacement, precipitation and double displacement, electron-based oxidation/reduction, redox reactions, rancidity and corrosion prevention.
- Batch 07 covers corrosion examples, food preservation, oxidation/reduction, oxidising and reducing agents, precipitation, displacement, combination and decomposition reaction conditions.
- Option/answer text alignment issues in batch 04 and a repeated Hindi stem in batch 05 were caught during validation and corrected before marking the candidate set structurally valid.
- These are newly authored, source-mapped candidates, not verbatim NCERT exercises or actual UP Board past-paper questions. Teacher answer-key review is still required.
- Batch 08 covers balanced-equation atom counts, state symbols, heat notation, combination and decomposition examples, photodecomposition, electrolysis, gas-evolution notation, double displacement, precipitation, exothermic reactions, respiration, redox and corrosion/rancidity prevention.
- Batch 09 contains 50 questions (not 20): additional equation interpretation, electrolysis electrodes, thermal decomposition products, displacement applications, precipitation observations, electron-transfer roles, corrosion protection, food preservation, and reaction evidence. Duplicate Hindi wording detected in the first pass was replaced before final validation.
- Current authored candidate count: 210 / 6,500 (3.23%). Remaining: 6290.
- No production chapter file has been replaced.

## Official references
- NCERT Class X Science 2026–27, Chapter 1: https://ncert.nic.in/textbook/pdf/jesc101.pdf
- NCERT textbook catalogue: https://ncert.nic.in/textbook.php
- UPMSP Board Model Paper portal: https://upmsp.edu.in/Board_ModelPaper.aspx
- UPMSP Class 10 Science Model Paper 2026–27: https://upmsp.edu.in/Downloads/ModelPaper/class10/931-Science.pdf
- UPMSP Question Bank portal: https://upmsp.edu.in/Board_QuestionBank.aspx
