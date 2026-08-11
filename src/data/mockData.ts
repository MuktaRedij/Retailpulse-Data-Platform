import type {
  Customer,
  Product,
  Order,
  Pipeline,
  PipelineDetails,
  PipelineDag,
  PipelineRun,
  PipelineLog,
  DataSource,
  DataQualitySummary,
  DataModel,
  DataLineage,
  DashboardData,
  SalesAnalytics,
  CustomerAnalytics,
  ProductAnalytics,
  ActivityLogEntry,
  AIQuery,
  AISuggestedQuestion,
  Region,
  CustomerSegment,
  PaymentMethod,
  OrderStatus,
  TimeSeriesPoint,
  CategoryBreakdown,
} from '@/types';
import { seededRandom } from '@/lib/utils';

// ---- Static reference data ----

export const CITIES: { city: string; state: string; region: Region }[] = [
  { city: 'Mumbai', state: 'Maharashtra', region: 'West' },
  { city: 'Pune', state: 'Maharashtra', region: 'West' },
  { city: 'Ahmedabad', state: 'Gujarat', region: 'West' },
  { city: 'Delhi', state: 'Delhi', region: 'North' },
  { city: 'Kolkata', state: 'West Bengal', region: 'East' },
  { city: 'Bengaluru', state: 'Karnataka', region: 'South' },
  { city: 'Chennai', state: 'Tamil Nadu', region: 'South' },
  { city: 'Hyderabad', state: 'Telangana', region: 'South' },
];

export const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Sports',
  'Beauty',
  'Grocery',
] as const;

export const REGIONS: Region[] = ['West', 'North', 'South', 'East'];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Cash on Delivery',
];

// ---- Customers (42,817 total — we generate a representative sample) ----

const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan',
  'Krishna', 'Ishaan', 'Ananya', 'Aadhya', 'Diya', 'Saanvi', 'Pari', 'Myra',
  'Anika', 'Navya', 'Kiara', 'Aanya', 'Rohan', 'Karan', 'Neha', 'Pooja',
  'Rahul', 'Sneha', 'Amit', 'Priya', 'Sanjay', 'Kavya', 'Manish', 'Ritu',
];
const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Gupta', 'Reddy', 'Nair', 'Iyer', 'Singh',
  'Mehta', 'Joshi', 'Rao', 'Das', 'Bose', 'Kapoor', 'Khanna', 'Malhotra',
];

function generateCustomers(count: number): Customer[] {
  const rand = seededRandom(42);
  const customers: Customer[] = [];
  for (let i = 0; i < count; i++) {
    const cityInfo = CITIES[Math.floor(rand() * CITIES.length)];
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const name = `${first} ${last}`;
    const segments: CustomerSegment[] = ['High Value', 'Loyal', 'At Risk', 'New', 'Dormant'];
    const segment = segments[Math.floor(rand() * segments.length)];
    const signupYear = 2021 + Math.floor(rand() * 4);
    const signupMonth = 1 + Math.floor(rand() * 12);
    const signupDay = 1 + Math.floor(rand() * 28);
    const totalOrders = Math.floor(rand() * 80) + 1;
    const totalSpent = Math.floor(rand() * 250000) + 2000;
    const lastOrderDaysAgo = Math.floor(rand() * 120);
    const lastOrderDate = new Date();
    lastOrderDate.setDate(lastOrderDate.getDate() - lastOrderDaysAgo);
    customers.push({
      id: `CUST-${String(i + 1).padStart(5, '0')}`,
      customerName: name,
      city: cityInfo.city,
      state: cityInfo.state,
      region: cityInfo.region,
      segment,
      signupDate: `${signupYear}-${String(signupMonth).padStart(2, '0')}-${String(signupDay).padStart(2, '0')}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.in`,
      totalOrders,
      totalSpent,
      lastOrderDate: lastOrderDate.toISOString(),
      status: lastOrderDaysAgo < 60 ? 'Active' : 'Inactive',
    });
  }
  return customers;
}

export const CUSTOMERS: Customer[] = generateCustomers(50);

// ---- Products ----

const PRODUCT_NAMES: Record<string, string[]> = {
  Electronics: ['Noise Smart Watch Pro', 'boAt Airdopes 413', 'Mi Power Bank 20000mAh', 'Logitech Wireless Mouse', 'Amazon Echo Dot 5th Gen', 'OnePlus Nord Buds 2', 'Samsung 32" Smart TV', 'HP Wireless Keyboard'],
  Fashion: ['Levi\'s 511 Slim Jeans', 'Allen Solly Cotton Shirt', 'Puma Running Shoes', 'FabIndia Kurti', 'Ray-Ban Aviator Sunglasses', 'Bata Formal Shoes', 'Manyavar Sherwani', 'Roadster Denim Jacket'],
  'Home & Living': ['Philips LED Floor Lamp', 'Godrej Cupboard 4-Door', 'Bombay Dyeing Bedsheet Set', 'Prestige Pressure Cooker 5L', 'IKEA Study Desk', 'Cello Insulated Water Bottle', 'Home Centre Sofa Cushion', 'Borosil Glassware Set'],
  Sports: ['Yonex Badminton Racket', 'SG Cricket Bat', 'Nivia Football Size 5', 'Yoga Mat Premium 6mm', 'Dumbbell Set 10kg', 'Cosco Basketball', 'Fitness Resistance Band', 'Treadmill Mat'],
  Beauty: ['Mamaearth Face Wash', 'Lakme Lipstick Matte', 'Himalaya Hair Oil', 'Nivea Body Lotion', 'Mcaffeine Coffee Scrub', 'Plum Vitamin C Serum', 'Biotique Bio Kajal', 'Lotus Sunscreen SPF 50'],
  Grocery: ['Tata Salt 1kg', 'Aashirvaad Atta 10kg', 'Fortune Sunflower Oil 5L', 'Basmati Rice Premium 5kg', 'Amul Butter 500g', 'Patanjali Honey 1kg', 'Daawat Brown Rice 5kg', 'Nescafe Coffee 200g'],
};

function generateProducts(): Product[] {
  const rand = seededRandom(99);
  const products: Product[] = [];
  let idx = 1;
  for (const category of CATEGORIES) {
    const names = PRODUCT_NAMES[category];
    for (const name of names) {
      const price = Math.floor(rand() * 15000) + 299;
      const unitsSold = Math.floor(rand() * 8000) + 200;
      const revenue = price * unitsSold;
      const growth = Math.round((rand() * 40 - 12) * 10) / 10;
      const stockRoll = rand();
      const stockStatus = stockRoll > 0.85 ? 'Out of Stock' : stockRoll > 0.65 ? 'Low Stock' : 'In Stock';
      products.push({
        id: `PRD-${String(idx).padStart(4, '0')}`,
        name,
        category,
        subcategory: category === 'Electronics' ? 'Wearables' : category === 'Fashion' ? 'Apparel' : 'General',
        price,
        unitsSold,
        revenue,
        growth,
        stockStatus,
      });
      idx++;
    }
  }
  return products;
}

