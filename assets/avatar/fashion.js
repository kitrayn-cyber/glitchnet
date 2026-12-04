// Shared illustrated character. Coordinates are in a 240 × 400 design space.
import {normalizeAvatar, palettes} from '../room/avatar.js?v=fashion-1';
const shade=(hex,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
export function drawFashion(ctx,saved,{view='full',direction='down',blink=false,step=0}={}){
 const s=normalizeAvatar(saved), skin=palettes.skin[s.skin], hair=palettes.hairColor[s.hairColor], cloth=palettes.shirt[s.shirt], eye=palettes.eyes[s.eyes];
 const w=ctx.canvas.width,h=ctx.canvas.height;ctx.save();ctx.clearRect(0,0,w,h);ctx.scale(w/(view==='portrait'?160:240),h/(view==='portrait'?160:400));if(view==='portrait')ctx.translate(-40,-20);
 const path=(d,fill,stroke='#49364e',line=3)=>{ctx.beginPath();ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.lineJoin='round';ctx.lineCap='round';if(fill!=='none')ctx.fill(new Path2D(d));if(stroke)ctx.stroke(new Path2D(d));};
 const ellipse=(x,y,rx,ry,fill)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()};
 if(direction==='left'){ctx.translate(240,0);ctx.scale(-1,1)}
 // Hair behind the face, with individual silhouettes.
 if(s.hairStyle!==5){
  if([0,4,7,8].includes(s.hairStyle))path('M67 83 Q50 104 57 179 Q62 201 48 219 Q79 226 103 203 L145 203 Q169 226 192 214 Q174 191 183 142 Q190 92 165 75 Z',shade(hair,.72));
  if(s.hairStyle===7)path('M163 82 Q200 72 200 112 Q198 145 213 161 Q190 161 180 143 Q171 125 166 113 Z',hair);
  if(s.hairStyle===4){path('M69 90 Q38 88 44 132 L37 176 Q51 190 68 175 L79 109 Z',hair);path('M171 90 Q202 88 196 132 L203 176 Q189 190 172 175 L161 109 Z',hair)}
  path('M66 93 Q58 36 120 30 Q182 32 176 95 L168 128 L72 128 Z',hair);
 }
 // Legs, shoes, and arms remain separate layers.
 const shift=Math.max(-4,Math.min(4,step))*2;
 path(`M91 246 L117 247 L${112+shift} 355 L${88+shift} 355 Z`,shade(skin,.88));path(`M123 247 L149 246 L${152-shift} 355 L${128-shift} 355 Z`,skin);
 path(`M${88+shift} 345 L${112+shift} 345 L${114+shift} 369 Q${108+shift} 378 ${78+shift} 375 Q${73+shift} 370 ${80+shift} 361 Z`,'#66557b');path(`M${128-shift} 345 L${152-shift} 345 L${160-shift} 361 Q${167-shift} 370 ${162-shift} 375 L${130-shift} 375 Q${125-shift} 372 ${128-shift} 345 Z`,'#66557b');
 path('M83 162 Q65 161 60 180 L49 231 Q47 243 55 246 Q64 248 68 237 L83 204 Z',skin);path('M157 162 Q175 161 180 180 L191 231 Q193 243 185 246 Q176 248 172 237 L157 204 Z',skin);
 // Five silhouettes share the chosen fabric color.
 const outfits=[
  'M83 160 Q95 155 104 153 L136 153 Q145 155 157 160 L167 195 L156 201 L151 255 Q120 268 89 255 L84 201 L73 195 Z',
  'M83 160 Q95 155 104 153 L136 153 Q145 155 157 160 L166 183 L153 190 L151 244 L89 244 L87 190 L74 183 Z',
  'M83 160 Q95 155 104 153 L136 153 Q145 155 157 160 L167 195 L155 201 L153 254 L87 254 L85 201 L73 195 Z',
  'M83 160 Q95 155 104 153 L136 153 Q145 155 157 160 L164 191 L154 196 L150 225 Q163 246 171 277 Q121 295 69 277 Q77 246 90 225 L86 196 L76 191 Z',
  'M84 160 Q98 154 105 153 L135 153 Q145 154 156 160 L164 193 L153 199 L150 227 Q158 247 166 266 L74 266 Q82 246 90 227 L87 199 L76 193 Z'];
 path(outfits[s.outfit],cloth);path('M105 152 Q120 167 135 152 L135 142 L105 142 Z',skin);
 if(s.outfit===2){path('M102 157 L120 180 L107 246 L89 250 L86 164 Z',shade(cloth,.72));path('M138 157 L120 180 L133 246 L151 250 L154 164 Z',shade(cloth,.72));path('M120 181 L120 248','none','#fff3f3',2)}
 if(s.outfit===4){path('M90 223 Q120 232 150 223 L153 235 Q120 245 87 235 Z',shade(cloth,.72));for(const x of [102,120,138])ellipse(x,255,2,2,'#fff4c1')}
 if(s.outfit===0)path('M91 244 Q120 252 149 244 L150 253 Q120 262 90 253 Z',shade(cloth,.8));
 // Face, ears and a small consistent light source.
 ellipse(72,103,9,13,skin);ellipse(168,103,9,13,skin);path('M72 78 Q73 44 120 43 Q167 44 168 78 L167 111 Q164 143 120 151 Q76 143 73 111 Z',skin);
 path('M79 119 Q90 137 110 141 Q87 137 79 119 Z',shade(skin,.9),null);ellipse(91,114,8,4,'#e99ba080');ellipse(149,114,8,4,'#e99ba080');
 if(direction!=='up'){
  for(const x of [99,141]){if(blink){path(`M${x-8} 100 Q${x} 106 ${x+8} 100`,'none','#49364e',3)}else{ellipse(x,100,9,11,'#fffaf9');ellipse(x,101,5,8,eye);ellipse(x+1,101,2.5,6,'#342c45');ellipse(x-1,97,2,2,'#fff')}}
  path('M112 124 Q120 130 128 124','none','#a45e70',2);
 }
 if(s.hairStyle!==5){
  const fringe=s.hairStyle===2||s.hairStyle===3?'M70 85 Q60 50 89 38 Q118 22 150 39 Q177 48 173 82 Q160 74 150 65 Q137 81 116 78 Q100 77 91 69 Q84 82 70 85 Z':s.hairStyle===6||s.hairStyle===1?'M68 84 Q63 38 120 31 Q177 38 172 84 Q159 78 155 67 Q144 78 130 77 L129 65 Q116 79 101 77 L101 65 Q86 82 68 84 Z':'M68 85 Q61 38 120 31 Q177 37 173 85 Q155 83 146 60 Q121 82 87 77 Q80 84 68 85 Z';path(fringe,hair);path('M84 57 Q96 42 112 40','none',shade(hair,1.35),3);
  if(s.hairStyle===8){path('M85 45 Q86 24 103 23 Q120 23 120 38 Q103 33 85 45 Z',shade(hair,.8));ellipse(120,38,5,5,'#f5c6e5')}
 }
 if(s.accessory===1){for(const x of [88,130])path(`M${x} 92 h22 v17 h-22 Z`,'#ffffff30','#66537a',2);path('M110 98 h20','none','#66537a',2)}
 if(s.accessory===2){path('M158 43 Q143 30 143 45 Q144 55 158 49 Q170 56 173 46 Q174 32 158 43 Z','#f8a9d5');ellipse(158,46,4,4,'#fff1b8')}
 if(s.accessory===3){path('M165 49 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z','#fff0a3')}
 if(s.accessory===4){path('M68 98 Q52 48 120 29 Q188 48 172 98','none','#7a71a8',7);ellipse(68,98,8,14,'#c3b7eb');ellipse(172,98,8,14,'#c3b7eb')}
 ctx.restore();
}
