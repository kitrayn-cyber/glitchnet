// Limited illustrated look. Never coerce a saved appearance into this subset.
const src=['hair-back','body','outfit','boots','hair-front'].map(name=>new URL('./layers/'+name+'.png?v=hair-fit-2',import.meta.url).href);
const images=await Promise.all(src.map(url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Illustrated wardrobe asset unavailable'));img.src=url;})));
const cache=new Map();
export function supportsIllustrated(s){return s.hairStyle===0&&s.outfit===0&&s.accessory===0&&s.eyes===0&&s.shirt===2&&[0,1].includes(s.skin)&&[3,5].includes(s.hairColor)}
function recolor(image,kind,index){
 const key=image.src+'|'+kind+index;if(cache.has(key))return cache.get(key);
 const c=document.createElement('canvas');c.width=1024;c.height=1536;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0);const data=x.getImageData(0,0,c.width,c.height),p=data.data;
 if((kind==='skin'&&index===1)||(kind==='hair'&&index===3))for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const [r,g,b]=[p[i],p[i+1],p[i+2]];
  const match=kind==='skin'?r>95&&r>g*1.08&&g>b*1.01&&r>b*1.12:r>70&&r>g*1.2&&b>g*1.08;
  if(match){const factors=kind==='skin'?[.91,.80,.73]:[1,1.36,.60];for(let k=0;k<3;k++)p[i+k]=Math.min(255,Math.round(p[i+k]*factors[k]));}
 }
 x.putImageData(data,0,0);cache.set(key,c);return c;
}
export function drawIllustrated(ctx,s){
 const c=ctx.canvas;ctx.clearRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=true;
 for(let i=0;i<images.length;i++){let layer=images[i];if(i===0||i===4)layer=recolor(layer,'hair',s.hairColor);if(i===1)layer=recolor(layer,'skin',s.skin);ctx.drawImage(layer,0,0,c.width,c.height)}
}