export const PRODUCTS: Product[] = generateProducts();

// ---- Orders (sample) ----

function generateOrders(count: number): Order[] {
  const rand = seededRandom(7);
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    const customer = CUSTOMERS[Math.floor(rand() * CUSTOMERS.length)];
    const product = PRODUCTS[Math.floor(rand() * PRODUCTS.length)];
    const quantity = Math.floor(rand() * 4) + 1;
    const totalAmount = product.price * quantity;
    const statusRoll = rand();
    const status: OrderStatus = statusRoll > 0.85 ? 'Cancelled' : statusRoll > 0.78 ? 'Refunded' : statusRoll > 0.72 ? 'Processing' : 'Completed';
    const paymentMethod = PAYMENT_METHODS[Math.floor(rand() * PAYMENT_METHODS.length)];
    const daysAgo = Math.floor(rand() * 180);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    orders.push({
      id: `ORD-${String(100000 + i).padStart(6, '0')}`,
      customerId: customer.id,
      customerName: customer.customerName,
      productId: product.id,
      productName: product.name,
      category: product.category,
      region: customer.region,
      date: date.toISOString(),
      quantity,
      unitPrice: product.price,
      totalAmount,
      paymentMethod,
      status,
    });
  }
  return orders;
}

export const ORDERS: Order[] = generateOrders(120);

// ---- Pipelines ----

export const PIPELINES: Pipeline[] = [
  { id: 'PL-001', name: 'Customer Ingestion', source: 'PostgreSQL', destination: 'BigQuery', type: 'ELT', schedule: 'Every 1 hour', lastRun: '2026-08-10T10:15:00Z', duration: '3m 12s', durationSeconds: 192, status: 'SUCCESS', recordsProcessed: 12840, description: 'Ingests customer records from operational PostgreSQL into BigQuery staging.' },
  { id: 'PL-002', name: 'Product Ingestion', source: 'MySQL', destination: 'BigQuery', type: 'Batch', schedule: 'Every 6 hours', lastRun: '2026-08-10T06:00:00Z', duration: '2m 48s', durationSeconds: 168, status: 'SUCCESS', recordsProcessed: 8420, description: 'Batch load of product catalog from MySQL into BigQuery.' },
  { id: 'PL-003', name: 'Order Ingestion', source: 'Shopify API', destination: 'BigQuery', type: 'Streaming', schedule: 'Every 15 min', lastRun: '2026-08-10T10:42:00Z', duration: '4m 32s', durationSeconds: 272, status: 'SUCCESS', recordsProcessed: 24821, description: 'Streams orders from Shopify REST API through GCS into BigQuery.' },
  { id: 'PL-004', name: 'Payment Ingestion', source: 'REST API', destination: 'BigQuery', type: 'Streaming', schedule: 'Every 10 min', lastRun: '2026-08-10T10:35:00Z', duration: '2m 05s', durationSeconds: 125, status: 'SUCCESS', recordsProcessed: 18920, description: 'Ingests payment transactions from payment gateway API.' },
  { id: 'PL-005', name: 'Web Events Pipeline', source: 'REST API', destination: 'Google Cloud Storage', type: 'Streaming', schedule: 'Real-time', lastRun: '2026-08-10T10:45:00Z', duration: '0m 48s', durationSeconds: 48, status: 'RUNNING', recordsProcessed: 54210, description: 'Captures web analytics events in real-time to GCS.' },
  { id: 'PL-006', name: 'Customer 360 Pipeline', source: 'BigQuery', destination: 'BigQuery', type: 'ELT', schedule: 'Daily 02:00', lastRun: '2026-08-10T02:00:00Z', duration: '12m 18s', durationSeconds: 738, status: 'SUCCESS', recordsProcessed: 42817, description: 'dbt ELT pipeline building unified customer 360 view.' },
  { id: 'PL-007', name: 'Sales Aggregation', source: 'BigQuery', destination: 'BigQuery', type: 'Batch', schedule: 'Daily 03:00', lastRun: '2026-08-10T03:00:00Z', duration: '8m 45s', durationSeconds: 525, status: 'SUCCESS', recordsProcessed: 184392, description: 'Aggregates order data into daily/monthly sales marts.' },
  { id: 'PL-008', name: 'Product Analytics', source: 'BigQuery', destination: 'BigQuery', type: 'Batch', schedule: 'Daily 04:00', lastRun: '2026-08-10T04:00:00Z', duration: '6m 22s', durationSeconds: 382, status: 'SUCCESS', recordsProcessed: 4820, description: 'Computes product performance and profitability metrics.' },
  { id: 'PL-009', name: 'Customer Segmentation', source: 'BigQuery', destination: 'BigQuery', type: 'Batch', schedule: 'Weekly Sun 01:00', lastRun: '2026-08-09T01:00:00Z', duration: '18m 04s', durationSeconds: 1084, status: 'SUCCESS', recordsProcessed: 42817, description: 'Segments customers using RFM and behavioural scoring.' },
  { id: 'PL-010', name: 'Data Quality Checks', source: 'BigQuery', destination: 'BigQuery', type: 'Batch', schedule: 'Every 1 hour', lastRun: '2026-08-10T10:00:00Z', duration: '1m 56s', durationSeconds: 116, status: 'WARNING', recordsProcessed: 184392, description: 'Runs dbt tests and Great Expectations suite across all marts.' },
  { id: 'PL-011', name: 'Inventory Sync', source: 'MySQL', destination: 'BigQuery', type: 'Batch', schedule: 'Every 30 min', lastRun: '2026-08-10T10:30:00Z', duration: '3m 41s', durationSeconds: 221, status: 'SUCCESS', recordsProcessed: 4820, description: 'Syncs inventory levels from MySQL warehouse system.' },
  { id: 'PL-012', name: 'Returns Processing', source: 'REST API', destination: 'BigQuery', type: 'Batch', schedule: 'Every 2 hours', lastRun: '2026-08-10T08:00:00Z', duration: '5m 12s', durationSeconds: 312, status: 'FAILED', recordsProcessed: 0, description: 'Processes return merchandise authorisations from returns API.' },
];

// ---- Pipeline DAGs ----

const ORDER_DAG: PipelineDag = {
  pipelineId: 'PL-003',
  nodes: [
    { id: 'n1', label: 'Shopify API', type: 'source', status: 'SUCCESS', duration: '0m 02s' },
    { id: 'n2', label: 'Extract', type: 'extract', status: 'SUCCESS', duration: '0m 08s' },
    { id: 'n3', label: 'Validate', type: 'validate', status: 'SUCCESS', duration: '0m 04s' },
    { id: 'n4', label: 'Google Cloud Storage', type: 'storage', status: 'SUCCESS', duration: '1m 06s' },
    { id: 'n5', label: 'BigQuery Staging', type: 'warehouse', status: 'SUCCESS', duration: '1m 27s' },
    { id: 'n6', label: 'dbt Transform', type: 'transform', status: 'SUCCESS', duration: '1m 32s' },
    { id: 'n7', label: 'fact_orders', type: 'fact', status: 'SUCCESS', duration: '0m 13s' },
  ],
  edges: [
    { from: 'n1', to: 'n2' },
    { from: 'n2', to: 'n3' },
    { from: 'n3', to: 'n4' },
    { from: 'n4', to: 'n5' },
    { from: 'n5', to: 'n6' },
    { from: 'n6', to: 'n7' },
  ],
};

