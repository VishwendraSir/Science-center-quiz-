# SCIENCE CENTRE LEARNING HUB — GUIDED BY VISHWENDRA SIR

Complete CBSE / NCERT Class 8 AI-Powered Digital Learning Application built as an offline-first Progressive Web App (PWA).

## Key Features
- **Complete Class 8 NCERT Curriculum & Smart Notes**: Mathematics, Science, Social Science (History, Geography, Civics), English, Hindi, Sanskrit, Computer Science, General Knowledge, and Mental Ability & Reasoning — with English/Hindi switching, IndexedDB offline chapter downloads, bookmarks, personal notes, highlights, formula notebook, and printable revision sheets.
- **AI Personal Tutor**: Bilingual English & Hindi explanations at Basic, Intermediate, and Advanced levels with step-by-step math solving, daily-life examples, hints before reveal, practice questions, voice input/output, and automatic offline fallback without requiring paid APIs.
- **Modern Mathematics Lab (21 Tools)**: Interactive Number Line, Fraction Explorer, Decimal Visualizer, Percentage Calculator, Ratio & Proportion, Algebra Builder, Linear Equation Solver, Square/Cube Roots, Exponents, Geometry Construction, Triangle & Quadrilateral Explorers, Protractor, Area/Perimeter, Mensuration, 3D Shapes (Euler's formula), Graph Plotter, Probability Simulator, Formula Library, and Solution Checker.
- **Interactive Science Lab (16 Modules)**: Force & Pressure, Friction, Sound Waves, Light Reflection/Refraction, Electric Circuit & Liquid Tester, Chemical Reactions, Metals/Non-Metals, Cell Structure, Microorganisms, Reproduction, Adolescence, Crop Production, Combustion, Pollution & Conservation, Solar System, and Human Body Systems.
- **Smart Quiz & Exam System + Question Paper Generator**: Timed tests with Question Palette, Mark for Review, Negative Marking, instant explanations, and printable bilingual exam papers with automatic answer keys & marking schemes.
- **Centralized Voice Studio**: Shared singleton `SpeechSynthesis` controller supporting English, Hindi, and Bilingual playback with adjustable speed and zero overlapping audio.
- **Interactive Games (14), Social Science Maps (7 layers), Homework Centre, Smart Revision Centre & Role-Protected Teacher/Admin Console** (PIN: `1234`).

## Installation & Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

Optional AI enhancement: set `GEMINI_API_KEY` in `.env` (server-side only). When not configured, the application seamlessly uses its built-in offline NCERT Tutor engine.

## Production Build & Deployment
```bash
npm run build
npm start
```
