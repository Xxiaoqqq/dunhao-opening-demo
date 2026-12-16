'use strict';
// Only public, versioned files inside this game's own directory are eligible.
// A cached page must match the complete published bytes, including all the voices.
const ROOT = new URL(self.registration.scope);
const HASH = {
  "egg.svg": "713322973008129a33f330e0575eea3a0c85383742b3fe0a6efff66cecda1b8c",
  "images/01.webp": "996f05480d3e67793e296f4264d20c3233f45a2ae37d3054faa93dbff512100f",
  "images/02.webp": "cf85f49a52048a8d9da42e06aa7a3e08a6b4a9047f9080bf4c0a454de7c8c013",
  "images/03.webp": "d0c8b04ad52d7202d906f025d4d41e9136ebc97a5180cd74825802d09eea4ee2",
  "images/04.webp": "d4e3fc01a3e4000d82e0b17d916d361fee094c340bec5c5cea30b8848a2e9f13",
  "images/05.webp": "080080eac6575c64b31dbbed3ef614f3e31729f6ef1930c957eb872777b0bcfa",
  "images/06.webp": "2b2e9fc701bf23d947c804a43c934b5623bd85bb0d0e0944a98155e830ff8a54",
  "images/07.webp": "2753ff57d5443c9ce724eef4d45ebe269eec131279231cfa10c743eed3873837",
  "images/08.webp": "1d8fb3bd1509bcbb080ae83c8908a0afd56d0b6549f76a361438d194fdc8c256",
  "images/09.webp": "e4d3de15e3a78fcfd6f02d6a6ed191c8b0d886ffee225df587d62b6ddfddbce9",
  "images/10.webp": "88df80378a9d2adf6de5a801b5113fc6e05ebb375df6b122b4208ffc89633b55",
  "images/11.webp": "08900326e169d9e7b5ef2658f6ecd2b7fe77928450ab88aeae153b1615f4d5eb",
  "images/12.webp": "c71603e453fdf81e8fff4be177f7f82da50a53f372aef09c9d0c6670078da7a6",
  "images/13.webp": "d65c14768aa150428892e2a4bc4805a69d8a299dd576ab0fca1aecdc8b075d40",
  "images/14.webp": "ec7eb5dd6f815cfb18af415e7f1f48e56e0ac6d908e05e7211c4049df5a3056e",
  "images/15.webp": "f1168c98646b0be3b392a34f66b1309f4589f29d2399654804cb2670e825aa8c",
  "images/16.webp": "14eee9318c554b1a11ce8b6db7469be87f856e4923f5facf6aeded50df6b09cb",
  "images/17.webp": "ee1367e96c9f2ea4b7a1f7435708ae56ca905174d58e37ed15f1aa39ed2ca060",
  "index.html": "5a5c89e465a24e1f5d572ba3859f07862770b6ff3ab73f0bb99e67a1f37e0180",
  "island.woff2": "8cec528a6d9790887c33e06af71234e9a31e405050be6ef01927826aea7a6d40",
  "images/01.avif": "65c6aa4bf9dade7818b0cf6fdedb61d1299968606c6b3f09d47ab37cc4cbc1ba",
  "images/02.avif": "d463a55510e2ea8ffe861b237a9ca802431015aa4a63dfebbc2a10784e7749e6",
  "images/03.avif": "5c4b34083d5199c69d808a24dadc5cd18c31ff7018b053e2a0b392ef05c1addd",
  "images/04.avif": "64f7a7255b8e69983ca3c1c8a0e232ae73bba2dc0dc6b5c6ef16cc1f10ee4a5b",
  "images/05.avif": "b9aff4816f9401cc13ff70f36edac9c1de82c6e44fb87eb686125ebdac0d4e7c",
  "images/06.avif": "f891d11f0b8935a88cb90023f3d2e3f94048ff0010a441a38022974ff8f4d05d",
  "images/07.avif": "7d000ce3fe10a7c43485d7010d96365fbd6b8c7bdbf62110f8f65be8b9dafc74",
  "images/08.avif": "fbdfc774c93df3b36022a8c47e9ff496cad5d666dfdfbdc77e7986132e2cdf55",
  "images/09.avif": "2f35d333483c06011e4dbe1376720697640a5fec832f0dbc8026b851841123f6",
  "images/10.avif": "05d330e86181470175847232cd28e74a07e73daae3d0692f76d1f29b5bcabb28",
  "images/11.avif": "12999f05486ba1d0eeff71c76a21c26775525b90c41630302db5c3283fb3132f",
  "images/12.avif": "9826f18f1aeea38a53a186c4920651a7caa75a160c47dcb2bad3f2dfd67c619e",
  "images/13.avif": "665e11fb3ba4ce7c07f9d0cf7c7932195833179e771ae42f87e633d29ab78acc",
  "images/14.avif": "5d6b385125c849428336ebe9ab6c9972fcfe6f166b9dbf400b7eec0bca3d26b2",
  "images/15.avif": "07759c0013f7a34e93d22d8fc9c58ee463543b014119d78def096316ff9e0974",
  "images/16.avif": "bbac08aca98326ae7a833ba89694c0ee7b203576f428c5f2a2395e6550d8b3cb",
  "images/17.avif": "fae7a26cf8311e4082926cd9ce68f6fa34855fda4111e5987a02cd9005a1b8f3"
};
const PREFIX = 'yiyi-egg:' + ROOT.pathname + ':';
const NAME = PREFIX + '11-' + HASH['index.html'].slice(0,14);
const urlOf = path => new URL(path,ROOT).href;
const HOME = urlOf('index.html');
const pending = new Map();
function homeURL(u) {
  return u.origin === ROOT.origin && [ROOT.pathname, ROOT.pathname+'index.html'].includes(u.pathname) &&
    [...u.searchParams].every(([k,v])=> /^(v|again|hd|rooms|sound|enter|full)$/.test(k)&&/^\d{1,16}$/.test(v)||
       /^(from|isappinstalled|scene|subscene|utm_(?:source|medium|campaign|term|content))$/.test(k)&&v.length<=128);
}
function cleanHome(u){
  const url=new URL(u.pathname,ROOT);
  for(const key of ['v','again','hd','rooms','sound','enter','full'])if(u.searchParams.has(key))url.searchParams.set(key,u.searchParams.get(key));
  return url.href;
}
async function valid(path,res){
  if(!res || res.status!==200||res.redirected||res.type==='opaque'||res.headers.has('content-range'))return false;
  const body = await res.clone().arrayBuffer();
  const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256',body))]
    .map(x=>x.toString(16).padStart(2,'0')).join('');
  return sha===HASH[path];
}
async function remember(path,res) {
  if(!await valid(path,res))return false;
  await (await caches.open(NAME)).put(urlOf(path),res);
  return true;
}
async function get(url,ms,cache='default'){
  const stop = new AbortController(), timer=setTimeout(()=>stop.abort(),ms);
  try {
    const response=await fetch(url,{signal:stop.signal,cache,mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
    await response.clone().arrayBuffer();
    return response;
  }finally{clearTimeout(timer)}
}
async function install(){
  const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const client = windows.find(w=>homeURL(new URL(w.url)));
  if(client){
    try {if(await remember('index.html',await get(cleanHome(new URL(client.url)),16000,'force-cache')))return;}catch{}
  }
  if(!await remember('index.html',await get(HOME,30000,'reload')))throw Error('Incomplete island page');
}
self.addEventListener('install',e=>e.waitUntil(install().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  for(const key of await caches.keys()){
    if(!key.startsWith(PREFIX)||key===NAME)continue;
    const old=await caches.open(key);
    // Reuse only the public assets verified against the new manifest.
    for(const path of Object.keys(HASH)){
      if(path==='index.html'||await cached(path))continue;
      const response=await old.match(urlOf(path));
      if(response)await remember(path,response).catch(()=>false);
    }
    await caches.delete(key);
  }
})()));
async function cached(path){
  try{return await caches.match(urlOf(path),{cacheName:NAME})}catch{return undefined}
}
// The first page can finish fetching art before the worker controls it.
// Collect already loaded files from the HTTP cache, never request private files.
function saveUsed(path){
  if(!Object.prototype.hasOwnProperty.call(HASH,path)||path==='index.html')return;
  if(!pending.has(path))pending.set(path,(async()=>{
    if(!await cached(path))await remember(path,await get(urlOf(path),24000,'force-cache'));
  })().catch(()=>{}).finally(()=>pending.delete(path)));
  return pending.get(path);
}
self.addEventListener('message',e=>{
  if(!e.source||!homeURL(new URL(e.source.url))||!Array.isArray(e.data?.loaded))return;
  const writes=e.data.loaded.filter(x=>typeof x==='string').map(saveUsed);
  if(Array.isArray(e.data.images))for(const {path,blob} of e.data.images){
    if(!(blob instanceof Blob)||typeof path!=='string'||!/^images\/\d\d\.(?:webp|avif)$/.test(path)||!Object.hasOwnProperty.call(HASH,path))continue;
    writes.push((async()=>{
      if(!await cached(path))await remember(path,new Response(blob,{headers:{'Content-Type':path.endsWith('.avif')?'image/avif':'image/webp'}}));
    })().catch(()=>{}))
  }
  e.waitUntil(Promise.all(writes));
});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname)||req.headers.has('range'))return;
  if(req.mode==='navigate'&&homeURL(u)){
    e.respondWith((async()=>{
      const saved=await cached('index.html');
      if(!saved)return fetch(req);
      const v=u.searchParams.get('v');
      if(!u.searchParams.has('again')&&(v==='11'||(!v||Number(v)<=11)&&req.cache!=='reload'))return saved;
      // Explicit reloads and new version links can update immediately; recover
      // from a broken connection without replacing a good page by a prefix.
      try{
        const fresh=await get(cleanHome(u),2800,'no-cache');
        if(fresh.status===200 && fresh.headers.get('content-type')?.includes('text/html')){
          const data=await fresh.clone().text();
          if(data.includes('name="island-build"')&&data.trimEnd().endsWith('</html>'))return fresh;
        }
      }catch{}
      return saved;
    })());
    return;
  }
  const path=u.pathname.slice(ROOT.pathname.length);
  if(path==='index.html'||!Object.prototype.hasOwnProperty.call(HASH,path)||(u.search&&!/^\?retry=\d+$/.test(u.search)))return;
  const result=(async()=>{
    const found=await cached(path);
    if(found)return {res:found};
    const res=await fetch(req);
    return {res,write:remember(path,res.clone()).catch(()=>false)};
  })();
  e.waitUntil(result.then(x=>x.write).catch(()=>{}));
  e.respondWith(result.then(x=>x.res));
});

