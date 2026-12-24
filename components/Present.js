'use client';
import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import Art from './Art';
import {useAudio} from './Player';

// Big-screen mode. Everything is sized in em from one viewport-based font size,
// so a slide looks the same on a laptop, a projector and a 4K TV.
export default function Present({music,films,onClose}){
  const slides=[{kind:'title'},...music.map(s=>({kind:'song',...s})),...films.map(s=>({kind:'story',...s})),{kind:'end'}];
  const [i,set]=useState(0); const [awake,setAwake]=useState(true);
  const audio=useAudio(); const box=useRef(null); const timer=useRef(null);
  const s=slides[i], last=slides.length-1, on=!!s.src&&audio.src===s.src, playing=on&&audio.playing;
  const go=n=>{n=Math.max(0,Math.min(last,n)); if(n===i)return; audio.stop(); set(n)};
  const toggle=()=>{if(s.src)audio.toggle(s.src)};
  const exit=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});onClose()};
  const wake=()=>{setAwake(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setAwake(false),3000)};

  useEffect(()=>{
    audio.stop(); box.current.focus(); wake();
    const images=[...music,...films].filter(x=>x.art).map(x=>{const im=new Image();im.src=x.art;return im});
    const overflow=document.documentElement.style.overflow; document.documentElement.style.overflow='hidden';
    // The browser handles Esc itself in fullscreen, so leaving fullscreen also closes the presentation.
    const full=()=>{if(!document.fullscreenElement)onClose()};
    document.addEventListener('fullscreenchange',full);
    return ()=>{images.length=0;clearTimeout(timer.current);audio.stop();document.documentElement.style.overflow=overflow;document.removeEventListener('fullscreenchange',full)};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useEffect(()=>{
    const key=e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      const act={ArrowRight:()=>go(i+1),ArrowDown:()=>go(i+1),PageDown:()=>go(i+1),
        ArrowLeft:()=>go(i-1),ArrowUp:()=>go(i-1),PageUp:()=>go(i-1),
        Home:()=>go(0),End:()=>go(last),Escape:exit,' ':()=>{if(!e.repeat)toggle()}}[e.key];
      if(act){e.preventDefault();act()}
    };
    window.addEventListener('keydown',key); return ()=>window.removeEventListener('keydown',key);
  });

  const label='text-[.72em] uppercase tracking-[.2em] text-mute';
  const btn='rounded-full px-[1em] py-[.5em] hover:bg-paper/10 disabled:opacity-30';
  return <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Presentation" onPointerMove={wake} onPointerDown={wake}
    className={`fixed inset-0 z-[45] overflow-hidden bg-ink text-[min(1.6vw,2.85vh)] outline-none portrait:text-[min(3.6vw,2vh)] ${awake?'':'cursor-none'}`}>
    <AnimatePresence initial={false}>
      <motion.div key={i} className="absolute inset-0" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.6}}>
        {s.art&&<Art src={s.art} alt="" className="absolute inset-0 h-full w-full scale-110 blur-3xl"/>}
        <div className={`absolute inset-0 ${s.kind==='story'?'bg-[#eee3df]/90':'bg-[#f7f2ed]/90'}`}/>
        {(s.kind==='title'||s.kind==='end')&&<>
          <div aria-hidden className="absolute -right-[14em] top-1/2 h-[44em] w-[44em] -translate-y-1/2 rounded-full opacity-30" style={{background:'repeating-radial-gradient(circle,#c9a9ad 0 .06em,transparent .06em .7em)'}}/>
          <div className="relative flex h-full flex-col justify-center px-[5em]">
            {s.kind==='title'?<>
              <p className={label}>A personal collection · 2026</p>
              <h2 className="mt-[.25em] max-w-[8.5em] font-serif text-[5.6em] leading-[.95]">A Little Archive of <em className="text-[#a57985]">Things I Love</em></h2>
              <p className="mt-[1.6em] max-w-[28em] text-[1.05em] leading-relaxed text-mute">A collection of songs, stories, and little worlds that stayed with me.</p>
            </>:<>
              <p className="max-w-[18em] font-serif text-[2.7em] italic leading-snug">Not everything needs a reason to be loved. Sometimes a song, a story, or a fictional world just stays with you.</p>
              <p className="mt-[2em] text-[1.05em] text-mute">That’s pretty much it. Thanks for taking a look.</p>
            </>}
          </div></>}
        {(s.kind==='song'||s.kind==='story')&&<div className="relative flex h-full items-center justify-center gap-[4em] px-[5em] pb-[2em] portrait:flex-col portrait:gap-[2em] portrait:px-[2em]">
          <div className={`shrink-0 overflow-hidden bg-navy shadow-2xl shadow-[#8e7476]/30 ${s.kind==='song'?'h-[22em] w-[22em]':'h-[27em] w-[18em]'}`}>
            {s.art?<Art src={s.art} alt={s.title} className="h-full w-full"/>
              :<div aria-hidden className="h-full w-full" style={{background:'radial-gradient(circle,#b58e98 0 1.2em,#f7f2ed 1.2em 3em,transparent 3em),repeating-radial-gradient(circle,#c9a9ad 0 .06em,transparent .06em .5em)'}}/>}
          </div>
          <div className="min-w-0 max-w-[27em] flex-1 portrait:w-full portrait:flex-none">
            <p className={label}>{s.kind==='song'?'Songs on repeat':`${s.type} · ${s.year}`}</p>
            <h2 className={`mt-[.25em] break-words font-serif leading-[1.02] ${s.kind==='song'?'text-[4.4em] italic':'text-[3.6em]'}`}>{s.title}</h2>
            {s.kind==='song'?<>
              <p className="mt-[.7em] text-[1.4em]">{s.artist}</p>
              {s.album&&<p className="mt-[.3em] text-[.9em] text-mute">{s.album}</p>}
              {s.src?<div className="mt-[2em] flex items-center gap-[1.4em]">
                <button onClick={toggle} className="h-[5em] w-[5em] shrink-0 rounded-full border border-paper text-[.8em] uppercase tracking-widest hover:bg-paper hover:text-ink">{playing?'Pause':'Play'}</button>
                <div className="h-[.2em] w-[14em] overflow-hidden rounded-full bg-paper/15"><div className="h-full bg-[#b58e98]" style={{width:`${on&&audio.d?audio.t/audio.d*100:0}%`}}/></div>
              </div>:null}
              {on&&audio.error&&<p className="mt-[1em] text-[.8em] text-mute">Preview unavailable. Check the internet connection.</p>}
            </>:<>
              <p className="mt-[1em] text-[.9em] text-mute">{s.genre}</p>
              <p className="mt-[1.2em] text-[1.15em] leading-relaxed">{s.text}</p>
            </>}
          </div>
        </div>}
      </motion.div>
    </AnimatePresence>
    <div className={`absolute inset-x-0 bottom-0 flex items-center justify-between px-[2.5em] py-[1.2em] text-[.72em] text-mute transition-opacity duration-500 focus-within:opacity-100 ${awake?'':'opacity-0'}`}>
      <div className="flex items-center"><button className={btn} onClick={()=>go(i-1)} disabled={i===0}>← Previous</button>
        <span className="px-[1em] tabular-nums" aria-live="polite">{i+1} / {slides.length}</span>
        <button className={btn} onClick={()=>go(i+1)} disabled={i===last}>Next →</button></div>
      <span className="portrait:hidden">Arrow keys to move · Space to play</span>
      <button className={btn} onClick={exit}>Exit</button>
    </div>
  </div>;
}
