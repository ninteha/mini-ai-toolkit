import { env } from './env';

// Use the same ioredis version as BullMQ to avoid type conflicts
// eslint-disable-next-line @typescript-eslint/no-var-requires
const IORedis = require('bullmq/node_modules/ioredis').default;

export const redisConnectionConfig = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  maxRetriesPerRequest: null,
};

export const createRedisConnection = () => {
  return new IORedis(redisConnectionConfig);
};

// Singleton for general cache operations
let cacheClient: any = null;

export const getCacheClient = () => {
  if (!cacheClient) {
    cacheClient = createRedisConnection();
  }
  return cacheClient;
};
