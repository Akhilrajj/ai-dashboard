# AI Dashboard Builder

A dynamic Angular application that generates interactive dashboards from natural language prompts. Users type descriptions like "Create revenue chart and users table", and the app automatically renders fully functional widgets with drag-and-drop capabilities.

## Features

- **Prompt-driven widget generation** — Describe what you want, get widgets instantly
- **Three widget types** — Charts (bar, line, pie, doughnut), Tables (sortable), Stat Cards (with trends)
- **Drag & drop grid** — Rearrange and resize widgets freely
- **Widget configuration panel** — Edit widget properties inline
- **Multiple dashboards** — Create, switch, rename, delete dashboards
- **Dark mode** — Full theme toggle with CSS custom properties
- **Undo/Redo** — Full command pattern with Ctrl+Z / Ctrl+Shift+Z support
- **Export** — Download dashboards as JSON or PDF
- **Real-time preview** — See widget types as you type your prompt
- **LocalStorage persistence** — Dashboards survive browser refresh
- **Angular animations** — Smooth transitions on widget add/remove/edit

## Tech Stack

| Technology | Purpose |
|---|---|
| Angular 18 | Frontend framework (standalone components, signals) |
| Chart.js + ng2-charts | Chart rendering |
| angular-gridster2 | Drag & drop grid layout |
| OpenAI API | AI-powered prompt parsing (optional) |
| jsPDF + html2canvas | PDF export |
| SCSS + CSS Variables | Theming system |
| Jasmine/Karma | Unit testing |

## Getting Started

### Prerequisites

- Node.js 18+
- Angular CLI (`npm install -g @angular/cli`)

### Installation

```bash
git clone <repository-url>
cd ai-dashboard-builder
npm install
```

### OpenAI API Key (Optional)

To enable AI-powered widget generation, add your API key in `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  openaiApiKey: 'sk-your-api-key-here'
};
```

Without an API key, the app uses a smart local parser that maps common keywords to widget types.

### Development Server

```bash
ng serve
```

Navigate to `http://localhost:4200/`.

### Running Tests

```bash
ng test
```

### Production Build

```bash
ng build
```

## Architecture

```
src/app/
├── core/
│   ├── models/          # TypeScript interfaces (Widget, Dashboard)
│   └── services/        # Business logic services
│       ├── ai.service          # Prompt → widget config (OpenAI or local)
│       ├── dashboard.service   # Dashboard & widget state (signals)
│       ├── command.service     # Undo/Redo command pattern
│       ├── storage.service     # LocalStorage persistence
│       └── theme.service       # Dark/light mode toggle
├── layout/
│   ├── header/          # Top nav, theme toggle, undo/redo, export
│   └── sidebar/         # Dashboard list, navigation
├── features/
│   ├── dashboard/       # Dashboard page, prompt input, widget host, config panel
│   └── widgets/         # Chart, Table, Stat widget components
└── shared/
    ├── animations/      # Reusable Angular animations
    └── pipes/           # Utility pipes
```

### Data Flow

```
User Prompt → AIService → DashboardService → WidgetHostComponent → Chart/Table/Stat
```

### State Management

Uses Angular **signals** for reactive state — no external state management library needed:

- `DashboardService.dashboards` — signal holding all dashboards
- `DashboardService.activeDashboard` — computed signal for current dashboard
- `DashboardService.activeWidgets` — computed signal for current widgets
- `CommandService.undoStack/redoStack` — signals for command history

## Sample Prompts

| Prompt | Result |
|---|---|
| "Create revenue chart and users table" | Bar chart + sortable table |
| "Show KPI stats, sales chart, and product data table" | Stat card + chart + table |
| "Create a pie chart of market distribution" | Pie chart widget |
| "Display total count and line graph" | Stat card + line chart |

## License

MIT
"# ai-dashboard" 
