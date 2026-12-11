import {catalogue} from './catalogue.mjs?v=1';
const status=document.getElementById('catalog-status'),arrivals=document.getElementById('arrivals'),collection=document.getElementById('collection');
function itemCard(item,renderer,normalize){
 const card=document.createElement('article');card.className='fashion-card';
 if(renderer&&normalize&&normalize({[item.key]:item.index})[item.key]===item.index){
  const canvas=document.createElement('canvas');canvas.width=240;canvas.height=400;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',item.name+' wardrobe preview');
  try{renderer(canvas.getContext('2d'),{hairColor:5,shirt:0,[item.key]:item.index});card.append(canvas)}catch{ /* text and Studio remain accessible */ }
 }
 const title=document.createElement('h4');title.textContent=item.name;const type=document.createElement('p');type.textContent=item.key==='outfit'?'Outfit':'Hairstyle';
 const a=document.createElement('a');a.href='avatar.html';a.textContent='Open Avatar Studio →';card.append(title,type,a);return card;
}
async function init(){
 try{
  const response=await fetch('avatar.html',{cache:'no-store'});if(!response.ok)throw Error('Wardrobe unavailable');
  const items=catalogue(await response.text());
  let render,normalize;
  try{const version=encodeURIComponent(response.headers.get('etag')||response.headers.get('last-modified')||'1');render=(await import('../avatar/fashion.js?v='+version)).drawFashion;normalize=(await import('../room/avatar.js?v='+version)).normalizeAvatar}catch{}
  const fresh=items.filter(item=>item.newArrival);fresh.forEach(item=>arrivals.append(itemCard(item,render,normalize)));
  if(!fresh.length){const message=document.createElement('p');message.className='empty-arrivals';message.textContent='The atelier is preparing its next collection. New selectable styles appear here after publication.';arrivals.append(message)}
  items.filter(item=>item.name.toLowerCase()!=='bald').forEach(item=>collection.append(itemCard(item,render,normalize)));
  status.textContent=fresh.length?fresh.length+' new wardrobe option'+(fresh.length===1?'':'s')+' since the boutique opened.':'No new published designs yet.';
 }catch{status.textContent='The live catalogue is temporarily unavailable. Open Avatar Studio to browse the wardrobe.'}
}
init();
