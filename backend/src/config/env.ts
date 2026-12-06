import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_ACCESS_SECRET'),
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL ?? '15m',
  codePepper: required('CODE_PEPPER'),
  codeTtlSeconds: Number(process.env.CODE_TTL_SECONDS ?? 300),
  codeResendSeconds: Number(process.env.CODE_RESEND_SECONDS ?? 60),
  webOrigin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  smsProvider: process.env.SMS_PROVIDER ?? 'console',
  emailProvider: process.env.EMAIL_PROVIDER ?? 'console',
  paymentMode: process.env.PAYMENT_MODE ?? 'simulated',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  isProduction: (process.env.NODE_ENV ?? 'development') === 'production',
};
