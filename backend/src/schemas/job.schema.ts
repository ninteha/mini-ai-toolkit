import { z } from 'zod';

export const imageParametersSchema = z.object({
  width: z.number().min(128).max(2048).optional().default(1024),
  height: z.number().min(128).max(2048).optional().default(1024),
  model: z.string().optional().default('flux'),
  seed: z.number().optional(),
  style: z.string().optional(),
});

export const textParametersSchema = z.object({
  maxTokens: z.number().min(1).max(4096).optional().default(1024),
  temperature: z.number().min(0).max(2).optional().default(0.7),
  model: z.string().optional().default('gemini-fast'),
});

export const createJobSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(2000, 'Prompt too long'),
  type: z.enum(['image', 'text']),
  parameters: z.union([imageParametersSchema, textParametersSchema]).optional(),
  priority: z.number().min(0).max(10).optional().default(0),
  enhance: z.boolean().optional().default(false),
});

export const queryJobsSchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  status: z.enum(['pending', 'generating', 'completed', 'failed', 'cancelled']).optional(),
  type: z.enum(['image', 'text']).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'priority']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const updatePrioritySchema = z.object({
  priority: z.number().min(0).max(10),
});

export type CreateJobDTO = z.infer<typeof createJobSchema>;
export type QueryJobsDTO = z.infer<typeof queryJobsSchema>;
