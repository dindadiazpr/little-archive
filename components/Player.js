'use client';
import {createContext,useContext,useRef,useState} from 'react';
const Ctx=createContext(null);
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// One <audio> for the whole page, so two tracks can never overlap.
export function AudioProvider({children}){
  const ref=useRef(null);
  const [s,set]=useState({src:null,playing:false,t:0,d:0,vol:.8,error:null});
  const up=p=>set(o=>({...o,...p}));
  const stop=()=>{const a=ref.current; if(!a)return; a.pause(); a.removeAttribute('src'); a.load(); up({src:null,playing:false,t:0,d:0,error:null})};
  const play=src=>{if(!src)return;const a=ref.current;if(!a)return;a.pause();a.src=src;up({src,playing:false,t:0,d:0,error:null});a.volume=s.vol;a.play().catch(e=>{if(e.name!=='AbortError')up({error:src})})};
  const toggle=src=>{const a=ref.current;
    if(s.src===src && !a.paused) return a.pause();
    if(s.src!==src){a.src=src; up({src,t:0,d:0,error:null})}
    a.volume=s.vol; a.play().catch(e=>{if(e.name!=='AbortError') up({error:src})})};
  const seek=t=>{ref.current.currentTime=t; up({t})};
  const volume=v=>{ref.current.volume=v; up({vol:v})};
  return <Ctx.Provider value={{...s,toggle,stop,play,seek,volume}}>{children}
    <audio ref={ref} preload="none" onPlay={()=>up({playing:true})} onPause={()=>up({playing:false})}
      onTimeUpdate={e=>up({t:e.target.currentTime})} onLoadedMetadata={e=>up({d:e.target.duration})}
      onError={()=>{const src=ref.current.getAttribute('src'); if(src) up({error:src,playing:false})}}/>
  </Ctx.Provider>;
}
export const useAudio=()=>useContext(Ctx);
export default function Player({item,onPrev,onNext}){
  const a=useAudio(); const on=!!item.src&&a.src===item.src; const t=on?a.t:0, d=on?a.d:0;
  const btn='min-h-11 px-2 text-[10px] sm:text-xs uppercase tracking-[.12em] sm:tracking-[.2em] text-mute hover:text-paper transition-colors';
  return <div className="mt-6 w-full max-w-md min-w-0">
    <input type="range" aria-label="Seek" min="0" max={d||1} step="0.1" value={t} disabled={!d} onChange={e=>a.seek(+e.target.value)} className="w-full accent-[#b58e98]"/>
    <div className="flex justify-between text-xs tabular-nums text-mute"><span>{clock(t)}</span><span>{d?clock(d):'0:30'} preview</span></div>
    <div className="mt-3 flex items-center justify-between gap-2">
      <button className={btn} onClick={onPrev}>Previous</button>
      <button onClick={()=>a.toggle(item.src)} disabled={!item.src} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16 rounded-full border border-paper text-xs uppercase tracking-widest hover:bg-paper hover:text-ink disabled:opacity-30">{on&&a.playing?'Pause':'Play'}</button>
      <button className={btn} onClick={onNext}>Next</button>
    </div>
    <label className="mt-3 flex flex-wrap items-center gap-3 text-xs text-mute">Volume<input type="range" min="0" max="1" step="0.05" value={a.vol} onChange={e=>a.volume(+e.target.value)} className="w-28 max-w-full accent-[#b58e98]"/></label>
    <p className="mt-3 text-xs text-mute">{!item.src||(on&&a.error)?'Preview unavailable. ':''}
      {item.link&&<a className="mr-4 underline underline-offset-4" href={item.link} target="_blank" rel="noreferrer">Full track on Apple Music</a>}
      <a className="underline underline-offset-4" href={`https://open.spotify.com/search/${encodeURIComponent(item.title+' '+item.artist)}`} target="_blank" rel="noreferrer">Search on Spotify</a></p>
  </div>;
}
