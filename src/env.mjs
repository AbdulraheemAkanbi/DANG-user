import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

export const env = createEnv({
  shared: {
    PORT: z.coerce.number().default(3000),
  },
  server: {
    NEXT_API_BASE_URL: z.string().url().optional(),
  },
  client: {
    NEXT_PUBLIC_BASE_URL: z.string().optional().default(''),
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_APP_ID: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: z.string().optional().default(''),
    NEXT_PUBLIC_FIREBASE_VAPID_KEY: z.string().optional().default(''),
    NEXT_PUBLIC_ENVIRONMENT: z.string().optional().default(''),
    NEXT_PUBLIC_PAYSTACK_TEST_PUBLIC_KEY: z.string().optional().default(''),
    NEXT_PUBLIC_PAYSTACK_LIVE_PUBLIC_KEY: z.string().optional().default(''),
  },
  runtimeEnv: {
    NEXT_API_BASE_URL: process.env.NEXT_API_BASE_URL,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
    NEXT_PUBLIC_FIREBASE_VAPID_KEY: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    NEXT_PUBLIC_ENVIRONMENT: process.env.NEXT_PUBLIC_ENVIRONMENT,
    NEXT_PUBLIC_PAYSTACK_TEST_PUBLIC_KEY:
      process.env.NEXT_PUBLIC_PAYSTACK_TEST_PUBLIC_KEY,
    NEXT_PUBLIC_PAYSTACK_LIVE_PUBLIC_KEY:
      process.env.NEXT_PUBLIC_PAYSTACK_LIVE_PUBLIC_KEY,
  },
  skipValidation: !!process.env.CI || !!process.env.SKIP_ENV_VALIDATION,
})