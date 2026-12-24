'use client';
import {useCallback,useState} from 'react';
import {AnimatePresence,motion,MotionConfig} from 'framer-motion';
import Art from './Art';
import Present from './Present';
import Player,{AudioProvider,useAudio} from './Player';

function useDeck(list,audioKey=''){
  const [i,set]=useState(0); const {stop,play}=useAudio();
  const go=n=>{const next=(n+list.length)%list.length;const item=list[next];const src=audioKey?(item[audioKey]?.src):item.src;if(src)play(src);else stop();set(next)};
  return {i,item:list[i],go,prev:()=>go(i-1),next:()=>go(i+1)};
}
const Fade=({k,children,className,from})=><AnimatePresence mode="wait" initial={false}>
  <motion.div key={k} className={className} initial={{opacity:0,...from}} animate={{opacity:1,x:0,scale:1}} exit={{opacity:0}} transition={{duration:.45}}>{children}</motion.div></AnimatePresence>;
function Index({list,deck}){
  return <ol className="mx-auto mt-10 sm:mt-12 max-w-6xl border-t border-paper/15">{list.map((s,n)=><li key={s.title}>
    <button onClick={()=>n!==deck.i&&deck.go(n)} aria-current={n===deck.i} className={`flex w-full min-w-0 gap-3 sm:gap-5 border-b border-paper/15 py-3 text-left font-serif text-lg sm:text-xl hover:text-rose ${n===deck.i?'italic text-paper':'text-mute'}`}>
      <span className="w-5 shrink-0 font-sans text-xs leading-7">{String(n+1).padStart(2,'0')}</span><span className="min-w-0">{s.title}</span></button></li>)}</ol>;
}
function Music({list}){
  const deck=useDeck(list), s=deck.item;
  return <section id="music" className="relative overflow-hidden bg-[#f1e7e2] px-5 py-16 sm:px-6 sm:py-24">
    <Fade k={deck.i} className="absolute inset-0"><Art src={s.art} alt="" className="h-full w-full scale-110 blur-2xl opacity-20"/></Fade>
    <div className="absolute inset-0 bg-[#f7f2ed]/85"/>
    <div className="relative">
      <p className="mx-auto max-w-6xl text-xs uppercase tracking-[.28em] text-mute">A little soundtrack</p>
      <h2 className="mx-auto mt-3 max-w-6xl font-serif text-4xl leading-tight sm:text-5xl md:text-7xl">Songs on Repeat<span className="text-rose">.</span></h2>
      <div className="mx-auto mt-9 sm:mt-12 grid max-w-6xl min-w-0 items-center gap-8 sm:gap-10 md:grid-cols-2">
        <Fade k={deck.i} from={{scale:.96}}><Art src={s.art} alt={`${s.title} by ${s.artist}`} className="mx-auto aspect-square w-full max-w-md shadow-xl shadow-[#9b7d7b]/15"/></Fade>
        <div className="min-w-0">
          <Fade k={deck.i} from={{x:24}} className="min-h-36 sm:min-h-44">
            <p className="text-xs uppercase tracking-[.22em] text-mute">Now in the collection</p>
            <h3 className="mt-3 break-words font-serif text-4xl italic leading-[1.05] sm:text-5xl">{s.title}</h3>
            <p className="mt-3 text-base sm:text-lg">{s.artist}</p>
            {s.album&&<p className="text-sm text-mute">{s.album}</p>}
          </Fade>
          <Player item={s} onPrev={deck.prev} onNext={deck.next}/>
        </div>
      </div>
      <Index list={list} deck={deck}/>
    </div>
  </section>;
}
function Films({list}){
  const deck=useDeck(list,'ost'), s=deck.item;
  return <section id="stories" className="relative overflow-hidden bg-[#e9dcd8] px-5 py-16 sm:px-6 sm:py-24">
    <Fade k={deck.i} from={{scale:1.08}} className="absolute inset-0"><Art src={s.art} alt="" className="h-full w-full opacity-[.12] blur-[2px]"/></Fade>
    <div className="absolute inset-0 bg-gradient-to-b from-[#eee3df]/90 via-[#eee3df]/95 to-[#e9dcd8]/95"/>
    <div className="relative">
      <p className="mx-auto max-w-6xl text-xs uppercase tracking-[.28em] text-mute">Films, series & little worlds</p>
      <h2 className="mx-auto mt-3 max-w-6xl text-left font-serif text-4xl italic leading-tight sm:text-5xl md:text-7xl">Stories I Enjoyed<span className="text-rose">.</span></h2>
      <div className="mx-auto mt-9 sm:mt-12 grid max-w-6xl min-w-0 gap-8 sm:gap-10 md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 min-w-0 self-end md:order-1">
          <Fade k={deck.i} from={{x:-32}} className="min-h-0 sm:min-h-72">
            <p className="text-xs sm:text-sm text-mute">{s.type} · {s.year} · {s.genre}</p>
            <h3 className="mt-3 break-words max-w-2xl font-serif text-4xl leading-[1.02] sm:text-5xl md:text-6xl">{s.title}</h3>
            <p className="mt-5 max-w-lg text-sm leading-relaxed sm:text-base">{s.text}</p>
          </Fade>
          <div className="mt-7 flex gap-8 border-t border-paper/20 pt-3 text-xs uppercase tracking-[.16em] text-mute">
            <button onClick={deck.prev} className="min-h-11 hover:text-paper">← Previous</button><button onClick={deck.next} className="min-h-11 hover:text-paper">Next →</button>
          </div>
        </div>
        <Fade k={deck.i} from={{x:40}} className="order-1 md:order-2"><Art src={s.art} alt={`${s.title} poster`} className="mx-auto aspect-[2/3] w-52 shadow-xl shadow-[#8e7476]/15 sm:w-64 md:w-full"/></Fade>
      </div>
      <Index list={list} deck={deck}/>
    </div>
  </section>;
}
export default function Archive({music,films}){
  const [presenting,setPresenting]=useState(false);
  const close=useCallback(()=>setPresenting(false),[]);
  const present=()=>{document.documentElement.requestFullscreen?.().catch(()=>{});setPresenting(true)};
  return <MotionConfig reducedMotion="user"><AudioProvider>
    {presenting&&<Present music={music} films={films} onClose={close}/>}
    <div inert={presenting}>
    <nav className="sticky top-0 z-40 flex flex-wrap justify-center gap-x-5 gap-y-2 border-b border-paper/10 bg-[#f7f2ed]/95 px-3 py-3 text-[10px] uppercase tracking-[.13em] text-mute backdrop-blur sm:gap-x-12 sm:py-4 sm:text-xs sm:tracking-wider">
      {[['Home','home'],['Music','music'],['Movies & Series','stories'],['About','about']].map(([l,h])=><a key={h} href={`#${h}`} className="py-1 hover:text-paper">{l}</a>)}
      <button onClick={present} className="py-1 uppercase tracking-[inherit] text-paper underline decoration-rose underline-offset-4 hover:text-mute">Present</button>
    </nav>
    <main>
      <header id="home" className="relative mx-auto flex min-h-[82svh] sm:min-h-[90svh] max-w-6xl flex-col justify-center overflow-hidden px-5 sm:px-6 py-20">
        <div aria-hidden className="absolute -right-44 top-1/2 h-[24rem] w-[24rem] -translate-y-1/2 rounded-full opacity-30 sm:-right-40 sm:h-[34rem] sm:w-[34rem]" style={{background:'repeating-radial-gradient(circle,#c9a9ad 0 1px,transparent 1px 14px)'}}/>
        <motion.div className="relative min-w-0" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:1}}>
          <p className="text-xs tracking-[.35em] text-mute sm:text-sm">A PERSONAL COLLECTION · 2026</p>
          <h1 className="mt-5 max-w-4xl font-serif text-[clamp(3.25rem,12vw,6rem)] leading-[.94] sm:text-8xl md:text-9xl">A Little Archive of <em className="text-[#b58e98]">Things I Love</em></h1>
          <p className="mt-7 max-w-md text-sm leading-relaxed text-mute sm:mt-8 sm:text-base">A collection of songs, stories, and little worlds that stayed with me.</p>
          <a href="#music" className="mt-9 inline-block border-b border-rose pb-2 text-xs uppercase tracking-[.22em] hover:text-mute sm:mt-10">Explore My Archive ↗</a>
        </motion.div>
      </header>
      <Music list={music}/>
      <Films list={films}/>
      <footer id="about" className="mx-auto max-w-3xl px-5 py-20 sm:px-6 sm:py-32">
        <p className="font-serif text-3xl italic leading-snug sm:text-4xl">Not everything needs a reason to be loved. Sometimes a song, a story, or a fictional world just stays with you.</p>
        <p className="mt-8 text-sm text-mute sm:mt-10">That’s pretty much it. Thanks for taking a look.</p>
        <p className="mt-14 text-xs text-mute sm:mt-16">Music previews and covers: Apple Music. Posters: IMDb and AniList.</p>
      </footer>
    </main>
    </div>
  </AudioProvider></MotionConfig>;
}
