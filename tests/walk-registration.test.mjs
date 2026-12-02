import test from 'node:test';
import assert from 'node:assert/strict';
import {upperBodyCenter,registerWalkSheet} from '../assets/room/walk-registration.js';
test('upper body registers independently of leg positions and faint pixels',()=>{
 const w=150,h=164,pixels=new Uint8ClampedArray(w*h*4);
 const rect=(x,y,ww,hh,a=255)=>{for(let iy=y;iy<y+hh;iy++)for(let ix=x;ix<x+ww;ix++)pixels[(iy*w+ix)*4+3]=a;};
 rect(50,15,70,45);rect(10,115,100,40);rect(4,20,1,1,30);
 assert.equal(upperBodyCenter(pixels,w,h,0,0,w,h),85);
});
test('registers all rows and columns independently and handles blank cells',()=>{
 const width=600,height=656,data=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<4;row++)for(let col=0;col<3;col++)for(let y=20;y<60;y++)for(let x=30+col*10;x<90+col*10;x++)data[((row*164+y)*width+col*150+x)*4+3]=255;
 const canvas={width,height,getContext:()=>({getImageData:()=>({data})})};
 assert.deepEqual(registerWalkSheet(canvas),Array.from({length:4},()=>[15,5,-5,0]));
});