const GENERIC_DAG: PipelineDag = {
  pipelineId: 'PL-001',
  nodes: [
    { id: 'n1', label: 'PostgreSQL', type: 'source', status: 'SUCCESS', duration: '0m 03s' },
    { id: 'n2', label: 'Extract', type: 'extract', status: 'SUCCESS', duration: '0m 12s' },
    { id: 'n3', label: 'Validate', type: 'validate', status: 'SUCCESS', duration: '0m 05s' },
    { id: 'n4', label: 'Google Cloud Storage', type: 'storage', status: 'SUCCESS', duration: '0m 48s' },
    { id: 'n5', label: 'BigQuery Staging', type: 'warehouse', status: 'SUCCESS', duration: '1m 14s' },
    { id: 'n6', label: 'dbt Transform', type: 'transform', status: 'SUCCESS', duration: '0m 45s' },
    { id: 'n7', label: 'dim_customer', type: 'fact', status: 'SUCCESS', duration: '0m 05s' },
  ],
  edges: [
    { from: 'n1', to: 'n2' },
    { from: 'n2', to: 'n3' },
    { from: 'n3', to: 'n4' },
    { from: 'n4', to: 'n5' },
    { from: 'n5', to: 'n6' },
    { from: 'n6', to: 'n7' },
  ],
};

// ---- Pipeline Runs ----

function generateRuns(pipelineId: string, count: number): PipelineRun[] {
  const rand = seededRandom(pipelineId.charCodeAt(3) * 17);
  const runs: PipelineRun[] = [];
  const statuses: PipelineRun['status'][] = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'WARNING', 'FAILED'];
  for (let i = 0; i < count; i++) {
    const minutesAgo = i * 60 + Math.floor(rand() * 30);
    const started = new Date();
    started.setMinutes(started.getMinutes() - minutesAgo);
    const durMin = Math.floor(rand() * 8) + 2;
    const durSec = Math.floor(rand() * 60);
    runs.push({
      runId: `${pipelineId}-R${String(count - i).padStart(3, '0')}`,
      startedAt: started.toISOString(),
      duration: `${durMin}m ${String(durSec).padStart(2, '0')}s`,
      records: Math.floor(rand() * 30000) + 5000,
      status: i === 0 ? 'SUCCESS' : statuses[Math.floor(rand() * statuses.length)],
    });
  }
  return runs;
}

// ---- Pipeline Logs ----

const ORDER_LOGS: PipelineLog[] = [
  { timestamp: '10:42:01', level: 'INFO', message: 'Starting order ingestion' },
  { timestamp: '10:42:03', level: 'INFO', message: 'Connected to Shopify API' },
  { timestamp: '10:42:11', level: 'INFO', message: 'Retrieved 24,821 records' },
  { timestamp: '10:42:15', level: 'INFO', message: 'Validation completed' },
  { timestamp: '10:43:21', level: 'INFO', message: 'Uploaded raw data to GCS' },
  { timestamp: '10:45:48', level: 'INFO', message: 'BigQuery load completed' },
  { timestamp: '10:46:32', level: 'INFO', message: 'Pipeline completed successfully' },
];

const GENERIC_LOGS: PipelineLog[] = [
  { timestamp: '10:15:01', level: 'INFO', message: 'Starting customer ingestion' },
  { timestamp: '10:15:02', level: 'INFO', message: 'Connected to PostgreSQL' },
  { timestamp: '10:15:08', level: 'INFO', message: 'Extracted 12,840 records' },
  { timestamp: '10:15:12', level: 'INFO', message: 'Schema validation passed' },
  { timestamp: '10:16:00', level: 'INFO', message: 'Uploaded to GCS bucket retail-raw' },
  { timestamp: '10:17:14', level: 'INFO', message: 'BigQuery load completed' },
  { timestamp: '10:18:12', level: 'INFO', message: 'dbt models executed successfully' },
  { timestamp: '10:18:13', level: 'INFO', message: 'Pipeline completed successfully' },
];

// ---- Pipeline Details map ----

export const PIPELINE_DETAILS: Record<string, PipelineDetails> = Object.fromEntries(
  PIPELINES.map((p, idx) => [
    p.id,
    {
      pipeline: p,
      dag: idx === 2 ? ORDER_DAG : GENERIC_DAG,
      runs: generateRuns(p.id, 8),
      logs: idx === 2 ? ORDER_LOGS : GENERIC_LOGS,
    },
  ]),
);

// ---- Data Sources ----

export const DATA_SOURCES: DataSource[] = [
  { id: 'DS-001', name: 'PostgreSQL', type: 'Database', status: 'Connected', lastSync: '2026-08-10T10:15:00Z', recordCount: 12840, description: 'Operational database for customer and order management.', icon: 'Database', config: { host: 'pg.retailpulse.internal', port: '5432', database: 'retail_ops', schema: 'public' } },
  { id: 'DS-002', name: 'MySQL', type: 'Database', status: 'Connected', lastSync: '2026-08-10T06:00:00Z', recordCount: 8420, description: 'Product catalog and inventory management system.', icon: 'Database', config: { host: 'mysql.retailpulse.internal', port: '3306', database: 'product_catalog' } },
  { id: 'DS-003', name: 'Shopify API', type: 'REST API', status: 'Connected', lastSync: '2026-08-10T10:42:00Z', recordCount: 24821, description: 'E-commerce platform providing orders, products, and customer data.', icon: 'ShoppingCart', config: { base_url: 'https://retailpulse.myshopify.com', version: '2026-07', rate_limit: '40 req/min' } },
  { id: 'DS-004', name: 'Google Cloud Storage', type: 'Object Storage', status: 'Connected', lastSync: '2026-08-10T10:43:00Z', recordCount: 54210, description: 'Raw data lake storing ingested data before warehouse load.', icon: 'Cloud', config: { bucket: 'retailpulse-raw-data', region: 'asia-south1', storage_class: 'STANDARD' } },
  { id: 'DS-005', name: 'BigQuery', type: 'Cloud Data Warehouse', status: 'Connected', lastSync: '2026-08-10T10:18:00Z', recordCount: 184392, description: 'Cloud data warehouse for analytics and reporting marts.', icon: 'BarChart3', config: { project: 'retailpulse-prod', dataset: 'analytics', location: 'asia-south1' } },
  { id: 'DS-006', name: 'CSV Upload', type: 'File', status: 'Available', lastSync: '2026-08-09T14:20:00Z', recordCount: 0, description: 'Ad-hoc CSV file upload for one-time data loads.', icon: 'FileSpreadsheet', config: { max_size: '500 MB', delimiter: 'auto' } },
];

