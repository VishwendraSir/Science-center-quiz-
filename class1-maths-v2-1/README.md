CLASS 1 MATHS SMART LEARNING APP V2.1

Offline-ready workbook app based on the supplied 51-page workbook images.

Files: index.html and pages/ (51 original workbook page images).

Features: student/school profile, 51-page viewer, page completion, progress stars, drawing overlay, question-wise practice (5 generic answer slots per selected page), teacher-entered answer key, local checking, Hindi speech feedback where supported, local progress, JSON report export, editable school header and teacher PIN.

Source limitations: the supplied workbook PDF is image-based and contains no machine-readable answer key. Teachers must enter answers from the workbook. The ZIP has 51 images only, so printed source pages beyond 51 are not present; this app does not fabricate them. Five slots are generic and must be checked against the actual printed question count.

Privacy/security: student profiles, progress, answers, answer keys, and PIN are stored only in this browser's localStorage. No cloud sync is implemented. Export reports for backup. The teacher PIN is only a local UI gate, not secure authentication; browser data can be inspected by a technically capable user.

Deployment: keep index.html beside pages/ and serve the folder using GitHub Pages or open index.html locally.