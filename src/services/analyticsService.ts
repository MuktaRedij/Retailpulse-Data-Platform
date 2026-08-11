import { SALES_ANALYTICS, CUSTOMER_ANALYTICS, PRODUCT_ANALYTICS, DATA_MODEL, DATA_LINEAGE } from '@/data/mockData';
import type { SalesAnalytics, CustomerAnalytics, ProductAnalytics, DataModel, DataLineage } from '@/types';

function delay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function getSalesAnalytics(): Promise<SalesAnalytics> {
  return delay(SALES_ANALYTICS);
}

export async function getCustomerAnalytics(): Promise<CustomerAnalytics> {
  return delay(CUSTOMER_ANALYTICS);
}

export async function getProductAnalytics(): Promise<ProductAnalytics> {
  return delay(PRODUCT_ANALYTICS);
}

export async function getDataModels(): Promise<DataModel> {
  return delay(DATA_MODEL);
}

export async function getDataLineage(): Promise<DataLineage> {
  return delay(DATA_LINEAGE);
}
