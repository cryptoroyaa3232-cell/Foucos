# FocusSync (React Web Application)

FocusSync is a multi-device digital wellbeing web application rewritten from Android (Kotlin + Jetpack Compose) into **React 19 + TypeScript + Vite + Tailwind CSS v4 + Express**.

## Core Features
- **Persian (RTL) & English (LTR)** localization with instant switching and bundled **Vazirmatn** and **Plus Jakarta Sans** typography.
- **Light / Dark / System** theming matching the original FocusSync & Digital Wellbeing palettes.
- **Home (Dashboard)**: Daily screen-time progress ring, sync pill and device count, offline reservation refresh, smart focus profiles, quick focus presets (15/25/50m), bedtime toggle, hourly bar chart, restricted apps with mindful pause prompts and test usage simulation, and smart habit recommendations.
- **Limits**: Wellbeing category donut chart, screen-time goal arc gauge, 12 collapsible categories with multi-select app picker, timer editor with daily/weekly/launch limits, pre-expiry alerts, recurring schedule windows, shared quota & strict mode toggles, and active timer management (toggle, edit, duplicate, delete).
- **Focus**: Daily goal & streak banner, Pomodoro / Deep Focus / Custom modes, live countdown ring, cross-device & strict mode toggles, pause/resume/end with strict confirmation, emergency override logging, and session history.
- **Stats (Analytics)**: Weighted Focus Score calculator (Screen Time 45%, Focus Goal 35%, Consistency 20%) with shareable summary, Daily/Weekly/Monthly trends, device comparison, top apps, and goals/achievements.
- **Devices**: Device groups, pairing modal, rename, remote lock/unlock, remote app block commands with SHA-256-style signatures, command acknowledgment, and tamper audit log.
- **Settings**: Categorized hub with Appearance & Language, Wellbeing & Bedtime, Battery & Sync diagnostics (including offline mode simulation), browser-adapted capability/permission toggles, and Privacy & Data reset controls.

## Tech Stack
- Frontend: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, `localStorage` persistence
- Backend: Express (`server.ts`) exposing `POST /api/recommendations` using `@google/genai` (`ai.interactions.create`, `gemini-helium`, server-side `GEMINI_API_KEY`)

## Scripts
- `npm run dev` — Starts the Express + Vite development server on port `3000` (`0.0.0.0`)
- `npm run build` — Builds the production React bundle to `dist/`
- `npm run start` — Serves the production app from `dist/` via Express
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`)
