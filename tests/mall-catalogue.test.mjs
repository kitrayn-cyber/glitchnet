import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalogue,readOptions} from '../assets/mall/catalogue.mjs';
const source=readFileSync(new URL('../avatar.html',import.meta.url),'utf8');
test('catalogue follows the published studio options',()=>{const items=catalogue(source);assert.ok(items.filter(x=>x.key==='outfit').length>=5);assert.ok(items.filter(x=>x.key==='hairStyle').length>=9);assert.equal(items.find(x=>x.key==='outfit'&&x.index===0).name,'Cozy sweater');});
test('appended designs appear as new arrivals',()=>{const sample="const sets={outfit:['One','Two','Three','Four','Five','Moonflower'],hairStyle:['Long','Bob','Pixie','Spiky','Pigtails','Bald','Short bob with bangs','Ponytail','Half-up','Waterfall']};";assert.deepEqual(catalogue(sample).filter(x=>x.newArrival).map(x=>x.name),['Moonflower','Waterfall']);});
test('unexpected inputs fail closed without executing source',()=>{assert.throws(()=>readOptions("const sets={outfit:[runCode()]};",'outfit'));assert.throws(()=>readOptions(source,'skin'));});
test('both map entrances reach the mall and Studio stays accessible',()=>{const map=readFileSync(new URL('../map.html',import.meta.url),'utf8'),mall=readFileSync(new URL('../mall.html',import.meta.url),'utf8');assert.equal((map.match(/href="mall.html"/g)||[]).length,2);assert.ok(map.includes('href="avatar.html">Avatar Studio'));assert.ok(mall.includes('href="#maison"'));assert.ok(mall.includes('href="avatar.html"'));});
