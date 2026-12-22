// HiYO 여행 뽑기 - 오프라인 지원 (앱 파일을 휴대폰에 저장해 두고 인터넷 없이 열기)
const CACHE = "trip-cards-v25";
const FILES = ["./", "./index.html", "./manifest.webmanifest",
  "./icon-friends-192.png", "./icon-friends-512.png", "./icon-friends-maskable-512.png",
  "./fonts/NanumSquareRoundR.woff2", "./fonts/NanumSquareRoundB.woff2", "./fonts/NanumSquareRoundEB.woff2"];
// 카드 사진: 앱 파일과 따로 담는다. 사진을 바꾸면 PHOTO_CACHE 번호를 올린다
const PHOTO_CACHE = "trip-photos-v1";
const PHOTOS = ["./photos/h01.webp", "./photos/c1.webp", "./photos/c2.webp", "./photos/c3.webp", "./photos/c5.webp", "./photos/c6.webp", "./photos/c7.webp", "./photos/c8.webp", "./photos/c9.webp", "./photos/c10.webp", "./photos/c11.webp", "./photos/c12.webp", "./photos/n01.webp", "./photos/n02.webp", "./photos/n03.webp", "./photos/n04.webp", "./photos/n05.webp", "./photos/n06.webp", "./photos/n07.webp", "./photos/n08.webp", "./photos/n10.webp", "./photos/n11.webp", "./photos/n12.webp", "./photos/n13.webp", "./photos/n14.webp", "./photos/n15.webp", "./photos/n16.webp", "./photos/n17.webp", "./photos/n18.webp", "./photos/n19.webp", "./photos/n20.webp", "./photos/n21.webp", "./photos/n24.webp", "./photos/n25.webp", "./photos/n26.webp", "./photos/n27.webp", "./photos/n28.webp", "./photos/n29.webp", "./photos/n30.webp", "./photos/n32.webp", "./photos/n33.webp", "./photos/n34.webp", "./photos/n36.webp", "./photos/n37.webp", "./photos/n38.webp", "./photos/n39.webp", "./photos/n40.webp", "./photos/n41.webp", "./photos/n42.webp", "./photos/n43.webp", "./photos/n46.webp", "./photos/n48.webp", "./photos/n51.webp", "./photos/n52.webp", "./photos/n53.webp", "./photos/n54.webp", "./photos/m01.webp", "./photos/m02.webp", "./photos/m03.webp", "./photos/m04.webp", "./photos/m05.webp", "./photos/m06.webp", "./photos/m07.webp", "./photos/m08.webp", "./photos/m09.webp", "./photos/m10.webp", "./photos/m11.webp", "./photos/m12.webp", "./photos/m13.webp", "./photos/m15.webp", "./photos/m16.webp", "./photos/m20.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
// 사진은 앱이 열린 뒤에 아직 없는 것만 네 장씩 담는다. 앱이 열리고 새 버전으로 바뀌는 속도에 영향을 주지 않는다
self.addEventListener("message", e => {
  if (e.data !== "photos") return;
  e.waitUntil(caches.open(PHOTO_CACHE).then(async c => {
    const have = new Set((await c.keys()).map(r => r.url)), todo = PHOTOS.filter(u => !have.has(new URL(u, self.location).href));
    const run = async () => { while (todo.length) await c.add(todo.shift()).catch(() => {}); };
    await Promise.all([run(), run(), run(), run()]);
  }));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PHOTO_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 앱 화면: 인터넷이 되면 최신 버전, 안 되면 저장된 버전
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // 글씨체: 저장해 둔 것을 먼저 쓴다
  if (url.origin === location.origin && url.pathname.includes("/fonts/")) { e.respondWith(caches.match(req).then(r => r || fetch(req))); return; }
  if (url.origin === location.origin && url.pathname.includes("/photos/")) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(PHOTO_CACHE).then(c => c.put(req, copy)); } return res;
    })));
  } else if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
  } else if (url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
  }
});
