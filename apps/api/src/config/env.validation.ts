type Env = Record<string, string | undefined>;

export function validateEnvironment(config: Env) {
  const requiredKeys = [
    'DATABASE_URL',
    'REDIS_URL',
    'TYPESENSE_HOST',
    'TYPESENSE_PORT',
    'TYPESENSE_PROTOCOL',
    'TYPESENSE_API_KEY',
    'ADMIN_JWT_SECRET',
  ];

  const missingKeys = requiredKeys.filter((key) => !config[key]);

  if (missingKeys.length > 0 && config.NODE_ENV === 'production') {
    throw new Error(`Missing environment variables: ${missingKeys.join(', ')}`);
  }

  return config;
}
