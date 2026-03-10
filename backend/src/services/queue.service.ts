import { Queue, QueueEvents } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import { CreateJobDTO } from '../schemas/job.schema';

const connection = createRedisConnection();

export const generationQueue = new Queue('generation', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 500 },
  },
});

export const queueEvents = new QueueEvents('generation', { connection });

class QueueService {
  async addJob(jobId: string, data: CreateJobDTO & { enhancedPrompt?: string }): Promise<void> {
    await generationQueue.add(
      'generate',
      { jobId, ...data },
      {
        jobId,
        priority: data.priority ?? 0,
      },
    );
  }

  async cancelJob(jobId: string): Promise<boolean> {
    const job = await generationQueue.getJob(jobId);
    if (!job) return false;

    const state = await job.getState();
    if (state === 'waiting' || state === 'delayed') {
      await job.remove();
      return true;
    }

    if (state === 'active') {
      await job.moveToFailed(new Error('Cancelled by user'), '0');
      return true;
    }

    return false;
  }

  async retryJob(jobId: string, data: CreateJobDTO & { enhancedPrompt?: string }): Promise<void> {
    // Use a new unique BullMQ job ID to avoid duplicate ID rejection
    await generationQueue.add(
      'generate',
      { jobId, ...data },
      { priority: data.priority ?? 0 },
    );
  }

  async getQueueStats() {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      generationQueue.getWaitingCount(),
      generationQueue.getActiveCount(),
      generationQueue.getCompletedCount(),
      generationQueue.getFailedCount(),
      generationQueue.getDelayedCount(),
    ]);

    return { waiting, active, completed, failed, delayed };
  }
}

export const queueService = new QueueService();
