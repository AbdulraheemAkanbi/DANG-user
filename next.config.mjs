import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createSecureHeaders } from 'next-secure-headers'
import pc from 'picocolors'

import './src/env.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const packageJson = JSON.parse(
  readFileSync(path.join(__dirname, './package.json')).toString('utf-8'),
)

const trueEnv = ['true', '1', 'yes']

const isProd = process.env.NODE_ENV === 'production'

const NEXT_BUILD_ENV_CSP = trueEnv.includes(
  process.env?.NEXT_BUILD_ENV_CSP ?? 'true',
)

const defaultApiBase = process.env.NEXT_API_BASE_URL ?? 'https://dang-g9kj.onrender.com'

/** @type {string[]} */
const connectSrcExtras = []
try {
  const { origin, protocol } = new URL(defaultApiBase)
  connectSrcExtras.push(origin)
  if (protocol === 'http:') {
    connectSrcExtras.push(origin.replace('http:', 'https:'))
  }
}
catch {
  connectSrcExtras.push('http://localhost:8080')
}

/** Paystack Inline checkout (`js.paystack.co` + checkout iframe). */
const paystackScriptSrc = ['https://js.paystack.co']
const paystackFrameSrc = [
  'https://checkout.paystack.com',
  'https://*.paystack.com',
  'https://*.paystack.co',
]
const paystackConnectSrc = [
  'https://api.paystack.com',
  'https://standard.paystack.co',
]

/** `POST /uploads` presigned PUT (`uploadUrl`) — R2 / S3-compatible storage. */
const uploadStorageConnectSrc = [
  'https://*.r2.cloudflarestorage.com',
  'https://*.cloudflarestorage.com',
]

const streamChatConnectSrc = [
  'https://chat.stream-io-api.com',
  'https://*.stream-io-api.com',
  'wss://chat.stream-io-api.com',
  'wss://*.stream-io-api.com',
]

const dailyConnectSrc = [
  'https://*.daily.co',
  'wss://*.daily.co',
  'https://c.daily.co',
]

const secureHeaders = createSecureHeaders({
  contentSecurityPolicy: {
    directives: NEXT_BUILD_ENV_CSP
      ? {
          defaultSrc: '\'self\'',
          styleSrc: ['\'self\'', '\'unsafe-inline\''],
          scriptSrc: [
            '\'self\'',
            '\'unsafe-eval\'',
            '\'unsafe-inline\'',
            'https://accounts.google.com',
            'https://apis.google.com',
            'https://www.gstatic.com',
            ...paystackScriptSrc,
          ],
          frameSrc: [
            '\'self\'',
            'blob:',
            'https://accounts.google.com',
            'https://*.daily.co',
            ...paystackFrameSrc,
          ],
          formAction: ['\'self\'', ...paystackFrameSrc],
          connectSrc: [
            '\'self\'',
            ...connectSrcExtras,
            ...uploadStorageConnectSrc,
            ...paystackConnectSrc,
            'https://accounts.google.com',
            'https://oauth2.googleapis.com',
            'https://fcmregistrations.googleapis.com',
            'https://firebaseinstallations.googleapis.com',
            'https://firebase.googleapis.com',
            'https://www.googleapis.com',
            ...streamChatConnectSrc,
            ...dailyConnectSrc,
          ],
          mediaSrc: ['\'self\'', 'https:', 'http:', 'data:', 'blob:'],
          imgSrc: ['\'self\'', 'https:', 'http:', 'data:', 'blob:'],
          workerSrc: ['blob:', '\'self\'', 'https://www.gstatic.com'],
          fontSrc: ['\'self\'', 'data:'],
        }
      : {},
  },
  ...(NEXT_BUILD_ENV_CSP && isProd
    ? {
        forceHTTPSRedirect: [
          true,
          { maxAge: 60 * 60 * 24 * 4, includeSubDomains: true },
        ],
      }
    : {}),
  referrerPolicy: 'same-origin',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
    ],
    contentSecurityPolicy: 'default-src \'self\'; script-src \'none\'; sandbox;',
  },

  async headers() {
    return [
      {
        source: '/:path((?!api).*)*',
        headers: [
          ...secureHeaders,
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'same-origin' },
        ],
      },
    ]
  },

  env: {
    APP_NAME: packageJson.name ?? 'dang_app',
    APP_VERSION: packageJson.version ?? '0.0.0',
    API_BASE_URL: defaultApiBase,
  },
}

if (!NEXT_BUILD_ENV_CSP) {
  console.log(
    `- ${pc.green('info')} CSP disabled via NEXT_BUILD_ENV_CSP`,
  )
}

export default nextConfig