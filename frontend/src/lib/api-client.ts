import axios from 'axios';
import { API_URL } from './constants';
import { Job, PaginatedResponse, CreateJobInput, EnhancePromptResponse } from '../types';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export async function createJob(input: CreateJobInput): Promise<Job> {
  const { data } = await api.post<Job>('/jobs', input);
  return data;
}

export async function getJobs(params?: {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: string;
}): Promise<PaginatedResponse> {
  const { data } = await api.get<PaginatedResponse>('/jobs', { params });
  return data;
}

export async function getJob(id: string): Promise<Job> {
  const { data } = await api.get<Job>(`/jobs/${id}`);
  return data;
}

export async function cancelJob(id: string): Promise<Job> {
  const { data } = await api.patch<Job>(`/jobs/${id}/cancel`);
  return data;
}

export async function retryJob(id: string): Promise<Job> {
  const { data } = await api.post<Job>(`/jobs/${id}/retry`);
  return data;
}

export async function updatePriority(id: string, priority: number): Promise<Job> {
  const { data } = await api.patch<Job>(`/jobs/${id}/priority`, { priority });
  return data;
}

export async function enhancePrompt(prompt: string, type: string): Promise<EnhancePromptResponse> {
  const { data } = await api.post<EnhancePromptResponse>('/prompts/enhance', { prompt, type });
  return data;
}
