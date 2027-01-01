# LogicCraft — Powered by SYRA Solutions

A self-contained, visual, and gamified beginner-first coding platform designed for slow learners and non-CS students. Zero daily manual moderation required—everything runs directly in the browser with multi-user local persistence.

## Quick Start
1. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari) or serve locally via `python -m http.server 8000`.
2. *(Optional)* Host immediately on GitHub Pages, Netlify Drop, or Vercel by uploading this folder as a static site.

## Key Features
- **Public Home & Auth Gate**: Interactive mini live-trace preview on the homepage, public `LC-2026-PY-XXXXXX` certificate verification, and Sign In / Create Account modal with per-user progress stored in `localStorage`.
- **Home Dashboard**: Personalized greeting, progress bar, XP/level stats, and quick launchers.
- **Interactive Courses**: 6-lesson Python Basics track with split-pane analogies, visual SVG diagrams, 3-step hint ladder, built-in Python-subset interpreter, friendly error translator, and inline trace stepping.
- **Visual Lab (Trace Mode)**: Standalone line-by-line visualizer with Play/Pause, Prev/Next, `0.5x / 1x / 2x` speed control, animated variable memory boxes, and preset snippets.
- **Practice Arena**: Auto-graded Predict, Fix-the-Bug, and Code Puzzle challenges with XP rewards and hints.
- **Visual Cheat-Sheets**: Searchable W3Schools-style quick reference with a side-by-side Language Bridge (Python, C, Java, JavaScript).
- **Mini-Project Studio**: Guided auto-checked builds (CGPA Calculator, Attendance Tracker, Quiz Score Evaluator) showcased on the Profile.
- **Profile, Badges & Certificates**: Editable student name, 6 milestone badges, downloadable PNG certificate (`LC-2026-PY-XXXXXX`) with deterministic QR matrix, plus a `/verify` lookup panel.

## Accessibility & UI Controls
- Light / Dark theme toggle
- Focus Mode (hides sidebar and XP chrome inside lessons)
- Readable spacing toggle (accessibility-friendly letter/word spacing)
- Responsive desktop sidebar + mobile 5-tab bottom navigation
