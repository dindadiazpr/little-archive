const norm = s => (s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const get = async (url, opt={}) => {
  try { const r = await fetch(url,{...opt,headers:{'User-Agent':'static-site-build',...opt.headers},next:{revalidate:3600}});
    return r.ok ? await r.json() : null; } catch { return null; }
};
export async function track(t){
  const names=t.match||[t.title], titles=names.map(norm), artists=(t.artists||[t.artist]).map(norm);
  for (const country of ['ID','US','JP']) {
    const q=new URLSearchParams({term:`${names[0]} ${t.artist}`,entity:'song',limit:'25',country});
    const res=(await get(`https://itunes.apple.com/search?${q}`))?.results||[];
    const ok=res.filter(r=>artists.some(a=>norm(r.artistName).includes(a))
      && !/instrumental|karaoke|\blive\b|remix|sped up/i.test(r.trackName));
    const hit=ok.find(r=>titles.includes(norm(r.trackName)))
      || ok.find(r=>titles.includes(norm(r.trackName.split(/ [(\[-]/)[0])));
    if (hit) return {art:hit.artworkUrl100?.replace('100x100','1200x1200')||null,src:hit.previewUrl||null,
      link:hit.trackViewUrl||null,album:hit.collectionName||null};
  }
  return {art:null,src:null,link:null,album:null};
}
export async function poster(s){
  if (s.poster) return s.poster;
  if (s.anilist) {
    const d=await get('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({query:'query($id:Int){Media(id:$id,type:ANIME){coverImage{extraLarge}}}',variables:{id:s.anilist}})});
    return d?.data?.Media?.coverImage.extraLarge||null;
  }
  if (s.tv) {
    const d=await get(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(s.title)}`);
    return d && norm(d.name)===norm(s.title) && d.premiered?.startsWith(String(s.year)) ? d.image?.original||null : null;
  }
  const d=await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(s.wiki)}`);
  return d?.originalimage?.source || null;
}
