'use client';
import {useEffect,useRef,useState} from 'react';
export default function Art({src,alt,className=''}){
  const [state,set]=useState('loading'); const ref=useRef(null);
  useEffect(()=>{const i=ref.current; if(i?.complete) set(i.naturalWidth?'ok':'fail')},[]);
  if(!src||state==='fail') return <div role="img" aria-label={alt} className={`flex items-center justify-center bg-navy p-6 text-center font-serif text-2xl italic text-mute ${className}`}>{alt}</div>;
  return <img ref={ref} src={src} alt={alt} loading="lazy" onLoad={()=>set('ok')} onError={()=>set('fail')}
    className={`bg-navy object-cover transition-opacity duration-700 ${state==='ok'?'':'animate-pulse'} ${className}`}/>;
}
