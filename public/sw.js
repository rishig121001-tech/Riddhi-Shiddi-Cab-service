const CACHE_NAME = 'riddhi-shiddhi-v2027-01-01.33';
const CORE_ASSETS = ['/','/styles.css','/app.js','/manifest.json','/manifest-driver.json','/manifest-admin.json','/driver','/admin','/icon.svg','/icon-192.png','/assets/hero-cab.jpg','/assets/slide-1-route.jpg','/assets/slide-2-colleges.jpg','/assets/slide-3-seats.jpg','/assets/slide-4-airport.jpg','/assets/slide-5-all-india.jpg','/assets/slide-6-book.jpg','/assets/fleet-hatchback.jpg','/assets/fleet-sedan.jpg','/assets/fleet-ertiga.jpg','/assets/fleet-innova.jpg','/assets/poster.jpg','/assets/booking-ladki.mp3','/assets/booking-ladka.mp3','/assets/customer-accept.mp3','/assets/rishi.jpg','/assets/driver-ratnesh.jpg'];
self.addEventListener('install',(event)=>{event.waitUntil(caches.open(CACHE_NAME).then((cache)=>Promise.all(CORE_ASSETS.map((u)=>cache.add(u).catch(()=>{})))));self.skipWaiting();});
self.addEventListener('activate',(event)=>{event.waitUntil(caches.keys().then((keys)=>Promise.all(keys.filter((k)=>k!==CACHE_NAME).map((k)=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',(event)=>{
  if(event.request.method!=='GET'||event.request.url.includes('/api/'))return;
  event.respondWith(fetch(event.request).then((res)=>{const clone=res.clone();caches.open(CACHE_NAME).then((cache)=>cache.put(event.request,clone)).catch(()=>{});return res;}).catch(async()=>{
    const hit=await caches.match(event.request,{ignoreSearch:true});
    if(hit)return hit;
    if(event.request.mode==='navigate'){const home=await caches.match('/');if(home)return home;}
    return new Response('No internet connection. Please reconnect and try again. Call: +91 9810248288',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
self.addEventListener('notificationclick',(event)=>{
  event.notification.close();
  const url=(event.notification.data&&event.notification.data.url)||'/';
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async(clients)=>{
    for(const client of clients){
      try{const u=new URL(client.url);if(u.pathname===url&&'focus'in client)return client.focus();}catch(e){}
    }
    for(const client of clients){if('navigate'in client&&'focus'in client){try{await client.navigate(url);return client.focus();}catch(e){}}}
    if(self.clients.openWindow)return self.clients.openWindow(url);
  }));
});
