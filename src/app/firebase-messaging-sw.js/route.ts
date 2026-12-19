import { getFirebaseWebConfig } from '@/lib/firebase/config'

export function GET() {
  const config = getFirebaseWebConfig()
  if (!config) {
    return new Response('// Firebase push not configured', {
      headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
    })
  }

  const body = `importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');

firebase.initializeApp(${JSON.stringify(config)});
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'Dang';
  const options = {
    body: payload.notification?.body || '',
    icon: '/favicon.ico',
    data: payload.data,
  };
  self.registration.showNotification(title, options);
});
`

  return new Response(body, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  })
}