import {view} from 'cc';
/** Exact logical board viewport for the UI and real native input ownership. */
export function managedBoardViewport(){
 const f=typeof window!=='undefined'?{width:window.innerWidth,height:window.innerHeight}:view.getFrameSize();
 return {width:Math.max(240,f.width),height:Math.max(320,f.height)};
}
