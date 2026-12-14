import { pictures } from './illustrations';
export const cover=pictures[0];
const atlases=pictures.slice(1).map(url=>{
  const img=new Image();img.src=url;return img;
});
export function backdrop(ctx:CanvasRenderingContext2D,world:number,x:number,y:number,w:number,h:number){
  const i=world-1,img=atlases[i>>2];
  if(!img?.complete||!img.naturalWidth)return false;
  const a=img.naturalWidth/2,b=img.naturalHeight/2;
  ctx.drawImage(img,(i%2)*a+3,((i>>1)%2)*b+3,a-6,b-6,x,y,w,h);
  return true;
}
export function region(node:HTMLElement,world:number){
  const i=world-1;
  node.style.backgroundImage='url('+pictures[1+(i>>2)]+')';
  node.style.backgroundSize='202% 202%';
  node.style.backgroundPosition=(i%2?'99.5%':'0.5%')+' '+((i>>1)%2?'99.5%':'0.5%');
}