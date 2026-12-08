# 0003. Design System & Motion Foundation

**Date**: 2026-12-08
**Status**: Approved

## Summary

Establishes the frontend visual language, Tailwind CSS v4 design tokens, Light/Dark theme persistence, FeralUI & 21st.dev-inspired UI primitives, Lightswind-style summary chart components, and GSAP motion architecture for `frontend/`.

## Design Tokens & Theming

- **Tailwind CSS v4 CSS-first configuration** (`src/app/globals.css`) using `@theme` and OKLCH color tokens.
- **Palette**: Slate & Indigo neutral/brand system with semantic tokens:
  - `--color-background`, `--color-foreground`
  - `--color-card`, `--color-card-foreground`
  - `--color-primary` (Indigo), `--color-primary-foreground`
  - `--color-secondary`, `--color-muted`, `--color-accent`, `--color-destructive`, `--color-border`, `--color-ring`
  - Status & Priority semantic tokens (`Pending`, `Completed`, `Low`, `Medium`, `High`).
- **Dark Mode**: Class-based `@custom-variant dark (&:where(.dark, .dark *))` toggled via `ThemeProvider` (`localStorage` key `taskflow_theme`, falling back to `prefers-color-scheme`) with an inline anti-flicker script in `layout.tsx`.

## UI Primitives (FeralUI & 21st.dev-inspired)

Located in `src/components/ui/`:
- `Button`: Variants (`primary`, `secondary`, `outline`, `ghost`, `destructive`), sizes (`sm`, `md`, `lg`), loading spinner state, accessible focus rings (`focus-visible:ring-2`).
- `Card`: Clean bordered surface (`rounded-xl border border-border bg-card shadow-sm`) with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`.
- `Input` & `Textarea` & `Select`: Consistent height, border, focus ring, and inline error state (`aria-invalid`, `aria-describedby`).
- `Badge`: Pill badges for task `status` (`Pending` amber, `Completed` emerald) and `priority` (`Low` slate, `Medium` indigo, `High` rose).
- `Modal`: Accessible dialog with backdrop blur, Escape key & backdrop click dismissal, focus trap / initial focus, and GSAP/CSS scale-fade entrance.

## Lightswind-Style Data Visualization

Located in `src/components/dashboard/TaskSummaryCharts.tsx`:
- **Completion Progress Card**: Animated SVG circular progress ring + percentage & completed/total ratio.
- **Priority Breakdown Card**: Horizontal stacked/segmented distribution bars for `Low`, `Medium`, and `High` priorities with counts and percentages.

## GSAP Motion Architecture

- Centralized helper `src/lib/motion.ts` checking `window.matchMedia('(prefers-reduced-motion: reduce)')`.
- All component animations wrapped in `gsap.context(() => { ... }, containerRef)` inside `useEffect` and cleaned up via `ctx.revert()` on unmount.
- Entrance animations for auth cards, navbar/header, summary charts, and staggered task card entrances.
