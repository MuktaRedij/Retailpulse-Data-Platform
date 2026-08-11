import { PIPELINES, PIPELINE_DETAILS } from '@/data/mockData';
import type { Pipeline, PipelineDetails } from '@/types';

function delay<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function getPipelines(): Promise<Pipeline[]> {
  return delay(PIPELINES);
}

export async function getPipelineDetails(id: string): Promise<PipelineDetails> {
  const details = PIPELINE_DETAILS[id];
  if (!details) {
    throw new Error(`Pipeline ${id} not found`);
  }
  return delay(details);
}

export async function getPipelineRuns(id: string) {
  const details = PIPELINE_DETAILS[id];
  if (!details) throw new Error(`Pipeline ${id} not found`);
  return delay(details.runs);
}
