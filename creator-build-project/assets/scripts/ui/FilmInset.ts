/** Hidden sky and near foreground in the standalone Web portrait player.
 * Engine viewports and the mini-game use their original device insets. */
export function filmInset(){
 try{
  const n=Number((globalThis as any).parent?.__windViewport?.lip);
  return Number.isFinite(n)?Math.min(76,Math.max(0,n)):0;
 }catch{return 0}
}
