import { Router } from 'express';
import jobsRouter from './jobs.routes';
import eventsRouter from './events.routes';
import { promptService } from '../services/prompt.service';
import { JobType } from '../types/job.types';
import { queueService } from '../services/queue.service';

const router = Router();

router.use('/jobs', jobsRouter);
router.use('/events', eventsRouter);

// POST /api/prompts/enhance - Enhance a prompt
router.post('/prompts/enhance', async (req, res, next) => {
  try {
    const { prompt, type } = req.body;

    if (!prompt || !type) {
      res.status(400).json({ error: 'prompt and type are required' });
      return;
    }

    const enhanced = await promptService.enhance(prompt, type as JobType);
    res.json({ original: prompt, enhanced });
  } catch (error) {
    next(error);
  }
});

// GET /api/queue/stats - Get queue statistics
router.get('/queue/stats', async (_req, res, next) => {
  try {
    const stats = await queueService.getQueueStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

export default router;
