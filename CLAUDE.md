# CLAUDE.md — AI Dashboard Builder Project Context

## Project Owner
Akhil (when user types "akhil" they are resuming this project)

## Project Overview
AI Dashboard Builder — a standalone Angular portfolio/resume project at `D:\ai-dashboard-builder`.
Users type natural language prompts (e.g., "Create revenue chart and users table") and get dynamic dashboard widgets (charts, tables, stat cards) rendered in a drag-and-drop grid.

**NOT part of the QuoteCX project** at `D:\UIRepositories\quoteui`. This is a completely separate project.

## Tech Stack
- **Angular 18** (standalone components, signals, new control flow `@if/@for/@switch`)
- **Chart.js 4 + ng2-charts 6** — chart rendering
- **angular-gridster2 v18.0.1** — drag & drop 12-column grid (ScrollVertical, CompactUpAndLeft)
- **Google Gemini SDK** (`@google/generative-ai`) — AI integration (with local parser fallback)
- **jsPDF + html2canvas** — PDF export
- **RxJS** — debounced real-time preview
- **Angular Animations** — enter/leave, slide, fade, stagger

## AI Integration Status
- **Gemini API** is wired up in `ai.service.ts` with model fallback chain: `gemini-2.0-flash` → `gemini-1.5-flash` → local parser
- **Gemini API key** is set in `src/environments/environment.ts` but hits `limit: 0` (free tier quota issue — needs billing enabled at Google Cloud Console)
- **Local parser** works as fallback — generates widgets from keyword detection (chart, table, stat, revenue, users, etc.)
- **Enhancement needed**: Local parser should be expanded to handle many more prompt categories (weather, finance, HR, e-commerce, fitness, etc.) to feel like real AI
- OpenAI SDK was removed; `@google/generative-ai` is installed

## Features Implemented
1. **Prompt-driven widget generation** — type text, get dashboard widgets
2. **Real-time preview** — debounced preview chips show what widgets will be created as you type
3. **Drag & drop grid** — 12-column gridster layout, resize/reposition widgets
4. **Widget types**: Chart (bar/line/pie/doughnut), Table (sortable), Stat cards (with trend arrows)
5. **Widget CRUD** — edit via slide-in config panel, delete with X button
6. **Multiple dashboards** — sidebar with dashboard list, create/delete/switch
7. **Dark mode** — full CSS variable theme system, toggle in header
8. **Export** — JSON download + PDF export (jsPDF + html2canvas)
9. **Undo/Redo** — Command pattern with Ctrl+Z / Ctrl+Shift+Z keyboard shortcuts
10. **Animations** — enter/leave transitions, fade, slide, stagger
11. **Lazy loading** — dashboard route loaded via `loadComponent`
12. **Persistence** — localStorage via StorageService

## Project Structure
```
src/app/
├── app.component.ts/html/scss          — Shell: header + sidebar + router-outlet
├── app.config.ts                        — provideAnimations(), provideRouter()
├── app.routes.ts                        — Lazy-loaded dashboard route
├── core/
│   ├── models/
│   │   ├── widget.model.ts              — Widget, ChartWidgetConfig, TableWidgetConfig, StatWidgetConfig
│   │   └── dashboard.model.ts           — Dashboard interface
│   └── services/
│       ├── storage.service.ts           — localStorage CRUD
│       ├── theme.service.ts             — Signal-based dark/light toggle
│       ├── dashboard.service.ts         — Central state (signals, computed, effect for auto-save)
│       ├── command.service.ts           — Undo/redo command pattern
│       └── ai.service.ts               — Gemini API + local keyword parser fallback
├── layout/
│   ├── header/header.component.ts/html/scss    — Logo, dashboard name edit, undo/redo, export, theme toggle
│   └── sidebar/sidebar.component.ts/html/scss  — Collapsible, dashboard list, new/delete
├── features/
│   ├── dashboard/
│   │   ├── dashboard-page.component.ts/html/scss       — Orchestrator
│   │   ├── prompt-input/prompt-input.component.ts/html/scss  — Text input + preview
│   │   ├── widget-host/widget-host.component.ts/html/scss    — Gridster container + empty state
│   │   └── widget-config/widget-config-panel.component.ts/html/scss — Slide-in editor
│   └── widgets/
│       ├── chart-widget/chart-widget.component.ts/html/scss  — Chart.js rendering
│       ├── table-widget/table-widget.component.ts/html/scss  — Sortable HTML table
│       └── stat-widget/stat-widget.component.ts/html/scss    — Stat card with trend
└── shared/
    ├── animations/widget.animations.ts  — widgetEnterLeave, slideInRight, fadeIn, listStagger
    └── pipes/truncate.pipe.ts
```

## All Components Use 3-File Pattern
Every component has separate `.ts`, `.html`, `.scss` files using `templateUrl` and `styleUrl` (standard Angular enterprise convention). No inline templates remain.

## Tests
Spec files exist for: `storage.service`, `theme.service`, `ai.service`, `dashboard.service`, `command.service`, `app.component`

## Critical CSS Fixes Applied
- `router-outlet` hidden via `display: none`, sibling component gets `flex: 1` via `router-outlet + *` selector (in app.component.scss)
- Flex height chain: app-shell → app-body → main-content → router-outlet+* → dashboard-page → widget-host → gridster
- `gridster { min-height: 500px }` to prevent zero-height collapse

## Known Issues / History
- **npm registry**: User normally uses Verdaccio (`localhost:4873`). For this project, switched to public npm. User will switch back after.
- **angular-gridster2**: Must use v18.0.1 (not v21) to match Angular 18
- **Gemini free tier**: API key is set but gets `limit: 0` error. Needs billing enabled at Google Cloud Console, or use enhanced local parser instead.
- **Do NOT run `ng serve`, `ng build`, or `ng test`** — always ask the user to do it (per user preference in global CLAUDE.md)

## Pending Enhancements
1. **Enhance local parser** — add more prompt categories (weather, finance, HR, e-commerce, fitness, social media, etc.) with rich realistic data so it feels like real AI
2. **Fix Gemini quota** — user needs to enable billing at Google Cloud Console (or just rely on enhanced local parser)

## Dev Commands
```bash
cd D:\ai-dashboard-builder
npm start          # ng serve (port 4200)
npm test           # Karma/Jasmine tests
npm run build      # Production build
```

## Package Dependencies (key ones)
- `angular-gridster2: ^18.0.1`
- `chart.js: ^4.5.1`
- `ng2-charts: ^6.0.1`
- `@google/generative-ai` (Gemini SDK)
- `html2canvas: ^1.4.1`
- `jspdf: ^4.2.0`
- `@angular/cdk: ^18.2.14`
