import { prisma } from '../config/database';
import { CreateJobDTO, QueryJobsDTO } from '../schemas/job.schema';
import { JobStatus, JobType } from '../types/job.types';
import { SSEEventType } from '../types/events.types';
import { queueService } from './queue.service';
import { sseService } from './sse.service';
import { cacheService } from './cache.service';
import { promptService } from './prompt.service';

class JobService {
  async createJob(input: CreateJobDTO) {
    let enhancedPrompt: string | undefined;

    if (input.enhance) {
      enhancedPrompt = await promptService.enhance(input.prompt, input.type as JobType);
    }

    const job = await prisma.job.create({
      data: {
        prompt: input.prompt,
        enhancedPrompt: enhancedPrompt || null,
        type: input.type,
        status: JobStatus.PENDING,
        parameters: input.parameters as any,
        priority: input.priority ?? 0,
      },
    });

    await queueService.addJob(job.id, {
      ...input,
      enhancedPrompt,
    });

    await cacheService.invalidatePattern('jobs:list:*');

    sseService.broadcast({
      type: SSEEventType.JOB_CREATED,
      data: { jobId: job.id, status: job.status },
    });

    return job;
  }

  async getJob(id: string) {
    const cacheKey = `job:${id}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const job = await prisma.job.findUnique({ where: { id } });
    if (job) {
      await cacheService.set(cacheKey, job, 300);
    }
    return job;
  }

  async getJobs(query: QueryJobsDTO) {
    const { page, limit, status, type, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.job.count({ where }),
    ]);

    return {
      jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateJobStatus(id: string, status: JobStatus, result?: string, error?: string) {
    const job = await prisma.job.update({
      where: { id },
      data: {
        status,
        result: result || undefined,
        error: error || undefined,
        attempts: status === JobStatus.GENERATING ? { increment: 1 } : undefined,
      },
    });

    await cacheService.del(`job:${id}`);
    await cacheService.invalidatePattern('jobs:list:*');

    const eventType = status === JobStatus.COMPLETED
      ? SSEEventType.JOB_COMPLETED
      : status === JobStatus.FAILED
        ? SSEEventType.JOB_FAILED
        : status === JobStatus.CANCELLED
          ? SSEEventType.JOB_CANCELLED
          : SSEEventType.JOB_STATUS_CHANGED;

    sseService.broadcast({
      type: eventType,
      data: {
        jobId: id,
        status: job.status,
        result: job.result,
        error: job.error,
        updatedAt: job.updatedAt,
      },
    });

    return job;
  }

  async cancelJob(id: string) {
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) throw new Error('Job not found');

    if (job.status !== JobStatus.PENDING && job.status !== JobStatus.GENERATING) {
      throw new Error(`Cannot cancel job with status: ${job.status}`);
    }

    await queueService.cancelJob(id);
    return this.updateJobStatus(id, JobStatus.CANCELLED);
  }

  async retryJob(id: string) {
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) throw new Error('Job not found');

    if (job.status !== JobStatus.FAILED && job.status !== JobStatus.CANCELLED) {
      throw new Error(`Cannot retry job with status: ${job.status}`);
    }

    await this.updateJobStatus(id, JobStatus.PENDING);

    await queueService.retryJob(id, {
      prompt: job.prompt,
      type: job.type as 'image' | 'text',
      parameters: job.parameters as any,
      priority: job.priority,
      enhance: false,
      enhancedPrompt: job.enhancedPrompt || undefined,
    });

    return this.getJob(id);
  }

  async updatePriority(id: string, priority: number) {
    const job = await prisma.job.update({
      where: { id },
      data: { priority },
    });

    await cacheService.del(`job:${id}`);
    return job;
  }
}

export const jobService = new JobService();
