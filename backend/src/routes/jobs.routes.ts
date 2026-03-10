import { Router, Request, Response, NextFunction } from 'express';
import { jobService } from '../services/job.service';
import { validate } from '../middleware/validate';
import { createJobSchema, queryJobsSchema, updatePrioritySchema } from '../schemas/job.schema';

const router = Router();

// Wrap async route handlers
const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => fn(req, res, next).catch(next);

// POST /api/jobs - Create a new generation job
router.post(
  '/',
  validate(createJobSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const job = await jobService.createJob(req.body);
    res.status(201).json(job);
  }),
);

// GET /api/jobs - List all jobs with pagination & filters
router.get(
  '/',
  validate(queryJobsSchema, 'query'),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await jobService.getJobs(req.query as any);
    res.json(result);
  }),
);

// GET /api/jobs/:id - Get a single job
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const job = await jobService.getJob(id);
    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.json(job);
  }),
);

// PATCH /api/jobs/:id/cancel - Cancel a job
router.patch(
  '/:id/cancel',
  asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const job = await jobService.cancelJob(id);
    res.json(job);
  }),
);

// POST /api/jobs/:id/retry - Retry a failed job
router.post(
  '/:id/retry',
  asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const job = await jobService.retryJob(id);
    res.json(job);
  }),
);

// PATCH /api/jobs/:id/priority - Update job priority
router.patch(
  '/:id/priority',
  validate(updatePrioritySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const job = await jobService.updatePriority(id, req.body.priority);
    res.json(job);
  }),
);

export default router;
