# Project memory

## Product intent & audience

- Production-grade analytics/data platform with distinct functional areas: Dashboard, Data Engineering, Analytics, AI Insights, and System.
- App is structured as a multi-route SPA; README.md is maintained as living documentation of features, routes, and tech stack.
- Exact product name and target audience (internal teams vs. external customers) not yet confirmed.

## Brand personality & voice

- Insufficient explicit signal this turn; design philosophy and visual standards are governed by authoritative `.bolt/prompt`.

## Visual design & UX direction

- Platform shell pattern with: global search bar, breadcrumb navigation, date range picker, refresh control, notifications dropdown, collapsible sidebar, and user menu — these are app-wide, cross-page features.
- Functional sections each appear as routed pages: Dashboard, Data Engineering, Analytics, AI Insights, System.
- UI built with Tailwind CSS + shadcn/ui + Lucide React icons (per template/prompt constraints); no extra UI/icon packages introduced.

## Decisions, constraints & rationale

- Framework: Vite + React (JSX).
- UI stack fixed to Tailwind, shadcn/ui, Lucide React; additional packages avoided unless explicitly requested.
- README updated by verifying claimed features against actual code before documenting; previously missed platform-shell features were added in a dedicated "Platform Shell" section.
- Existing README content (Dashboard, Data Engineering, Analytics, AI Insights, System, tech stack, routes) was validated as accurate and left unchanged.

## Open questions & assumptions

- Product name/branding not confirmed.
- Specific color palette, typography, and spacing system not yet explicitly decided beyond shadcn/ui defaults.
- Whether audience is internal operators, engineers, or external customers remains unconfirmed.
- No backend/API details or data-source assumptions have surfaced yet.