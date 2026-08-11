// Core domain types for the RetailPulse platform.

export type Region = 'West' | 'North' | 'South' | 'East';
export type CustomerSegment = 'High Value' | 'Loyal' | 'At Risk' | 'New' | 'Dormant';
export type OrderStatus = 'Completed' | 'Processing' | 'Cancelled' | 'Refunded';
export type PaymentMethod = 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Cash on Delivery';

export interface Customer {
  id: string;
  customerName: string;
  city: string;
  state: string;
  region: Region;
  segment: CustomerSegment;
  signupDate: string; // ISO
  email: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string; // ISO
  status: 'Active' | 'Inactive';
}

export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  price: number;
  unitsSold: number;
  revenue: number;
  growth: number; // percentage
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  category: string;
  region: Region;
  date: string; // ISO
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
}

// ---- Data Engineering ----

export type PipelineStatus = 'SUCCESS' | 'RUNNING' | 'FAILED' | 'WARNING';
export type PipelineType = 'Batch' | 'ELT' | 'Streaming';

export interface Pipeline {
  id: string;
  name: string;
  source: string;
  destination: string;
  type: PipelineType;
  schedule: string;
  lastRun: string; // ISO
  duration: string; // human-readable, e.g. "4m 32s"
  durationSeconds: number;
  status: PipelineStatus;
  recordsProcessed: number;
  description?: string;
}

export interface PipelineRun {
  runId: string;
  startedAt: string; // ISO
  duration: string;
  records: number;
  status: PipelineStatus;
}

export interface PipelineDagNode {
  id: string;
  label: string;
  type: 'source' | 'extract' | 'validate' | 'storage' | 'warehouse' | 'transform' | 'fact';
  status: PipelineStatus;
  duration: string;
  icon?: string;
}

export interface PipelineDag {
  pipelineId: string;
  nodes: PipelineDagNode[];
  edges: { from: string; to: string }[];
}

export interface PipelineLog {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
}

export interface PipelineDetails {
  pipeline: Pipeline;
  dag: PipelineDag;
  runs: PipelineRun[];
  logs: PipelineLog[];
}

// ---- Data Sources ----

export type DataSourceType =
  | 'Database'
  | 'REST API'
  | 'Object Storage'
  | 'Cloud Data Warehouse'
  | 'File';
export type DataSourceStatus = 'Connected' | 'Available' | 'Error' | 'Syncing';

export interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  status: DataSourceStatus;
  lastSync: string; // ISO
  recordCount: number;
  description: string;
  icon: string; // lucide icon name
  config: Record<string, string>;
}

// ---- Data Quality ----

export type QualitySeverity = 'High' | 'Medium' | 'Low';

export interface DataQualityMetric {
  name: string;
  score: number; // percentage
  change: number; // percentage points
}

export interface DataQualityCheck {
  id: string;
  name: string;
  dataset: string;
  failedRows: number;
  severity: QualitySeverity;
  description: string;
  rule: string;
  lastChecked: string; // ISO
}

export interface DataQualitySummary {
  overallScore: number;
  change: number;
  metrics: DataQualityMetric[];
  trend: { date: string; score: number }[];
  failedChecks: DataQualityCheck[];
}

// ---- Data Models ----

export type ModelTableType = 'Fact' | 'Dimension';

export interface ModelColumn {
  name: string;
  type: string;
  isKey?: boolean;
  description?: string;
}

export interface ModelTable {
  id: string;
  name: string;
  type: ModelTableType;
  rows: number;
  columns: ModelColumn[];
  description: string;
}

export interface ModelRelationship {
  from: string; // table id
  to: string; // table id
  fromColumn: string;
  toColumn: string;
  cardinality: string;
}

export interface DataModel {
  name: string;
  description: string;
  tables: ModelTable[];
  relationships: ModelRelationship[];
}

// ---- Data Lineage ----

export type LineageLayer =
  | 'source'
  | 'raw'
  | 'staging'
  | 'transformation'
  | 'analytics'
  | 'ai';

export interface LineageNode {
  id: string;
  label: string;
  layer: LineageLayer;
  source?: string;
  destination?: string;
  columns?: string[];
  rowCount?: number;
  lastUpdated?: string; // ISO
  status?: PipelineStatus;
}

export interface LineageEdge {
  from: string;
  to: string;
}

export interface DataLineage {
  nodes: LineageNode[];
  edges: LineageEdge[];
}

// ---- Analytics ----

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  trend: number; // percentage
  trendLabel: string;
  icon: string;
  sparkline: number[];
  accent: 'primary' | 'success' | 'warning' | 'info' | 'destructive';
}

export interface TimeSeriesPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface CategoryBreakdown {
  name: string;
  value: number;
  percentage: number;
}

export interface DashboardData {
  kpis: KpiMetric[];
  revenueSeries: {
    daily: TimeSeriesPoint[];
    weekly: TimeSeriesPoint[];
    monthly: TimeSeriesPoint[];
  };
  revenueByCategory: CategoryBreakdown[];
  revenueByRegion: CategoryBreakdown[];
  pipelines: Pipeline[];
  pipelineSummary: {
    total: number;
    healthy: number;
    running: number;
    failed: number;
  };
  insight: string;
}

export interface SalesAnalytics {
  kpis: KpiMetric[];
  revenueTrend: TimeSeriesPoint[];
  ordersTrend: TimeSeriesPoint[];
  revenueByCategory: CategoryBreakdown[];
  revenueByRegion: CategoryBreakdown[];
  topProducts: Product[];
  revenueByPaymentMethod: CategoryBreakdown[];
}

export interface CustomerAnalytics {
  kpis: KpiMetric[];
  customerGrowth: { date: string; total: number; new: number }[];
  newVsReturning: { name: string; value: number; percentage: number }[];
  segments: { name: CustomerSegment; value: number; percentage: number }[];
  geographicDistribution: { city: string; customers: number; percentage: number }[];
  retentionTrend: { month: string; rate: number }[];
  customers: Customer[];
}

export interface ProductAnalytics {
  kpis: KpiMetric[];
  topByRevenue: Product[];
  topByQuantity: Product[];
  categoryPerformance: { category: string; revenue: number; units: number; growth: number }[];
  profitability: { name: string; revenue: number; cost: number; profit: number; margin: number }[];
  products: Product[];
}

// ---- AI ----

export interface AIQuery {
  id: string;
  question: string;
  answer: string;
  sql: string;
  data: Record<string, string | number>[];
  explanation: string;
  timestamp: string; // ISO
}

export interface AISuggestedQuestion {
  question: string;
  icon: string;
}

// ---- Activity ----

export interface ActivityLogEntry {
  id: string;
  timestamp: string; // ISO
  event: string;
  component: string;
  user: string;
  status: PipelineStatus | 'INFO';
}

// ---- Search ----

export interface SearchResult {
  category: 'Pipelines' | 'Tables' | 'Data Sources' | 'Products' | 'Analytics';
  title: string;
  description: string;
  path: string;
}

// ---- Generic ----

export interface DateRangeOption {
  label: string;
  value: string;
}
