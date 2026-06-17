export const configuration = () => ({
  app: {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    siteName: process.env.SITE_NAME ?? 'RunToAI',
    siteUrl: process.env.SITE_URL ?? 'http://localhost:3000',
    apiUrl: process.env.API_URL ?? 'http://localhost:3001',
  },
  api: {
    port: Number(process.env.API_PORT ?? 3001),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  },
  auth: {
    adminJwtSecret: process.env.ADMIN_JWT_SECRET ?? 'change_me',
    adminJwtExpiresIn: process.env.ADMIN_JWT_EXPIRES_IN ?? '7d',
  },
  database: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://runtoai:runtoai_password@localhost:5432/runtoai',
  },
  redis: {
    url: process.env.REDIS_URL ?? 'redis://localhost:6379',
    queueUrl: process.env.QUEUE_REDIS_URL ?? 'redis://localhost:6379',
    bullmqPrefix: process.env.BULLMQ_PREFIX ?? 'runtoai',
  },
  typesense: {
    host: process.env.TYPESENSE_HOST ?? 'localhost',
    port: Number(process.env.TYPESENSE_PORT ?? 8108),
    protocol: process.env.TYPESENSE_PROTOCOL ?? 'http',
    apiKey: process.env.TYPESENSE_API_KEY ?? 'runtoai_typesense_key',
  },
});