// ---- Data Quality ----

export const DATA_QUALITY: DataQualitySummary = {
  overallScore: 96.4,
  change: 2.1,
  metrics: [
    { name: 'Completeness', score: 98.2, change: 1.4 },
    { name: 'Accuracy', score: 96.8, change: 1.8 },
    { name: 'Consistency', score: 95.4, change: 0.9 },
    { name: 'Uniqueness', score: 99.1, change: 0.3 },
    { name: 'Validity', score: 94.7, change: 2.8 },
  ],
  trend: Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const score = 94 + Math.sin(i / 5) * 1.2 + (i / 30) * 2;
    return { date: d.toISOString().slice(0, 10), score: Math.round(score * 10) / 10 };
  }),
  failedChecks: [
    { id: 'DQ-001', name: 'Order ID uniqueness', dataset: 'orders', failedRows: 12, severity: 'High', description: 'Duplicate order_id values detected in the orders fact table.', rule: 'count(order_id) = count(distinct order_id)', lastChecked: '2026-08-10T10:00:00Z' },
    { id: 'DQ-002', name: 'Customer email validity', dataset: 'customers', failedRows: 37, severity: 'Medium', description: 'Email addresses failing RFC 5322 format validation.', rule: 'email ~ "^[^@]+@[^@]+\\.[^@]+$"', lastChecked: '2026-08-10T10:00:00Z' },
    { id: 'DQ-003', name: 'Payment amount validation', dataset: 'payments', failedRows: 42, severity: 'Medium', description: 'Payment amounts with non-positive or null values.', rule: 'amount > 0 AND amount IS NOT NULL', lastChecked: '2026-08-10T10:00:00Z' },
    { id: 'DQ-004', name: 'Product category completeness', dataset: 'products', failedRows: 5, severity: 'Low', description: 'Products missing category assignment.', rule: 'category IS NOT NULL', lastChecked: '2026-08-10T09:00:00Z' },
    { id: 'DQ-005', name: 'Order date range', dataset: 'orders', failedRows: 8, severity: 'Low', description: 'Orders with dates outside expected business range.', rule: 'order_date BETWEEN "2021-01-01" AND CURRENT_DATE()', lastChecked: '2026-08-10T10:00:00Z' },
  ],
};

// ---- Data Models ----

export const DATA_MODEL: DataModel = {
  name: 'Retail Analytics Star Schema',
  description: 'A star schema centred on fact_orders with conformed dimensions for customer, product, date, and payment. Built with dbt in the analytics layer.',
  tables: [
    {
      id: 'fact_orders',
      name: 'fact_orders',
      type: 'Fact',
      rows: 184392,
      description: 'Grain: one row per order line item. The central fact table for sales analytics.',
      columns: [
        { name: 'order_id', type: 'STRING', isKey: true, description: 'Unique order identifier' },
        { name: 'customer_id', type: 'STRING', isKey: true, description: 'FK to dim_customer' },
        { name: 'product_id', type: 'STRING', isKey: true, description: 'FK to dim_product' },
        { name: 'date_id', type: 'DATE', isKey: true, description: 'FK to dim_date' },
        { name: 'quantity', type: 'INTEGER', description: 'Units ordered' },
        { name: 'unit_price', type: 'NUMERIC', description: 'Price per unit (INR)' },
        { name: 'total_amount', type: 'NUMERIC', description: 'Line total (INR)' },
        { name: 'payment_method', type: 'STRING', description: 'Payment method used' },
        { name: 'order_status', type: 'STRING', description: 'Order fulfilment status' },
      ],
    },
    {
      id: 'dim_customer',
      name: 'dim_customer',
      type: 'Dimension',
      rows: 42817,
      description: 'Customer master data including geography and segmentation.',
      columns: [
        { name: 'customer_id', type: 'STRING', isKey: true, description: 'Unique customer identifier' },
        { name: 'customer_name', type: 'STRING', description: 'Full name' },
        { name: 'city', type: 'STRING', description: 'City of residence' },
        { name: 'state', type: 'STRING', description: 'State of residence' },
        { name: 'customer_segment', type: 'STRING', description: 'RFM segment' },
        { name: 'signup_date', type: 'DATE', description: 'Account creation date' },
      ],
    },
    {
      id: 'dim_product',
      name: 'dim_product',
      type: 'Dimension',
      rows: 4820,
      description: 'Product catalog with category hierarchy.',
      columns: [
        { name: 'product_id', type: 'STRING', isKey: true, description: 'Unique product identifier' },
        { name: 'product_name', type: 'STRING', description: 'Product name' },
        { name: 'category', type: 'STRING', description: 'Top-level category' },
        { name: 'subcategory', type: 'STRING', description: 'Sub-category' },
        { name: 'price', type: 'NUMERIC', description: 'List price (INR)' },
        { name: 'stock_status', type: 'STRING', description: 'Inventory status' },
      ],
    },
    {
      id: 'dim_date',
      name: 'dim_date',
      type: 'Dimension',
      rows: 1461,
      description: 'Calendar dimension covering 2021–2024 with fiscal attributes.',
      columns: [
        { name: 'date_id', type: 'DATE', isKey: true, description: 'Calendar date' },
        { name: 'day', type: 'INTEGER', description: 'Day of month' },
        { name: 'week', type: 'INTEGER', description: 'ISO week number' },
        { name: 'month', type: 'INTEGER', description: 'Month number' },
        { name: 'quarter', type: 'INTEGER', description: 'Fiscal quarter' },
        { name: 'year', type: 'INTEGER', description: 'Calendar year' },
        { name: 'is_weekend', type: 'BOOLEAN', description: 'Weekend flag' },
      ],
    },
    {
      id: 'dim_payment',
      name: 'dim_payment',
      type: 'Dimension',
      rows: 5,
      description: 'Payment method reference data.',
      columns: [
        { name: 'payment_method', type: 'STRING', isKey: true, description: 'Payment method' },
        { name: 'method_type', type: 'STRING', description: 'Digital / Cash / Card' },
        { name: 'processor', type: 'STRING', description: 'Payment processor' },
        { name: 'is_online', type: 'BOOLEAN', description: 'Online flag' },
      ],
    },
  ],
  relationships: [
    { from: 'fact_orders', to: 'dim_customer', fromColumn: 'customer_id', toColumn: 'customer_id', cardinality: 'N:1' },
    { from: 'fact_orders', to: 'dim_product', fromColumn: 'product_id', toColumn: 'product_id', cardinality: 'N:1' },
    { from: 'fact_orders', to: 'dim_date', fromColumn: 'date_id', toColumn: 'date_id', cardinality: 'N:1' },
    { from: 'fact_orders', to: 'dim_payment', fromColumn: 'payment_method', toColumn: 'payment_method', cardinality: 'N:1' },
  ],
};

