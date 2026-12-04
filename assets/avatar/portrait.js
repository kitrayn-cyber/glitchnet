import {tintArtwork,createHairMask} from './artwork.js?v=portrait-colors-3';
import {drawFashion} from './fashion.js?v=1';
import {composeBlink} from './blink.js?v=4';
const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Avatar artwork did not load'));image.src=new URL(src,import.meta.url).href;});
const [open,closed,hair]=await Promise.all([load('./art/portrait-open.png'),load('./art/portrait-blink.png'),load('./art/portrait-hair-mask.png')]);
const [longSkin,longSkinBlink,longEyes]=await Promise.all([load('./art/portrait-long-skin-mask.png'),load('./art/portrait-long-skin-mask-blink.png'),load('./art/portrait-long-eye-mask.png')]);
const [bobOpen,bobClosed,bobHair,bobSkin,bobSkinBlink,bobEyes]=await Promise.all([load('./art/portrait-bob-open.png'),load('./art/portrait-bob-blink.png'),load('./art/portrait-bob-hair-mask-v2.png'),load('./art/portrait-bob-skin-mask.png'),load('./art/portrait-bob-skin-mask-blink.png'),load('./art/portrait-bob-eye-mask.png')]);
bobHair.dedicatedHairMask=true;
const original=document.createElement('canvas');original.width=original.height=320;
const originalCtx=original.getContext('2d',{willReadFrequently:true});originalCtx.imageSmoothingEnabled=false;originalCtx.drawImage(open,0,0,320,320);
const originalPixels=originalCtx.getImageData(0,0,320,320).data;originalCtx.clearRect(0,0,320,320);originalCtx.drawImage(hair,0,0,320,320);const hairPixels=originalCtx.getImageData(0,0,320,320).data;
const tintMask=createHairMask(open,hair,320,320);
function readPixels(image){const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(image,0,0,320,320);return x.getImageData(0,0,320,320).data;}
const blinkCache=new Map();
function blinkFrame(saved){
 const key=[saved?.hairStyle,saved?.hairColor,saved?.skin,saved?.eyes].join('|');if(blinkCache.has(key))return blinkCache.get(key);
 const bob=saved?.hairStyle===6,source=bob?bobOpen:open,guide=bob?bobHair:hair;
 const base=tintArtwork(source,saved,'portrait',guide,source,bob?{skin:bobSkin,eyes:bobEyes}:{skin:longSkin,eyes:longEyes,skinFirst:true}),eyes=tintArtwork(bob?bobClosed:closed,saved,'portrait',guide,source,bob?{skin:bobSkinBlink,eyes:bobEyes}:{skin:longSkinBlink,eyes:longEyes,skinFirst:true});
 const sourcePixels=bob?readPixels(bobOpen):originalPixels,guidePixels=bob?readPixels(bobHair):hairPixels,mask=bob?createHairMask(bobOpen,bobHair,320,320):tintMask;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=320;const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const data=ctx.createImageData(320,320),baseData=base.getContext('2d').getImageData(0,0,320,320).data,eyesData=eyes.getContext('2d').getImageData(0,0,320,320).data;
 data.data.set(composeBlink(baseData,eyesData,sourcePixels,guidePixels,320,320,mask));ctx.putImageData(data,0,0);
 if(blinkCache.size>20)blinkCache.clear();blinkCache.set(key,canvas);return canvas;
}
export function drawPortrait(ctx,saved,pose={}){
 drawFashion(ctx,saved,{view:'portrait',blink:!!pose.blink});return;
 const bob=saved?.hairStyle===6,art=bob?bobOpen:open,guide=bob?bobHair:hair;
 const canvas=ctx.canvas,source=pose.blink?blinkFrame(saved):tintArtwork(art,saved,'portrait',guide,art,bob?{skin:bobSkin,eyes:bobEyes}:{skin:longSkin,eyes:longEyes,skinFirst:true});ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
 // One-pixel breathing displacement keeps the head anchored and the movement understated.
 const breath=pose.breath?Math.max(1,Math.round(canvas.height/320)):0;ctx.drawImage(source,0,breath,canvas.width,canvas.height-breath);
}
export function createPortraitAnimator(canvases,getState){
 const media=matchMedia('(prefers-reduced-motion: reduce)');let id=0,last=0,next=0,until=0,running=false;
 function paint(pose={}){for(const canvas of canvases)drawPortrait(canvas.getContext('2d'),getState(),pose)}
 function tick(t){if(!running)return;if(!media.matches&&!document.hidden&&t-last>=100){last=t;if(!next)next=t+2600+Math.random()*4700;if(t>=next){until=t+160;next=t+2800+Math.random()*4500}paint({blink:t<until,breath:t%3600>2300})}id=requestAnimationFrame(tick)}
 function reset(){next=until=0;paint()};const change=()=>reset();media.addEventListener?.('change',change);document.addEventListener('visibilitychange',change);
 return {start(){if(running)return;running=true;reset();id=requestAnimationFrame(tick)},stop(){running=false;cancelAnimationFrame(id);media.removeEventListener?.('change',change);document.removeEventListener('visibilitychange',change)},render:reset};
}
