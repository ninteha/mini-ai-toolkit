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

export interface Job {
  id: string;
  prompt: string;
  enhancedPrompt: string | null;
  type: JobType;
  status: JobStatus;
  result: string | null;
  error: string | null;
  parameters: JobParameters | null;
  priority: number;
  attempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse {
  jobs: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateJobInput {
  prompt: string;
  type: JobType;
  parameters?: JobParameters;
  priority?: number;
  enhance?: boolean;
}

export interface EnhancePromptResponse {
  original: string;
  enhanced: string;
}
