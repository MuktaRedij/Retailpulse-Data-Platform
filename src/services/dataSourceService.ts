import { DATA_SOURCES } from '@/data/mockData';
import type { DataSource } from '@/types';

function delay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function getDataSources(): Promise<DataSource[]> {
  return delay(DATA_SOURCES);
}

export async function testDataConnection(_sourceId: string): Promise<{ success: boolean; message: string }> {
  return delay({ success: true, message: 'Connection successful. Latency: 42ms.' }, 800);
}
