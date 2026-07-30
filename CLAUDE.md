# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A children's Arabic learning web app with 50+ interactive games covering letters, numbers, words (speaking), and words (hearing). Arabic-only UI, multiple child profiles, speech recognition for pronunciation, tablet-first design as a PWA.

## Commands

```bash
npm run dev          # Start dev server (Vite HMR)
npm run build        # TypeScript check + production build
npm run preview      # Preview production build
npm run test:run     # Run Vitest tests
npm run test:e2e     # Run Playwright E2E tests
npm run lint         # ESLint
```

## Tech Stack

React 19 + TypeScript + Vite 7 | Tailwind CSS v4 | Zustand (state + localStorage persist) | react-router-dom v7 (lazy routes) | framer-motion | @dnd-kit | canvas-confetti | lucide-react | Web Speech API (Arabic TTS + speech recognition) | vite-plugin-pwa

## Architecture

### Game Framework (the most important concept)

Every game follows a uniform interface via `GameProps` (`src/features/games/types.ts`). Games are lazy-loaded React components registered in `src/features/games/registry.ts` with metadata (id, category, difficulty, mechanic, prerequisites).

**GameShell** (`src/features/game-engine/GameShell.tsx`) wraps every game component and provides:
- Shared header with score, timer, progress bar, back button
- `GameContext` (lifecycle: idle → playing → completed, score tracking, mistakes)
- `GameCompleteModal` with stars, confetti, accuracy, replay/next buttons

To add a new game:
1. Create folder: `src/features/games/<game-name>/<GameName>Game.tsx`
2. Component receives `GameProps`, wraps content in `<GameShell>`
3. Uses shared hooks (`useGameScore`, shared components from `shared/`)
4. Add entry to `registry.ts`
5. Add content data to `src/content/` if needed

### Routing
```
/                          → HomePage (profile selector / category grid)
/categories                → CategoriesPage
/categories/:categoryId    → CategoryPage (game list per category)
/play/:gameId              → GamePage (resolves game from registry, renders it)
/progress                  → ProgressPage (per-child stats)
```

### State (Zustand + localStorage)
- `profileStore` — multiple child profiles, active profile, stars, badges
- `progressStore` — per-child per-game progress (score, stars, times played, mistakes)
- `audioStore` — wraps AudioService singleton, speak() methods for any component

### Content Layer (`src/content/`)
Pure data, no React. `arabic/letters.ts` (28 letters with positional forms, diacritics, shape groups), `arabic/numbers.ts` (0-100), `words/` (animals, colors — more categories to add).

### Key Conventions
- Arabic-only UI text, RTL layout (`dir="rtl"` on `<html>`)
- Touch targets minimum 56px (`min-h-touch` / `min-h-touch-lg` tokens)
- Cairo Google Font for Arabic text
- Game IDs use kebab-case matching folder name
- Shared game components in `src/features/games/shared/components/`