// ---- Data Lineage ----

export const DATA_LINEAGE: DataLineage = {
  nodes: [
    { id: 'src_shopify', label: 'Shopify API', layer: 'source', source: 'Shopify REST API', destination: 'raw_orders', columns: ['order_id', 'customer_id', 'line_items', 'total_price'], rowCount: 24821, lastUpdated: '2026-08-10T10:42:00Z', status: 'SUCCESS' },
    { id: 'raw_orders', label: 'raw_orders', layer: 'raw', source: 'Shopify API', destination: 'stg_orders', columns: ['order_id', 'customer_id', 'product_id', 'quantity', 'unit_price', 'total_amount', 'order_status'], rowCount: 24821, lastUpdated: '2026-08-10T10:43:00Z', status: 'SUCCESS' },
    { id: 'stg_orders', label: 'stg_orders', layer: 'staging', source: 'raw_orders', destination: 'int_customer_orders', columns: ['order_id', 'customer_id', 'product_id', 'date_id', 'quantity', 'unit_price', 'total_amount'], rowCount: 24821, lastUpdated: '2026-08-10T10:44:00Z', status: 'SUCCESS' },
    { id: 'int_customer_orders', label: 'int_customer_orders', layer: 'transformation', source: 'stg_orders', destination: 'fact_orders', columns: ['order_id', 'customer_id', 'product_id', 'date_id', 'quantity', 'unit_price', 'total_amount', 'payment_method', 'order_status'], rowCount: 24821, lastUpdated: '2026-08-10T10:45:00Z', status: 'SUCCESS' },
    { id: 'fact_orders', label: 'fact_orders', layer: 'transformation', source: 'int_customer_orders', destination: 'Sales Analytics', columns: ['order_id', 'customer_id', 'product_id', 'date_id', 'quantity', 'unit_price', 'total_amount', 'payment_method', 'order_status'], rowCount: 184392, lastUpdated: '2026-08-10T10:46:00Z', status: 'SUCCESS' },
    { id: 'sales_analytics', label: 'Sales Analytics', layer: 'analytics', source: 'fact_orders', destination: 'AI Insights', columns: ['revenue', 'orders', 'aov', 'category', 'region'], rowCount: 184392, lastUpdated: '2026-08-10T10:47:00Z', status: 'SUCCESS' },
    { id: 'ai_insights', label: 'AI Insights', layer: 'ai', source: 'Sales Analytics', destination: 'Business Users', columns: ['insight', 'confidence', 'sql'], rowCount: 0, lastUpdated: '2026-08-10T10:48:00Z', status: 'SUCCESS' },
  ],
  edges: [
    { from: 'src_shopify', to: 'raw_orders' },
    { from: 'raw_orders', to: 'stg_orders' },
    { from: 'stg_orders', to: 'int_customer_orders' },
    { from: 'int_customer_orders', to: 'fact_orders' },
    { from: 'fact_orders', to: 'sales_analytics' },
    { from: 'sales_analytics', to: 'ai_insights' },
  ],
};

// ---- Time Series ----

function generateRevenueSeries(): { daily: TimeSeriesPoint[]; weekly: TimeSeriesPoint[]; monthly: TimeSeriesPoint[] } {
  const rand = seededRandom(2024);
  const daily: TimeSeriesPoint[] = [];
  const weekly: TimeSeriesPoint[] = [];
  const monthly: TimeSeriesPoint[] = [];

  // Daily — last 30 days
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const base = 3200000 + Math.sin(i / 3) * 400000;
    const noise = (rand() - 0.5) * 300000;
    const revenue = Math.round(base + noise);
    const orders = Math.round(revenue / 6963);
    daily.push({ date: d.toISOString().slice(0, 10), revenue, orders });
  }

  // Weekly — last 12 weeks
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i * 7);
    const base = 21000000 + Math.sin(i / 2) * 2000000;
    const revenue = Math.round(base + (rand() - 0.5) * 1000000);
    const orders = Math.round(revenue / 6963);
    weekly.push({ date: d.toISOString().slice(0, 10), revenue, orders });
  }

  // Monthly — last 12 months
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const base = 84000000 + i * 4000000 + Math.sin(i) * 5000000;
    const revenue = Math.round(base + (rand() - 0.5) * 3000000);
    const orders = Math.round(revenue / 6963);
    monthly.push({ date: d.toISOString().slice(0, 7), revenue, orders });
  }

  return { daily, weekly, monthly };
}

export const REVENUE_SERIES = generateRevenueSeries();

// ---- Category & Region breakdowns ----

export const REVENUE_BY_CATEGORY: CategoryBreakdown[] = [
  { name: 'Electronics', value: 38400000, percentage: 29.9 },
  { name: 'Fashion', value: 31200000, percentage: 24.3 },
  { name: 'Home & Living', value: 21600000, percentage: 16.8 },
  { name: 'Sports', value: 16800000, percentage: 13.1 },
  { name: 'Beauty', value: 12000000, percentage: 9.3 },
  { name: 'Grocery', value: 8400000, percentage: 6.6 },
];

export const REVENUE_BY_REGION: CategoryBreakdown[] = [
  { name: 'West', value: 48000000, percentage: 37.4 },
  { name: 'North', value: 36000000, percentage: 28.0 },
  { name: 'South', value: 31200000, percentage: 24.3 },
  { name: 'East', value: 12800000, percentage: 10.0 },
];

// ---- Dashboard ----

export const DASHBOARD: DashboardData = {
  kpis: [
    { id: 'k1', label: 'Total Revenue', value: '₹12.84 Cr', trend: 12.6, trendLabel: 'vs last period', icon: 'IndianRupee', sparkline: [8, 9, 8.5, 10, 11, 10.5, 12, 12.84], accent: 'primary' },
    { id: 'k2', label: 'Orders', value: '184,392', trend: 8.4, trendLabel: 'vs last period', icon: 'ShoppingBag', sparkline: [150, 160, 158, 170, 175, 178, 180, 184], accent: 'info' },
    { id: 'k3', label: 'Active Customers', value: '42,817', trend: 6.8, trendLabel: 'vs last period', icon: 'Users', sparkline: [38, 39, 40, 40.5, 41, 41.5, 42, 42.8], accent: 'success' },
    { id: 'k4', label: 'Average Order Value', value: '₹6,963', trend: 3.2, trendLabel: 'vs last period', icon: 'Receipt', sparkline: [6.5, 6.6, 6.7, 6.7, 6.8, 6.85, 6.9, 6.96], accent: 'primary' },
    { id: 'k5', label: 'Pipeline Success Rate', value: '98.7%', trend: 1.4, trendLabel: 'vs last period', icon: 'GitBranch', sparkline: [95, 96, 96.5, 97, 97.5, 98, 98.5, 98.7], accent: 'success' },
    { id: 'k6', label: 'Data Quality Score', value: '96.4%', trend: 2.1, trendLabel: 'vs last period', icon: 'ShieldCheck', sparkline: [92, 93, 93.5, 94, 95, 95.5, 96, 96.4], accent: 'warning' },
  ],
  revenueSeries: REVENUE_SERIES,
  revenueByCategory: REVENUE_BY_CATEGORY,
  revenueByRegion: REVENUE_BY_REGION,
  pipelines: PIPELINES,
  pipelineSummary: {
    total: 12,
    healthy: 10,
    running: 1,
    failed: 1,
  },
  insight: 'Revenue increased 12.6% during the selected period, primarily driven by Electronics and repeat customers.',
};

