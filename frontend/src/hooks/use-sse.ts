'use client';

import { useEffect, useRef, useCallback } from 'react';
import { SSE_URL } from '../lib/constants';

interface SSEEvent {
  type: string;
  data: {
    jobId: string;
    status: string;
    result?: string | null;
    error?: string | null;
    updatedAt?: string;
  };
}

type SSEHandler = (event: SSEEvent) => void;

export function useSSE(onEvent: SSEHandler) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const onEventRef = useRef(onEvent);
  const retryCountRef = useRef(0);
  onEventRef.current = onEvent;

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const es = new EventSource(`${SSE_URL}/stream`);

    const eventTypes = [
      'job:created',
      'job:status_changed',
      'job:completed',
      'job:failed',
      'job:cancelled',
    ];

    eventTypes.forEach((type) => {
      es.addEventListener(type, (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          retryCountRef.current = 0; // reset backoff on successful message
          onEventRef.current({ type, data });
        } catch {
          // ignore parse errors
        }
      });
    });

    es.onopen = () => { retryCountRef.current = 0; };

    es.onerror = () => {
      es.close();
      const delay = Math.min(1000 * 2 ** retryCountRef.current, 30000);
      retryCountRef.current += 1;
      setTimeout(connect, delay);
    };

    eventSourceRef.current = es;
  }, []);

  useEffect(() => {
    connect();
    return () => {
      eventSourceRef.current?.close();
    };
  }, [connect]);
}
