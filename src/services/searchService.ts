import { PIPELINES, DATA_SOURCES, PRODUCTS, DATA_MODEL } from '@/data/mockData';
import type { SearchResult } from '@/types';

export function searchAll(query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResult[] = [];

  for (const p of PIPELINES) {
    if (p.name.toLowerCase().includes(q) || p.source.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q)) {
      results.push({
        category: 'Pipelines',
        title: p.name,
        description: `${p.source} → ${p.destination} · ${p.status}`,
        path: `/pipelines/${p.id}`,
      });
    }
  }

  for (const t of DATA_MODEL.tables) {
    if (t.name.toLowerCase().includes(q) || t.type.toLowerCase().includes(q)) {
      results.push({
        category: 'Tables',
        title: t.name,
        description: `${t.type} Table · ${t.rows.toLocaleString('en-IN')} rows`,
        path: '/data-models',
      });
    }
  }

  for (const ds of DATA_SOURCES) {
    if (ds.name.toLowerCase().includes(q) || ds.type.toLowerCase().includes(q)) {
      results.push({
        category: 'Data Sources',
        title: ds.name,
        description: `${ds.type} · ${ds.status}`,
        path: '/data-sources',
      });
    }
  }

  for (const p of PRODUCTS) {
    if (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
      results.push({
        category: 'Products',
        title: p.name,
        description: `${p.category} · ₹${p.price.toLocaleString('en-IN')}`,
        path: '/analytics/products',
      });
    }
  }

  const analyticsPages = [
    { title: 'Sales Analytics', description: 'Revenue, orders, and AOV trends', path: '/analytics/sales', keywords: ['sales', 'revenue', 'orders', 'aov'] },
    { title: 'Customer Analytics', description: 'Customer growth, segments, and retention', path: '/analytics/customers', keywords: ['customer', 'retention', 'segment', 'churn'] },
    { title: 'Product Analytics', description: 'Product performance and profitability', path: '/analytics/products', keywords: ['product', 'category', 'profitability'] },
    { title: 'AI Insights', description: 'Natural language business queries', path: '/ai-insights', keywords: ['ai', 'insight', 'query', 'natural language'] },
    { title: 'Data Quality', description: 'Quality scores and failed checks', path: '/data-quality', keywords: ['quality', 'validation', 'check'] },
    { title: 'Data Lineage', description: 'Data flow and dependencies', path: '/data-lineage', keywords: ['lineage', 'flow', 'dependency'] },
    { title: 'Data Models', description: 'Star schema and data warehouse model', path: '/data-models', keywords: ['model', 'schema', 'warehouse', 'fact', 'dimension'] },
    { title: 'Pipelines', description: 'ETL/ELT pipeline orchestration', path: '/pipelines', keywords: ['pipeline', 'etl', 'elt', 'orchestration', 'airflow'] },
  ];

  for (const page of analyticsPages) {
    if (page.title.toLowerCase().includes(q) || page.keywords.some((k) => k.includes(q) || q.includes(k))) {
      results.push({
        category: 'Analytics',
        title: page.title,
        description: page.description,
        path: page.path,
      });
    }
  }

  return results;
}
