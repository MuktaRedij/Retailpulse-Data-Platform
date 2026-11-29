# RetailPulse — Cloud Data Platform

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-hrfvzlxs)

RetailPulse is a full-stack retail analytics and data engineering platform built for modern data teams. It provides an end-to-end view of the data lifecycle — from source ingestion through ETL/ELT pipelines, quality monitoring, warehouse modeling, and business analytics — all within a single, responsive web application.

## Features

### Platform Shell

- Global search with grouped results spanning pipelines, warehouse tables, data sources, products, and pages
- Breadcrumb navigation tracking the current section
- Date range picker (24 hours through year to date) in the header
- Manual refresh control with spinning indicator and last-refreshed timestamp
- Notification dropdown with severity-tagged platform events
- Collapsible sidebar with mobile overlay and user account menu

### Dashboard

- KPI cards with sparklines for revenue, orders, AOV, and active customers
- Revenue trend chart with daily / weekly / monthly granularity toggle
- Revenue breakdown by category and region
- Pipeline health summary with status indicators
- AI-generated business insight banner

### Data Engineering

- **Data Sources** — Card grid of connected sources (PostgreSQL, Shopify API, GCS, BigQuery, CSV) with connection testing, configuration, and an "Add Data Source" dialog
- **Data Pipelines** — Filterable, paginated table of ETL/ELT pipelines with status, type, source, and schedule filters; "Create Pipeline" dialog
- **Pipeline Detail** — Visual DAG diagram of pipeline stages, execution history table, log viewer with copy/download, and a node detail side panel
- **Data Quality** — Overall quality score gauge, per-metric score cards with trend, 30-day quality trend chart, and a failed-checks table with severity badges and a detail drawer
- **Data Models** — Interactive star schema visualization showing fact and dimension tables with column schemas, primary/foreign key indicators, and relationship listings
- **Data Lineage** — Vertical flow diagram tracing data through six layers (Source → Raw → Staging → Transformation → Analytics → AI) with per-node detail panels

### Analytics

- **Sales Analytics** — Revenue KPIs, trend line chart, category/region bar charts, payment-method pie chart, top-products table, and CSV export
- **Customer Analytics** — Customer growth chart, segment pie chart, geographic distribution table, retention trend, and a customer directory
- **Product Analytics** — Top products by revenue, category performance bar chart, and a product performance table with stock status indicators

### AI Insights

- Natural language question interface with suggested prompts
- Tabbed results showing answer, generated SQL, raw data table, and a plain-English explanation
- Copy-to-clipboard for SQL queries

### System

- **Activity Logs** — Filterable event log showing platform events, pipeline runs, and user activity with status badges
- **Settings** — Tabbed configuration for general workspace, data defaults, notification preferences, and security

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3 + shadcn/ui |
| Charts | Recharts |
| Icons | Lucide React |
| Routing | React Router 7 |
| Notifications | Sonner |
| Backend | Supabase (PostgreSQL, Auth, Edge Functions) |

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI primitives (KpiCard, ChartCard, StatusBadge, etc.)
│   ├── layout/          # App shell (AppLayout, Header, Sidebar)
│   └── ui/              # shadcn/ui component library
├── data/
│   └── mockData.ts      # Seed data for all platform views
├── hooks/
│   ├── useFetch.ts      # Generic async data fetching hook
│   └── use-toast.ts     # Toast notification hook
├── lib/
│   └── utils.ts         # Formatting helpers (currency, dates, CSV export, etc.)
├── pages/
│   ├── DashboardPage.tsx
│   ├── DataSourcesPage.tsx
│   ├── PipelinesPage.tsx
│   ├── PipelineDetailPage.tsx
│   ├── DataQualityPage.tsx
│   ├── DataModelsPage.tsx
│   ├── DataLineagePage.tsx
│   ├── AnalyticsPages.tsx     # Sales, Customer, Product analytics
│   ├── AIInsightsPage.tsx
│   └── SystemPages.tsx        # Activity Logs, Settings
├── services/            # Data access layer (API/mocking layer)
├── types/
│   └── index.ts         # All TypeScript domain types
├── App.tsx              # Route definitions
└── main.tsx             # Application entry point
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or your preferred package manager

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build

```bash
npm run build
```

Outputs production assets to `dist/`.

### Preview Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

### Type Check

```bash
npm run typecheck
```

## Routes

| Path | Page |
|------|------|
| `/` | Dashboard |
| `/data-sources` | Data Sources |
| `/pipelines` | Pipelines list |
| `/pipelines/:id` | Pipeline detail |
| `/data-quality` | Data Quality |
| `/data-models` | Data Models |
| `/data-lineage` | Data Lineage |
| `/analytics/sales` | Sales Analytics |
| `/analytics/customers` | Customer Analytics |
| `/analytics/products` | Product Analytics |
| `/ai-insights` | AI Business Insights |
| `/activity` | Activity Logs |
| `/settings` | Settings |

## Domain Model

The platform models a retail business with the following core entities:

- **Customers** — Segmented (High Value, Loyal, At Risk, New, Dormant) across Indian regions
- **Products** — Categorized with revenue, units sold, growth, and stock status
- **Orders** — Linked to customers and products with payment methods (UPI, Credit Card, etc.)
- **Pipelines** — Batch / ELT / Streaming with DAG nodes, runs, and logs
- **Data Sources** — Databases, REST APIs, object storage, cloud warehouses, and files
- **Data Quality Checks** — Severity-tagged validations with rules and failed-row tracking
- **Data Model** — Star schema with fact_orders and dimension tables (customer, product, date, payment)

## Design System

The UI uses a custom Tailwind theme with:

- 6 color ramps (primary, secondary, accent, success, warning, error) plus neutral tones
- 8px spacing system
- Collapsible sidebar with mobile overlay
- Toast notifications via Sonner
- Consistent card, table, badge, and chart components
- Responsive layout from mobile to desktop

## License

Private — RetailPulse
