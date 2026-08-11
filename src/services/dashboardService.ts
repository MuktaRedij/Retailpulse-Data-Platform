import { DASHBOARD } from '@/data/mockData';
import type { DashboardData } from '@/types';

// Simulate network latency
function delay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function getDashboardMetrics(): Promise<DashboardData> {
  return delay(DASHBOARD);
}
