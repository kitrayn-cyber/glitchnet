// Register each illustrated frame to its upper-body silhouette rather than
// the nominal tile center. The source sheet's characters drift horizontally.
export function upperBodyCenter(data,width,height,x,y,w,h){
 let left=w,right=-1;
 const start=Math.floor(h*.06),end=Math.ceil(h*.44);
 for(let iy=start;iy<end;iy++)for(let ix=0;ix<w;ix++){
  const px=x+ix,py=y+iy;
  if(px<0||py<0||px>=width||py>=height)continue;
  if(data[(py*width+px)*4+3]>=128){left=Math.min(left,ix);right=Math.max(right,ix);}
 }
 return right<left?w/2:(left+right+1)/2;
}
export function registerWalkSheet(canvas){
 const {width,height}=canvas,pixels=canvas.getContext('2d').getImageData(0,0,width,height).data;
 return Array.from({length:4},(_,row)=>Array.from({length:4},(_,col)=>
  75-upperBodyCenter(pixels,width,height,col*150,row*164,150,164)));
}
