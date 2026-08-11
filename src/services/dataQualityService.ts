import { DATA_QUALITY } from '@/data/mockData';
import type { DataQualitySummary } from '@/types';

function delay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function getDataQuality(): Promise<DataQualitySummary> {
  return delay(DATA_QUALITY);
}
