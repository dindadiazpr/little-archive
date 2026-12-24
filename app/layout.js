import './globals.css';
import {Cormorant_Garamond,Manrope} from 'next/font/google';
const serif=Cormorant_Garamond({subsets:['latin'],weight:['400','500'],style:['normal','italic'],variable:'--serif'});
const sans=Manrope({subsets:['latin'],variable:'--sans'});
export const viewport={width:'device-width',initialScale:1};
export const metadata={title:'A Little Archive of Things I Love',description:'A collection of songs, stories, and worlds that stayed with me.',icons:{icon:'/little-archive/icon.svg'}};
export default function Layout({children}){return <html lang="en" className={`${serif.variable} ${sans.variable}`}><body>{children}</body></html>}