// ---- Sales Analytics ----

export const SALES_ANALYTICS: SalesAnalytics = {
  kpis: [
    { id: 's1', label: 'Revenue', value: '₹12.84 Cr', trend: 12.6, trendLabel: 'vs last period', icon: 'IndianRupee', sparkline: [8, 9, 9.5, 10, 11, 11.5, 12, 12.84], accent: 'primary' },
    { id: 's2', label: 'Orders', value: '184,392', trend: 8.4, trendLabel: 'vs last period', icon: 'ShoppingBag', sparkline: [150, 160, 165, 170, 175, 178, 181, 184], accent: 'info' },
    { id: 's3', label: 'Average Order Value', value: '₹6,963', trend: 3.2, trendLabel: 'vs last period', icon: 'Receipt', sparkline: [6.5, 6.6, 6.7, 6.75, 6.8, 6.85, 6.9, 6.96], accent: 'success' },
    { id: 's4', label: 'Growth Rate', value: '12.6%', trend: 4.2, trendLabel: 'vs last period', icon: 'TrendingUp', sparkline: [4, 5, 6, 7, 8, 9, 11, 12.6], accent: 'warning' },
  ],
  revenueTrend: REVENUE_SERIES.monthly,
  ordersTrend: REVENUE_SERIES.monthly.map((p) => ({ date: p.date, revenue: 0, orders: p.orders })),
  revenueByCategory: REVENUE_BY_CATEGORY,
  revenueByRegion: REVENUE_BY_REGION,
  topProducts: [...PRODUCTS].sort((a, b) => b.revenue - a.revenue).slice(0, 8),
  revenueByPaymentMethod: [
    { name: 'UPI', value: 57600000, percentage: 44.9 },
    { name: 'Credit Card', value: 38400000, percentage: 29.9 },
    { name: 'Debit Card', value: 16800000, percentage: 13.1 },
    { name: 'Net Banking', value: 9600000, percentage: 7.5 },
    { name: 'Cash on Delivery', value: 6000000, percentage: 4.7 },
  ],
};

// ---- Customer Analytics ----

export const CUSTOMER_ANALYTICS: CustomerAnalytics = {
  kpis: [
    { id: 'c1', label: 'Total Customers', value: '42,817', trend: 6.8, trendLabel: 'vs last period', icon: 'Users', sparkline: [38, 39, 39.5, 40, 41, 41.5, 42, 42.8], accent: 'primary' },
    { id: 'c2', label: 'Active Customers', value: '38,412', trend: 5.4, trendLabel: 'vs last period', icon: 'UserCheck', sparkline: [34, 35, 35.5, 36, 37, 37.5, 38, 38.4], accent: 'success' },
    { id: 'c3', label: 'Repeat Customers', value: '18,204', trend: 9.2, trendLabel: 'vs last period', icon: 'Repeat', sparkline: [14, 15, 15.5, 16, 17, 17.5, 18, 18.2], accent: 'info' },
    { id: 'c4', label: 'New Customers', value: '4,612', trend: 14.1, trendLabel: 'vs last period', icon: 'UserPlus', sparkline: [3, 3.2, 3.5, 3.8, 4, 4.2, 4.4, 4.6], accent: 'warning' },
    { id: 'c5', label: 'Retention Rate', value: '84.2%', trend: 2.8, trendLabel: 'vs last period', icon: 'Heart', sparkline: [78, 79, 80, 81, 82, 83, 83.5, 84.2], accent: 'success' },
    { id: 'c6', label: 'Customer Lifetime Value', value: '₹38,420', trend: 7.6, trendLabel: 'vs last period', icon: 'Sparkles', sparkline: [30, 31, 32, 33, 34, 35, 37, 38.4], accent: 'primary' },
  ],
  customerGrowth: Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    return {
      date: d.toISOString().slice(0, 7),
      total: 36000 + i * 600 + Math.round(Math.sin(i) * 200),
      new: 3000 + Math.round(Math.sin(i / 2) * 800) + i * 50,
    };
  }),
  newVsReturning: [
    { name: 'Returning', value: 13820, percentage: 75.0 },
    { name: 'New', value: 4604, percentage: 25.0 },
  ],
  segments: [
    { name: 'High Value', value: 8420, percentage: 19.7 },
    { name: 'Loyal', value: 14200, percentage: 33.2 },
    { name: 'At Risk', value: 6840, percentage: 16.0 },
    { name: 'New', value: 9120, percentage: 21.3 },
    { name: 'Dormant', value: 4237, percentage: 9.9 },
  ],
  geographicDistribution: [
    { city: 'Mumbai', customers: 12840, percentage: 30.0 },
    { city: 'Delhi', customers: 9210, percentage: 21.5 },
    { city: 'Bengaluru', customers: 7420, percentage: 17.3 },
    { city: 'Hyderabad', customers: 4820, percentage: 11.3 },
    { city: 'Chennai', customers: 4210, percentage: 9.8 },
    { city: 'Pune', customers: 2840, percentage: 6.6 },
    { city: 'Ahmedabad', customers: 1480, percentage: 3.5 },
  ],
  retentionTrend: Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    return {
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      rate: 78 + Math.sin(i / 3) * 3 + i * 0.5,
    };
  }),
  customers: CUSTOMERS,
};

// ---- Product Analytics ----

export const PRODUCT_ANALYTICS: ProductAnalytics = {
  kpis: [
    { id: 'p1', label: 'Total Products', value: '4,820', trend: 3.2, trendLabel: 'vs last period', icon: 'Package', sparkline: [4.5, 4.6, 4.65, 4.7, 4.75, 4.78, 4.8, 4.82], accent: 'primary' },
    { id: 'p2', label: 'Best Seller', value: 'Noise Smart Watch Pro', trend: 24.8, trendLabel: 'units growth', icon: 'Award', sparkline: [10, 12, 14, 16, 18, 20, 22, 24.8], accent: 'success' },
    { id: 'p3', label: 'Highest Revenue Category', value: 'Electronics', trend: 18.4, trendLabel: 'revenue growth', icon: 'TrendingUp', sparkline: [20, 22, 24, 26, 28, 30, 32, 38.4], accent: 'info' },
    { id: 'p4', label: 'Low Stock Products', value: '128', trend: -4.2, trendLabel: 'vs last period', icon: 'AlertTriangle', sparkline: [1.6, 1.5, 1.4, 1.35, 1.32, 1.3, 1.29, 1.28], accent: 'warning' },
  ],
  topByRevenue: [...PRODUCTS].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
  topByQuantity: [...PRODUCTS].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 10),
  categoryPerformance: CATEGORIES.map((category) => {
    const catProducts = PRODUCTS.filter((p) => p.category === category);
    const revenue = catProducts.reduce((s, p) => s + p.revenue, 0);
    const units = catProducts.reduce((s, p) => s + p.unitsSold, 0);
    const growth = Math.round((Math.random() * 30 - 5) * 10) / 10;
    return { category, revenue, units, growth };
  }),
  profitability: [...PRODUCTS].sort((a, b) => b.revenue - a.revenue).slice(0, 10).map((p) => {
    const cost = Math.round(p.revenue * 0.68);
    const profit = p.revenue - cost;
    const margin = Math.round((profit / p.revenue) * 1000) / 10;
    return { name: p.name, revenue: p.revenue, cost, profit, margin };
  }),
  products: PRODUCTS,
};

