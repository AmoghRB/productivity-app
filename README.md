# Pulse Desk (Next.js)

<!-- Beginner note: this document helps you run and understand the project quickly. -->

This is a Next.js productivity app with task, kanban, calendar, and settings screens.

## Getting Started

<!-- Why this section exists: these are the minimum steps to run locally. -->

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open `http://localhost:3000`.

## Project Structure

<!-- 🔥 IMPORTANT - Understand this: these folders map to core app responsibilities. -->

- `src/app`: App Router routes and global layout/styles.
- `src/components`: Feature and shared UI components.
- `src/store`: Zustand global state and persistence logic.
- `src/lib`: Shared helpers (models, date utilities, class helpers, IDs).
- `src/hooks`: Reusable React hooks.

## Notes for Learning

<!-- 🧪 TRY EDITING THIS: duplicate a page route under src/app to learn App Router quickly. -->

- Start with `src/store/useAppStore.ts` to understand how data changes.
- Then read `src/components` feature files to see how UI calls store actions.
- Check `src/app/layout.tsx` to understand shell-level composition.

<!-- File summary:
- Responsible for onboarding developers to run and navigate the codebase.
- Deeply understand structure + startup flow before changing feature logic. -->
