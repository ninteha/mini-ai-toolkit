import { Worker, Job } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import { jobService } from '../services/job.service';
import { getProvider } from '../providers/provider.factory';
import { JobStatus, JobType } from '../types/job.types';
import { prisma } from '../config/database';

interface GenerationJobData {
  jobId: string;
  prompt: string;
  enhancedPrompt?: string;
  type: 'image' | 'text';
  parameters?: Record<string, any>;
}

export function startWorker() {
  const worker = new Worker<GenerationJobData>(
    'generation',
    async (job: Job<GenerationJobData>) => {
      const { jobId, prompt, enhancedPrompt, type, parameters } = job.data;

      // Check if job was cancelled before we start
      const currentJob = await prisma.job.findUnique({ where: { id: jobId } });
      if (!currentJob || currentJob.status === JobStatus.CANCELLED) {
        console.log(`[Worker] Job ${jobId} was cancelled, skipping`);
        return;
      }

      console.log(`[Worker] Processing job ${jobId} (type: ${type})`);

      // Update status to generating
      await jobService.updateJobStatus(jobId, JobStatus.GENERATING);

      // Get the right provider
      const provider = getProvider(type as JobType);

      // Use enhanced prompt if available, otherwise original
      const finalPrompt = enhancedPrompt || prompt;

      // Generate content
      const result = await provider.generate(finalPrompt, parameters);

      // Check again if cancelled during generation
      const afterJob = await prisma.job.findUnique({ where: { id: jobId } });
      if (afterJob?.status === JobStatus.CANCELLED) {
        console.log(`[Worker] Job ${jobId} was cancelled during generation, discarding result`);
        return;
      }

      // Update job with result
      await jobService.updateJobStatus(jobId, JobStatus.COMPLETED, result);

      console.log(`[Worker] Job ${jobId} completed`);
      return result;
    },
    {
      connection: createRedisConnection(),
      concurrency: 3,
      limiter: {
        max: 5,
        duration: 10000,
      },
    },
  );

  worker.on('failed', async (job, err) => {
    if (job) {
      console.error(`[Worker] Job ${job.data.jobId} failed:`, err.message);

      const isLastAttempt = job.attemptsMade >= (job.opts.attempts ?? 3);
      if (isLastAttempt) {
        await jobService.updateJobStatus(
          job.data.jobId,
          JobStatus.FAILED,
          undefined,
          err.message,
        );
      }
    }
  });

  worker.on('error', (err) => {
    console.error('[Worker] Error:', err.message);
  });

  console.log('[Worker] Generation worker started');
  return worker;
}
