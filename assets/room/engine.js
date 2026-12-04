import {drawFashion} from '../avatar/fashion.js?v=1';
import {registerWalkSheet} from './walk-registration.js';
import {GAME_SIZE,roomFrame,decorationBounds} from './framing.js?v=room-size-10';
import {drawRoom,drawWardrobe,drawDecoration} from './art.js?v=room-size-10';
import {tintArtwork} from '../avatar/artwork.js?v=room-colors-1';
import {createWalkingAvatar} from './avatar.js?v=bob-1';
import {AvatarAnimation} from './animation.js?v=3';
import {furniture,toWorld,toPercent,move,safeSpawn} from './geometry.js?v=room-size-10';

export function mountRoom(host,options) {
 return new Promise((resolve,reject)=>{
  let game,ready=false;
  // Render at double resolution while retaining the existing world coordinates.
  const renderScale=2;
  const cleanup=[];
  const timer=setTimeout(()=>{if(!ready){game?.destroy(true);reject(new Error('Room renderer timed out'));}},10000);
  const on=(el,type,fn,opts)=>{el.addEventListener(type,fn,opts);cleanup.push(()=>el.removeEventListener(type,fn,opts));};
  class Room extends Phaser.Scene {
   preload(){this.load.image('preview-walker','assets/avatar/art/walk-sheet.png');this.load.image('bob-walker','assets/avatar/art/walk-bob-open.png');this.load.image('bob-blink','assets/avatar/art/walk-bob-blink.png');this.load.image('bob-hair-mask','assets/avatar/art/walk-bob-hair-mask.png');this.load.image('preview-blink','assets/avatar/art/walk-blink.png');this.load.image('walk-hair-reference','assets/avatar/art/walk-hair-mask.png');for(const kind of ['bob','long'])for(const feature of ['skin-mask','skin-mask-blink','eye-mask'])this.load.image(kind+'-'+feature,'assets/avatar/art/walk-'+kind+'-'+feature+'.png');}
   constructor(){super('GlitchNetRoom');this.held=new Set();this.target=null;this.mode='walk';this.selected=null;this.lastSaved='';}
   create(){
    try {
     drawRoom(this);
     drawWardrobe(this);
     const illustratedWalker=false;
     if(illustratedWalker){
      const bob=options.state.avatar?.hairStyle===6;
      const original=this.textures.get(bob?'bob-walker':'preview-walker').getSourceImage(),mask=bob?this.textures.get('bob-hair-mask').getSourceImage():(this.textures.exists('walk-hair-reference')?this.textures.get('walk-hair-reference').getSourceImage():null);
      if(bob)mask.dedicatedHairMask=true;
      const kind=bob?'bob':'long',eyes=this.textures.get(kind+'-eye-mask').getSourceImage();
      const open=tintArtwork(original,options.state.avatar,'room',mask,original,{skin:this.textures.get(kind+'-skin-mask').getSourceImage(),eyes});
      let closed=tintArtwork(this.textures.get(bob?'bob-blink':'preview-blink').getSourceImage(),options.state.avatar,'room',mask,original,{skin:this.textures.get(kind+'-skin-mask-blink').getSourceImage(),eyes});
      if(bob){
       // Keep the exact open pose and replace only the eye area for a stable blink.
       const composite=document.createElement('canvas');composite.width=600;composite.height=656;const c=composite.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(open,0,0);
       for(const row of [0,1,3])for(let col=0;col<4;col++)c.drawImage(closed,col*150+60,row*164+39,65,23,col*150+60,row*164+39,65,23);
       closed=composite;
      }
      // Preserve the source proportions and retain detail at room scale.
      // A compact 2D atlas avoids exceeding common texture size limits.
      const frameW=75,frameH=82,tex=this.textures.createCanvas('walker',frameW*24,frameH*4),ctx=tex.context,rows=[0,1,3,2];ctx.imageSmoothingEnabled=false;
      const openOffsets=registerWalkSheet(open),closedOffsets=registerWalkSheet(closed);
      for(let d=0;d<4;d++)for(let f=0;f<24;f++){
       const idle=f<4||f>=20,col=idle?0:Math.floor(((f-4)%8)/2),blink=(f>=2&&f<4)||f>=22,breath=idle&&(f%2===1),i=d*24+f,source=blink?closed:open,offset=breath?2:0;
       const row=rows[d],x=f*frameW,y=d*frameH,shift=Math.round((blink?closedOffsets:openOffsets)[row][col]*frameW/150);
       ctx.save();ctx.beginPath();ctx.rect(x,y,frameW,frameH);ctx.clip();
       ctx.drawImage(source,col*150,row*164,150,164,x+shift,y+offset,frameW,frameH-offset);
       if(bob){
        // A single registered head per direction keeps the bob fixed during gait and breathing.
        const headHeight=35,headShift=Math.round((blink?closedOffsets:openOffsets)[row][0]*frameW/150);
        ctx.clearRect(x,y,frameW,headHeight);
        ctx.drawImage(source,0,row*164,150,70,x+headShift,y,frameW,headHeight);
       }
       ctx.restore();tex.add(i,0,x,y,frameW,frameH);
      }tex.refresh();
     }else {
      const frameW=48,frameH=80,tex=this.textures.createCanvas('walker',frameW*24,frameH*4),ctx=tex.context;
      const canvas=document.createElement('canvas');canvas.width=240;canvas.height=400;const c=canvas.getContext('2d');
      ['down','left','right','up'].forEach((direction,d)=>{for(let f=0;f<24;f++){const i=d*24+f;drawFashion(c,options.state.avatar,{direction,blink:(f>=2&&f<4)||f>=22,step:f>=4&&f<20?Math.sin((f-4)*Math.PI/4)*2:0});ctx.drawImage(canvas,f*frameW,d*frameH,frameW,frameH);tex.add(i,0,f*frameW,d*frameH,frameW,frameH);}});tex.refresh();
     }
     this.shadow=this.add.ellipse(0,0,18,5,0x9f85aa,.23).setDepth(5);
     this.player=this.add.sprite(0,0,'walker',0).setOrigin(.5,1).setDepth(10);
     this.player.setDisplaySize(25.2,42);
     this.animation=new AvatarAnimation();this.decor=new Map();this.sync(options.state.positions,options.state.room.owned);
     for(const f of furniture)this.add.zone(f.x+f.w/2,f.y+f.h/2,f.w,f.h).setInteractive({useHandCursor:true}).on('pointerdown',pointer=>{
      if(this.mode==='decorate')return;
      pointer.event.stopPropagation();this.target=null;options.action(f.id);this.furnitureClick=true;
     });
     this.input.on('pointerdown',pointer=>{
      this.game.canvas.focus({preventScroll:true});
      // Phaser's gameobject event runs before the scene pointer event.
      if(this.furnitureClick){this.furnitureClick=false;return;}
      // Camera framing enlarges the entire room; convert screen clicks back to saved world space.
      const p=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
      if(this.mode==='decorate'){
       if(this.selected)options.place(this.selected,toPercent(p,true));else options.status('Select an owned decoration below, then click the room to place it.');
      } else this.target=safeSpawn(p);
     });
     const canvas=this.game.canvas;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Your GlitchNet pixel room. Focus to move with WASD or arrow keys. Press E near furniture.');
     const recognized=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyE']);
     on(canvas,'keydown',e=>{if(!recognized.has(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(e.code==='KeyE'){if(!e.repeat)this.interact();return;}this.target=null;this.held.add(e.code);});
     on(canvas,'keyup',e=>{if(recognized.has(e.code)){e.preventDefault();this.held.delete(e.code);}});
     on(canvas,'blur',()=>this.stop());on(window,'blur',()=>this.stop());
     on(document,'visibilitychange',()=>{if(document.hidden)this.stop();});
     on(window,'pagehide',()=>this.savePosition());
     this.game.events.on('destroy',()=>{this.stop();cleanup.splice(0).forEach(fn=>fn());clearTimeout(timer);});
     ready=true;clearTimeout(timer);
     resolve({refreshBounds:()=>this.scale.refresh(),sync:(p,owned)=>this.sync(p,owned),mode:(mode,id)=>{this.mode=mode;this.selected=id;this.stop();},step:(dx,dy)=>{this.target=null;const before={x:this.player.x,y:this.player.y};this.moveBy(dx,dy);const pose=this.animation.update(this.player.x-before.x,this.player.y-before.y,50);this.player.setFrame(pose.frame);this.savePosition();},hold:(code,down)=>{this.target=null;if(down)this.held.add(code);else{this.held.delete(code);this.savePosition();}},pause:()=>this.stop(),destroy:()=>game.destroy(true)});
    }catch(error){clearTimeout(timer);game?.destroy(true);reject(error);}
   }
   sync(positions,owned){
    const p=safeSpawn(toWorld(positions.avatar));this.player.setPosition(p.x,p.y);this.target=null;
    for(const object of this.decor.values())object.destroy();this.decor.clear();
    for(const id of owned){
     const p=toWorld(positions.decor[id],true),g=drawDecoration(this,id).setPosition(p.x,p.y).setDepth(id==='rug'?2:6);
     g.setInteractive(new Phaser.Geom.Rectangle(id==='rug'?-29:-11,id==='rug'?-9:-38,id==='rug'?58:22,id==='rug'?18:38),Phaser.Geom.Rectangle.Contains).on('pointerdown',()=>{
      if(this.mode==='decorate'){this.furnitureClick=true;options.select(id);}
     });this.decor.set(id,g);
    }
    const view=roomFrame([...this.decor].map(([id,object])=>decorationBounds(id,object)));
    this.cameras.main.setZoom(view.zoom*renderScale).centerOn(view.left+view.width/2,view.top+view.height/2);
    host.dataset.viewLeft=String(view.left);host.dataset.viewTop=String(view.top);
    host.dataset.viewWidth=String(view.width);host.dataset.viewHeight=String(view.height);
    this.lastSaved=JSON.stringify(toPercent(this.player));this.refreshDOM();
   }
   moveBy(dx,dy){const p=move({x:this.player.x,y:this.player.y},dx,dy);this.player.setPosition(p.x,p.y);this.refreshDOM();}
   refreshDOM(){
    this.shadow.setPosition(this.player.x,this.player.y-1);
    host.dataset.avatarX=this.player.x.toFixed(2);host.dataset.avatarY=this.player.y.toFixed(2);
    host.dataset.owned=[...this.decor.keys()].join(',');
   }
   savePosition(){if(!this.player)return;const p=toPercent(this.player);const key=JSON.stringify(p);if(key!==this.lastSaved){this.lastSaved=key;options.position(p);}}
   stop(){this.held.clear();this.target=null;this.savePosition();}
   nearest(){return furniture.map(f=>({f,d:Phaser.Math.Distance.Between(this.player.x,this.player.y,f.approach?.x??f.x+f.w/2,f.approach?.y??f.y+f.h)})).filter(item=>!item.f.interactionRadius||item.d<=item.f.interactionRadius).sort((a,b)=>a.d-b.d)[0];}
   interact(){const near=this.nearest();if(near.d<55)options.action(near.f.id);else options.status('Walk closer to furniture, or use the buttons below the room.');}
   update(time,delta){
    if(!ready||host.hidden||document.hidden)return;
    const held=this.held;let dx=Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'));
    let dy=Number(held.has('KeyS')||held.has('ArrowDown'))-Number(held.has('KeyW')||held.has('ArrowUp'));
    if(this.mode==='decorate'){dx=0;dy=0;}
    if(!dx&&!dy&&this.target){dx=this.target.x-this.player.x;dy=this.target.y-this.player.y;if(Math.hypot(dx,dy)<2){this.target=null;dx=dy=0;}}
    const length=Math.hypot(dx,dy),distance=Math.min(65*Math.min(delta,50)/1000,this.target?length:Infinity);
    const animationStart={x:this.player.x,y:this.player.y};
    if(length){const before={x:this.player.x,y:this.player.y};this.moveBy(dx/length*distance,dy/length*distance);if(this.target&&Math.hypot(this.player.x-before.x,this.player.y-before.y)<.01)this.target=null;this.moving=true;}
    else if(this.moving){this.savePosition();this.moving=false;}
    const pose=this.animation.update(this.player.x-animationStart.x,this.player.y-animationStart.y,delta,matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.player.setFrame(pose.frame);host.dataset.avatarDirection=pose.direction;host.dataset.avatarFrame=String(pose.frame);host.dataset.avatarWalking=String(pose.walking);
    if(this.mode==='walk'){const near=this.nearest();options.hint(near.d<55?'E · '+near.f.label:'WASD / arrows to walk · E to interact · click the floor to walk');}
   }
  }
  try{
   game=new Phaser.Game({type:Phaser.CANVAS,parent:host,width:GAME_SIZE.width*renderScale,height:GAME_SIZE.height*renderScale,backgroundColor:'#343348',pixelArt:true,roundPixels:true,input:{keyboard:false},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Room});
  }catch(error){clearTimeout(timer);game?.destroy(true);reject(error);}
 });
}
