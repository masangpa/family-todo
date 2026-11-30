/* 우리집 할 일 점수 - 서비스 워커 (오프라인 실행 담당)
   앱을 고친 뒤 올릴 때는 아래 VERSION 숫자를 꼭 올려 주세요. (예: 1.0.1 -> 1.0.2)
   그래야 아이패드가 새 버전을 받아요. */
const VERSION = '1.0.10';
const CACHE = 'family-todo-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

// 1) 설치: 앱 파일을 아이패드에 저장
//    파일 하나가 실패해도(예: 아직 아이콘이 없거나 일시적 오류) 설치는 계속 진행하고,
//    성공한 파일만 캐시에 담습니다. 나중에 온라인일 때 자동으로 다시 채워집니다.
function precache() {
  return caches.open(CACHE).then((cache) =>
    Promise.all(
      ASSETS.map((url) =>
        fetch(new Request(url, { cache: 'reload' }))
          .then((res) => {
            if (res && (res.ok || res.type === 'opaque')) return cache.put(url, res);
          })
          .catch(() => {
            // 이 파일은 이번 설치에서 건너뜀 (전체 설치를 망가뜨리지 않음)
          })
      )
    )
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precache()
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

// 2) 활성화: 예전 버전 저장본 정리
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 3) 요청 처리
//    - 화면(HTML): 인터넷이 되면 새 버전, 안 되면(3초 안에 응답 없으면) 저장본
//    - 아이콘 등 나머지: 저장본 먼저, 없으면 인터넷
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

// 오프라인이고 저장본도 없을 때 보여 줄 최소 화면
const OFFLINE_HTML =
  '<!doctype html><html lang="ko"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>우리집 할 일 점수</title></head>' +
  '<body style="margin:0;display:grid;place-items:center;height:100vh;background:#f6f2f4;' +
  'font-family:-apple-system,\'Apple SD Gothic Neo\',sans-serif;color:#1d1b20;text-align:center">' +
  '<div><div style="font-size:56px">🏠</div>' +
  '<p style="font-size:22px;font-weight:800">지금은 인터넷이 없어요</p>' +
  '<p style="font-size:17px;color:#6b6670">잠시 뒤 다시 열어 주세요.</p></div></body></html>';

function offlineResponse() {
  return new Response(OFFLINE_HTML, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

// 저장된 앱 화면 찾기 (index.html -> './' -> 오프라인 안내)
function cachedShell() {
  return caches.match('./index.html')
    .then((hit) => hit || caches.match('./'))
    .then((hit) => hit || caches.match(self.registration.scope + 'index.html'))
    .then((hit) => hit || offlineResponse());
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // 화면 이동: 새 버전 우선, 실패하면 저장본
  if (req.mode === 'navigate') {
    event.respondWith(
      withTimeout(fetch(req), 3000)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cachedShell())
    );
    return;
  }

  // 그 밖의 파일: 저장본 먼저, 없으면 인터넷(성공한 응답만 저장)
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Offline' }));
    })
  );
});
