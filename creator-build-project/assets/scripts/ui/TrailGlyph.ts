import { Node, Graphics, Color, UITransform } from 'cc';
/** Ink in the host's local coordinates, never an independent hit target. */
export function trailGlyph(parent: Node, id: string) {
  const n=new Node('Trail-'+id);n.layer=parent.layer;parent.addChild(n);
  n.addComponent(UITransform).setContentSize(44,44);
  const g=n.addComponent(Graphics), paper='#fff5cf',shadow='#713e29',blue='#1c635e';
  function face(c:string,xy:number[],stroke=shadow,w=1.6) {
    g.moveTo(xy[0],xy[1]);
    for(let j=2;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
    g.close();g.lineWidth=w;g.strokeColor=new Color(stroke);g.fillColor=new Color(c);g.fill();g.stroke();
  }
  function disc(x:number,y:number,r:number,c:string) {
    g.fillColor=new Color(c);g.circle(x,y,r);g.fill();
  }
  function play(x:number,y:number,k:number) {
    face(paper,[x-7*k,y+10*k,x+10*k,y,x-7*k,y-10*k],blue,1.5*k)
  }
  if(id==='home'||id==='returnIsland') {
    face(paper,[-13,0,0,12,13,0,10,0,10,-10,3,-10,3,-3,-3,-3,-3,-10,-10,-10,-10,0],blue)
  } else if(id==='swipe'||id==='touch'){
    if(id==='swipe')face(paper,[-69,3,-57,13,-57,7,-16,7,-16,-1,-57,-1,-57,-7]);
    else {disc(0,9,12,shadow);disc(0,9,10,'#ffb23b');disc(0,9,6,paper)}
    face(paper,[-6,-5,-6,10,-4,13,-1,13,1,10,1,3,5,4,7,2,10,2,11,0,14,0,16,-3,15,-12,11,-17,-4,-17,-15,-6,-14,-3,-11,-2]);
    face('#f5aa33',[-5,-17,12,-17,12,-22,-5,-22]);
  } else {play(1,0,1.16)}
  return n;
}

