import { AI_RESPONSES, AI_SUGGESTED_QUESTIONS } from '@/data/mockData';
import type { AIQuery, AISuggestedQuestion } from '@/types';

function delay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function getSuggestedQuestions(): Promise<AISuggestedQuestion[]> {
  return delay(AI_SUGGESTED_QUESTIONS, 100);
}

export async function askAIQuestion(question: string): Promise<AIQuery> {
  const normalized = question.trim();

  // Try exact match first
  const exact = AI_RESPONSES[normalized];
  if (exact) {
    return delay({ ...exact, question: normalized, timestamp: new Date().toISOString() }, 1200);
  }

  // Fuzzy match: find a suggested question that's a substring or similar
  const keys = Object.keys(AI_RESPONSES);
  const match = keys.find(
    (k) => k.toLowerCase().includes(normalized.toLowerCase()) || normalized.toLowerCase().includes(k.toLowerCase()),
  );

  if (match) {
    return delay({ ...AI_RESPONSES[match], question: normalized, timestamp: new Date().toISOString() }, 1200);
  }

  // Default fallback response
  return delay(
    {
      id: `ai-${Date.now()}`,
      question: normalized,
      answer:
        'I analysed the retail data warehouse and found relevant results. Based on the current data in fact_orders and associated dimensions, here is a summary of the key findings. For more specific insights, try asking about revenue trends, customer segments, or product performance.',
      sql: `SELECT
    *
FROM fact_orders
WHERE order_status = 'Completed'
LIMIT 100;`,
      data: [
        { metric: 'Total Revenue', value: '₹12.84 Cr', change: '+12.6%' },
        { metric: 'Total Orders', value: '184,392', change: '+8.4%' },
        { metric: 'Active Customers', value: '42,817', change: '+6.8%' },
      ],
      explanation:
        'The query scanned the fact_orders table and joined with relevant dimension tables to provide an overview. The results are aggregated across the selected time range and filtered for completed orders only.',
      timestamp: new Date().toISOString(),
    },
    1200,
  );
}
