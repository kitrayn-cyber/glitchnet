import test from 'node:test';
import assert from 'node:assert/strict';
import {frameTiming} from '../assets/arcade/timing.js';
test('the round timer counts elapsed time even when a frame is delayed',()=>{
 assert.deepEqual(frameTiming(1500,1000),{elapsed:.5,step:.05});
 assert.deepEqual(frameTiming(1016,1000),{elapsed:.016,step:.016});
});
test('the first frame and a resumed round do not count paused time',()=>{
 assert.deepEqual(frameTiming(50000,null),{elapsed:0,step:0});
 assert.deepEqual(frameTiming(999,1000),{elapsed:0,step:0});
});
