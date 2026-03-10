export enum JobStatus {
  PENDING = 'pending',
  GENERATING = 'generating',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum JobType {
  IMAGE = 'image',
  TEXT = 'text',
}

export interface ImageParameters {
  width?: number;
  height?: number;
  model?: string;
  seed?: number;
  style?: string;
}

export interface TextParameters {
  maxTokens?: number;
  temperature?: number;
  model?: string;
}

export type JobParameters = ImageParameters | TextParameters;

export interface CreateJobInput {
  prompt: string;
  type: JobType;
  parameters?: JobParameters;
  priority?: number;
  enhance?: boolean;
}

export interface JobResult {
  id: string;
  prompt: string;
  enhancedPrompt: string | null;
  type: string;
  status: string;
  result: string | null;
  error: string | null;
  parameters: JobParameters | null;
  priority: number;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}
