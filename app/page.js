import Archive from '../components/Archive';
import {songs,stories} from '../lib/data';
import {track,poster} from '../lib/media';
export const revalidate=3600;
export default async function Page(){
  const music=[]; for (const s of songs) music.push({...s,...await track(s)});
  const films=[]; for (const s of stories) films.push({...s,art:await poster(s),ost:s.ost?{...s.ost,...await track(s.ost)}:null});
  return <Archive music={music} films={films}/>;
}
