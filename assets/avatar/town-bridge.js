// GlitchNet -> town appearance bridge. No identity, tokens, or other save fields are transferred.
// The destination must be configured by the private town integration, not this public module.
// Call townEntryUrl from a user-initiated link, then decodeAppearance(location.hash)
// in the town. Cache the validated appearance there and remove only the consumed fragment.
// This is a cosmetic input, never proof of player identity or authorization.
// An authentication redirect can lose the fragment; retry entry after sign-in.
// Atlas layout mirrors assets/room/engine.js's active drawFashion path.
// Supply drawFashion from assets/avatar/fashion.js and () => document.createElement('canvas').
const LIMITS={"skin":6,"hairColor":7,"shirt":7,"eyes":5,"hairStyle":9,"outfit":5,"accessory":5,"background":6};
const DEFAULTS={"skin":0,"hairColor":3,"shirt":0,"eyes":0,"hairStyle":0,"outfit":0,"accessory":0,"background":0};
const SAVE_KEY="glitchnet-avatar-v1", PREFIX="#gn-avatar-v1=";
export function selectAppearance(value,strict=false){
 if(!value||typeof value!=="object"||Array.isArray(value))return null;
 const result={};
 for(const [key,max] of Object.entries(LIMITS)){
  const v=value[key];
  if(Number.isInteger(v)&&v>=0&&v<max)result[key]=v;
  else if(strict)return null;
  else result[key]=DEFAULTS[key];
 }
 return result;
}

export function readSavedAppearance(storage){
 try {const raw=storage.getItem(SAVE_KEY);return raw===null?null:selectAppearance(JSON.parse(raw));}catch{return null;}
}

export function encodeAppearance(value){
 const appearance=selectAppearance(value,true);
 if(!appearance)throw new TypeError("Invalid avatar appearance");
 return PREFIX+encodeURIComponent(JSON.stringify(appearance));
}

export function decodeAppearance(hash){
 if(typeof hash!=="string"||!hash.startsWith(PREFIX)||hash.length>1024)return null;
 try{return selectAppearance(JSON.parse(decodeURIComponent(hash.slice(PREFIX.length))),true);}catch{return null;}
}

export function townEntryUrl(destination,storage){
 const url=new URL(destination);
 if(url.protocol!=="https:"&&!(url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname)))throw new TypeError("Town must use HTTPS or local development");
 if(url.username||url.password)throw new TypeError("Credentials in URL are not supported");
 const appearance=readSavedAppearance(storage);
 if(appearance)url.hash=encodeAppearance(appearance);
 return url.href;
}

export function createTownAtlas(appearance,drawFashion,makeCanvas){
 const state=selectAppearance(appearance,true);
 if(!state)throw new TypeError("Invalid avatar appearance");
 const frameWidth=48,frameHeight=80,framesPerDirection=24;
 const directions=["down","left","right","up"];
 const atlas=makeCanvas(),source=makeCanvas();
 atlas.width=frameWidth*framesPerDirection;atlas.height=frameHeight*directions.length;
 source.width=240;source.height=400;
 const ctx=atlas.getContext("2d"),draw=source.getContext("2d");
 if(!ctx||!draw)throw new Error("Canvas 2D unavailable");
 ctx.imageSmoothingEnabled=false;
 for(const [row,direction] of directions.entries()){
  for(let frame=0;frame<framesPerDirection;frame++){
   draw.clearRect(0,0,source.width,source.height);
   drawFashion(draw,state,{direction,blink:(frame>=2&&frame<4)||frame>=22,step:frame>=4&&frame<20?Math.sin((frame-4)*Math.PI/4)*2:0});
   ctx.drawImage(source,frame*frameWidth,row*frameHeight,frameWidth,frameHeight);
  }
 }
 return {canvas:atlas,frameWidth,frameHeight,framesPerDirection,directions,footAnchor:[0.5,1]};
}
