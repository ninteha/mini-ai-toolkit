import { Response } from 'express';
import { SSEEvent } from '../types/events.types';

class SSEService {
  private clients: Map<string, Response> = new Map();

  addClient(clientId: string, res: Response): void {
    this.clients.set(clientId, res);

    res.on('close', () => {
      this.clients.delete(clientId);
    });
  }

  removeClient(clientId: string): void {
    this.clients.delete(clientId);
  }

  broadcast(event: SSEEvent): void {
    const data = `event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`;

    this.clients.forEach((client, clientId) => {
      try {
        client.write(data);
      } catch {
        this.clients.delete(clientId);
      }
    });
  }

  getClientCount(): number {
    return this.clients.size;
  }
}

export const sseService = new SSEService();
