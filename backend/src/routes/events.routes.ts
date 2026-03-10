import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { sseService } from '../services/sse.service';

const router = Router();

// GET /api/events/stream - SSE endpoint for real-time updates
router.get('/stream', (req: Request, res: Response) => {
  const clientId = uuidv4();

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  // Send initial connection event
  res.write(`event: connected\ndata: ${JSON.stringify({ clientId })}\n\n`);

  // Keep alive every 30s
  const keepAlive = setInterval(() => {
    res.write(': keepalive\n\n');
  }, 30000);

  sseService.addClient(clientId, res);

  req.on('close', () => {
    clearInterval(keepAlive);
    sseService.removeClient(clientId);
  });
});

export default router;