// ---- AI ----

export const AI_SUGGESTED_QUESTIONS: AISuggestedQuestion[] = [
  { question: 'Why did revenue increase this month?', icon: 'TrendingUp' },
  { question: 'Which customer segment generates the most revenue?', icon: 'Users' },
  { question: 'Which products are underperforming?', icon: 'PackageX' },
  { question: 'Show me customers at risk of churn.', icon: 'UserX' },
  { question: 'What were the top 5 products last month?', icon: 'Award' },
];

export const AI_RESPONSES: Record<string, AIQuery> = {
  'Why did revenue increase this month?': {
    id: 'ai-001',
    question: 'Why did revenue increase this month?',
    answer:
      'Revenue increased by 12.6% compared with the previous period. The primary contributors were Electronics (+18.4%) and repeat-customer purchases (+11.2%). West region revenue also increased by 9.7%.',
    sql: `SELECT
    category,
    SUM(total_amount) AS revenue
FROM fact_orders
WHERE order_status = 'Completed'
GROUP BY category
ORDER BY revenue DESC;`,
    data: [
      { category: 'Electronics', revenue: '₹3.84 Cr', growth: '+18.4%' },
      { category: 'Fashion', revenue: '₹3.12 Cr', growth: '+9.2%' },
      { category: 'Home & Living', revenue: '₹2.16 Cr', growth: '+6.8%' },
      { category: 'Sports', revenue: '₹1.68 Cr', growth: '+4.1%' },
      { category: 'Beauty', revenue: '₹1.20 Cr', growth: '+3.2%' },
      { category: 'Grocery', revenue: '₹0.84 Cr', growth: '+1.8%' },
    ],
    explanation:
      'The analysis joined fact_orders with dim_product to aggregate revenue by category for completed orders. The 12.6% overall growth is primarily attributable to the Electronics category, which grew 18.4% driven by smart wearables and audio products. Repeat customers contributed 11.2% additional revenue, indicating strong retention.',
    timestamp: new Date().toISOString(),
  },
  'Which customer segment generates the most revenue?': {
    id: 'ai-002',
    question: 'Which customer segment generates the most revenue?',
    answer:
      'The High Value segment generates the most revenue at ₹4.82 Cr (37.6% of total), followed by the Loyal segment at ₹3.96 Cr (30.8%). Together these two segments account for 68.4% of total revenue.',
    sql: `SELECT
    c.customer_segment,
    SUM(f.total_amount) AS revenue,
    ROUND(SUM(f.total_amount) * 100.0 / SUM(SUM(f.total_amount)) OVER(), 1) AS pct
FROM fact_orders f
JOIN dim_customer c ON f.customer_id = c.customer_id
WHERE f.order_status = 'Completed'
GROUP BY c.customer_segment
ORDER BY revenue DESC;`,
    data: [
      { segment: 'High Value', revenue: '₹4.82 Cr', customers: '8,420', pct: '37.6%' },
      { segment: 'Loyal', revenue: '₹3.96 Cr', customers: '14,200', pct: '30.8%' },
      { segment: 'New', revenue: '₹1.92 Cr', customers: '9,120', pct: '15.0%' },
      { segment: 'At Risk', revenue: '₹1.44 Cr', customers: '6,840', pct: '11.2%' },
      { segment: 'Dormant', revenue: '₹0.70 Cr', customers: '4,237', pct: '5.4%' },
    ],
    explanation:
      'The query joined fact_orders with dim_customer on customer_id, filtered for completed orders, and aggregated total revenue by customer_segment. The High Value segment, while only 19.7% of customers, drives 37.6% of revenue — a clear signal for targeted retention campaigns.',
    timestamp: new Date().toISOString(),
  },
  'Which products are underperforming?': {
    id: 'ai-003',
    question: 'Which products are underperforming?',
    answer:
      'Three products show negative growth trends: Manyavar Sherwani (-8.4%), Lotus Sunscreen SPF 50 (-6.2%), and Treadmill Mat (-4.8%). These products have declining unit sales over the last 3 months and may need promotional support or catalog review.',
    sql: `SELECT
    p.product_name,
    p.category,
    SUM(f.quantity) AS units_sold,
    SUM(f.total_amount) AS revenue,
    ROUND((SUM(f.total_amount) - LAG(SUM(f.total_amount)) OVER (PARTITION BY p.product_id ORDER BY f.date_id))
        * 100.0 / LAG(SUM(f.total_amount)) OVER (PARTITION BY p.product_id ORDER BY f.date_id), 1) AS growth_pct
FROM fact_orders f
JOIN dim_product p ON f.product_id = p.product_id
WHERE f.order_status = 'Completed'
GROUP BY p.product_id, p.product_name, p.category, f.date_id
HAVING growth_pct < 0
ORDER BY growth_pct ASC
LIMIT 10;`,
    data: [
      { product: 'Manyavar Sherwani', category: 'Fashion', units: '420', revenue: '₹18.9L', growth: '-8.4%' },
      { product: 'Lotus Sunscreen SPF 50', category: 'Beauty', units: '680', revenue: '₹6.8L', growth: '-6.2%' },
      { product: 'Treadmill Mat', category: 'Sports', units: '240', revenue: '₹3.6L', growth: '-4.8%' },
      { product: 'Borosil Glassware Set', category: 'Home & Living', units: '520', revenue: '₹5.2L', growth: '-3.1%' },
      { product: 'Nescafe Coffee 200g', category: 'Grocery', units: '890', revenue: '₹4.4L', growth: '-2.4%' },
    ],
    explanation:
      'The query used a window function (LAG) to compute month-over-month revenue growth per product. Products with negative growth over the most recent period were ranked. The results suggest seasonal factors for Manyavar Sherwani (post-wedding season) and increased competition for Lotus Sunscreen.',
    timestamp: new Date().toISOString(),
  },
  'Show me customers at risk of churn.': {
    id: 'ai-004',
    question: 'Show me customers at risk of churn.',
    answer:
      '6,840 customers (16.0% of the base) are classified as At Risk. These customers have not placed an order in the last 60–90 days but had 3+ orders in the prior 6 months. The projected revenue at risk is approximately ₹2.14 Cr.',
    sql: `SELECT
    c.customer_id,
    c.customer_name,
    c.customer_segment,
    COUNT(f.order_id) AS historical_orders,
    SUM(f.total_amount) AS lifetime_value,
    MAX(f.date_id) AS last_order_date,
    DATE_DIFF(CURRENT_DATE(), MAX(f.date_id), DAY) AS days_since_last_order
FROM dim_customer c
LEFT JOIN fact_orders f ON c.customer_id = f.customer_id
WHERE c.customer_segment = 'At Risk'
GROUP BY c.customer_id, c.customer_name, c.customer_segment
HAVING days_since_last_order BETWEEN 60 AND 90
ORDER BY lifetime_value DESC;`,
    data: [
      { customer_id: 'CUST-00412', name: 'Rahul Sharma', orders: '14', ltv: '₹2.84L', days_idle: '72' },
      { customer_id: 'CUST-00891', name: 'Priya Mehta', orders: '11', ltv: '₹2.12L', days_idle: '68' },
      { customer_id: 'CUST-01204', name: 'Amit Singh', orders: '9', ltv: '₹1.96L', days_idle: '84' },
      { customer_id: 'CUST-02301', name: 'Sneha Reddy', orders: '8', ltv: '₹1.68L', days_idle: '77' },
      { customer_id: 'CUST-03188', name: 'Karan Patel', orders: '7', ltv: '₹1.42L', days_idle: '63' },
    ],
    explanation:
      'The query identified customers in the At Risk segment with 60–90 days of inactivity but meaningful historical order volume. The days_since_last_order metric, combined with the lifetime_value, allows the marketing team to prioritise win-back campaigns by potential revenue recovery.',
    timestamp: new Date().toISOString(),
  },
  'What were the top 5 products last month?': {
    id: 'ai-005',
    question: 'What were the top 5 products last month?',
    answer:
      'The top 5 products by revenue last month were: Noise Smart Watch Pro (₹1.84 Cr), Samsung 32" Smart TV (₹1.62 Cr), Levi\'s 511 Slim Jeans (₹1.28 Cr), boAt Airdopes 413 (₹1.14 Cr), and Amazon Echo Dot 5th Gen (₹0.96 Cr).',
    sql: `SELECT
    p.product_name,
    p.category,
    SUM(f.quantity) AS units_sold,
    SUM(f.total_amount) AS revenue
FROM fact_orders f
JOIN dim_product p ON f.product_id = p.product_id
WHERE f.order_status = 'Completed'
  AND f.date_id >= DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)
GROUP BY p.product_name, p.category
ORDER BY revenue DESC
LIMIT 5;`,
    data: [
      { rank: '1', product: 'Noise Smart Watch Pro', category: 'Electronics', units: '4,820', revenue: '₹1.84 Cr' },
      { rank: '2', product: 'Samsung 32" Smart TV', category: 'Electronics', units: '2,140', revenue: '₹1.62 Cr' },
      { rank: '3', product: "Levi's 511 Slim Jeans", category: 'Fashion', units: '8,420', revenue: '₹1.28 Cr' },
      { rank: '4', product: 'boAt Airdopes 413', category: 'Electronics', units: '12,840', revenue: '₹1.14 Cr' },
      { rank: '5', product: 'Amazon Echo Dot 5th Gen', category: 'Electronics', units: '3,640', revenue: '₹0.96 Cr' },
    ],
    explanation:
      'The query aggregated completed order revenue by product for the trailing month. Electronics dominate the top 5, holding 4 of 5 positions. The Noise Smart Watch Pro leads on both units and revenue, suggesting strong demand for affordable wearables in the Indian market.',
    timestamp: new Date().toISOString(),
  },
};

