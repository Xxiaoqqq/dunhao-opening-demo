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
  "index.html": "004a129f4f367cee2f3f715449502f7a1fcae2dd90906f90e317ae9131e0c6a1",
  "island.woff2": "8cec528a6d9790887c33e06af71234e9a31e405050be6ef01927826aea7a6d40"
};
const PREFIX = 'yiyi-egg:' + ROOT.pathname + ':';
const NAME = PREFIX + '10-' + HASH['index.html'].slice(0,14);
const urlOf = path => new URL(path,ROOT).href;
const HOME = urlOf('index.html');
const pending = new Map();
function homeURL(u) {
  return u.origin === ROOT.origin && [ROOT.pathname, ROOT.pathname+'index.html'].includes(u.pathname) &&
    [...u.searchParams].every(([k,v])=> /^(v|again|hd|rooms|sound|enter)$/.test(k)&&/^\d{1,16}$/.test(v)||
       /^(from|isappinstalled|scene|subscene|utm_(?:source|medium|campaign|term|content))$/.test(k)&&v.length<=128);
}
function cleanHome(u){
  const url=new URL(u.pathname,ROOT);
  for(const key of ['v','again','hd','rooms','sound','enter'])if(u.searchParams.has(key))url.searchParams.set(key,u.searchParams.get(key));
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
    if(!(blob instanceof Blob)||typeof path!=='string'||!/^images\/\d\d\.webp$/.test(path)||!Object.hasOwnProperty.call(HASH,path))continue;
    writes.push((async()=>{
      if(!await cached(path))await remember(path,new Response(blob,{headers:{'Content-Type':'image/webp'}}));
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
      if((!v||Number(v)<=10)&&!u.searchParams.has('again')&&req.cache!=='reload')return saved;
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
