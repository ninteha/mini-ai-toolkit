export enum SSEEventType {
  JOB_CREATED = 'job:created',
  JOB_STATUS_CHANGED = 'job:status_changed',
  JOB_COMPLETED = 'job:completed',
  JOB_FAILED = 'job:failed',
  JOB_CANCELLED = 'job:cancelled',
}

export interface SSEEvent {
  type: SSEEventType;
  data: {
    jobId: string;
    status: string;
    result?: string | null;
    error?: string | null;
    updatedAt?: Date;
  };
}
