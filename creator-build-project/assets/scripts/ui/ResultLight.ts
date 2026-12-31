import {Color,isValid,Node,Sprite,SpriteFrame,Texture2D,UITransform} from 'cc';

/** A lighting wash for transparent reward controls. Only the transmittance
 * is stored. The scenery beneath it is still rendered by its own camera. */
export function resultLight(parent:Node,pause=false){
 const root=new Node('EveningLight'),texture=new Texture2D(),frame=new SpriteFrame();
 const release=()=>{frame.destroy();texture.destroy();};
 try{
  parent.addChild(root);root.layer=parent.layer;
  const width=96,height=256,rgba=new Uint8Array(width*height*4);
  const step=(u:number)=>{const v=Math.min(1,Math.max(0,u));return v*v*(3-2*v);};
  let seed=571;
  for(let j=0;j<height;j++){
   const t=j/(height-1),fall=step((t-.082)/.347),ebb=step((t-.662)/.349);
   for(let i=0;i<width;i++){
    const x=2*i/(width-1)-1;
    const o=4*(i+j*width);
    // Keep the horizon clear and let daylight return through the sides.
    const depth=fall*(1-.65*ebb),side=x*x;
    const glaze=step((t-.115)/.187)*(1-step((t-.711)/.192));
    const shade=pause?.146+glaze*(.798-.157*side):.037+depth*(.612-.147*side);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    rgba[o]=Math.round(7+19*(1-depth)+8*side);
    rgba[o+1]=Math.round((pause?55:39)+11*(1-depth)+9*side);
    rgba[o+2]=Math.round((pause?61:54)+17*(1-depth)+5*side);
    rgba[o+3]=Math.floor(255*shade+seed/4294967296);
   }
  }
  texture.reset({width,height,format:Texture2D.PixelFormat.RGBA8888,mipmapLevel:1});
  texture.setFilters(Texture2D.Filter.LINEAR,Texture2D.Filter.LINEAR);
  texture.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
  texture.uploadData(rgba);frame.texture=texture;frame.packable=false;
  const ui=root.addComponent(UITransform),sprite=root.addComponent(Sprite);
  sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=frame;
  root.once(Node.EventType.NODE_DESTROYED,release);
  return (w:number,h:number,alpha:number)=>{
    if(!isValid(root,true))return;
    if(ui.width!==w||ui.height!==h)ui.setContentSize(w,h);
    sprite.color=new Color(255,255,255,alpha);
  };
 }catch(e){root.destroy();release();throw e;}
}