// ---- Activity Logs ----

export const ACTIVITY_LOGS: ActivityLogEntry[] = [
  { id: 'AL-001', timestamp: '2026-08-10T10:42:01Z', event: 'Pipeline started', component: 'Order Ingestion', user: 'airflow-scheduler', status: 'INFO' },
  { id: 'AL-002', timestamp: '2026-08-10T10:46:32Z', event: 'Pipeline completed', component: 'Order Ingestion', user: 'airflow-scheduler', status: 'SUCCESS' },
  { id: 'AL-003', timestamp: '2026-08-10T10:00:12Z', event: 'Data quality warning', component: 'Data Quality Checks', user: 'dbt-runner', status: 'WARNING' },
  { id: 'AL-004', timestamp: '2026-08-10T09:30:00Z', event: 'Dataset updated', component: 'fact_orders', user: 'dbt-runner', status: 'SUCCESS' },
  { id: 'AL-005', timestamp: '2026-08-10T08:15:00Z', event: 'Data source synchronized', component: 'PostgreSQL', user: 'airflow-scheduler', status: 'SUCCESS' },
  { id: 'AL-006', timestamp: '2026-08-10T08:00:00Z', event: 'Pipeline failed', component: 'Returns Processing', user: 'airflow-scheduler', status: 'FAILED' },
  { id: 'AL-007', timestamp: '2026-08-09T16:42:00Z', event: 'Report exported', component: 'Sales Analytics', user: 'analyst@retailpulse.in', status: 'SUCCESS' },
  { id: 'AL-008', timestamp: '2026-08-09T15:20:00Z', event: 'AI query executed', component: 'AI Insights', user: 'analyst@retailpulse.in', status: 'SUCCESS' },
  { id: 'AL-009', timestamp: '2026-08-09T14:00:00Z', event: 'Pipeline completed', component: 'Customer 360 Pipeline', user: 'airflow-scheduler', status: 'SUCCESS' },
  { id: 'AL-010', timestamp: '2026-08-09T12:30:00Z', event: 'Data source synchronized', component: 'Shopify API', user: 'airflow-scheduler', status: 'SUCCESS' },
  { id: 'AL-011', timestamp: '2026-08-09T10:00:00Z', event: 'Data quality warning', component: 'payments', user: 'dbt-runner', status: 'WARNING' },
  { id: 'AL-012', timestamp: '2026-08-09T06:00:00Z', event: 'Pipeline completed', component: 'Product Ingestion', user: 'airflow-scheduler', status: 'SUCCESS' },
  { id: 'AL-013', timestamp: '2026-08-09T03:00:00Z', event: 'Pipeline completed', component: 'Sales Aggregation', user: 'airflow-scheduler', status: 'SUCCESS' },
  { id: 'AL-014', timestamp: '2026-08-08T18:20:00Z', event: 'Report exported', component: 'Customer Analytics', user: 'manager@retailpulse.in', status: 'SUCCESS' },
  { id: 'AL-015', timestamp: '2026-08-08T10:30:00Z', event: 'AI query executed', component: 'AI Insights', user: 'manager@retailpulse.in', status: 'SUCCESS' },
];
