// Read the published Studio's current option labels without executing fetched scripts.
// Existing Studio labels use simple quoted string arrays; fail closed if the format changes.
export function readOptions(source,key){
 if(!['outfit','hairStyle'].includes(key))throw Error('Unknown catalogue category');
 const block=source.match(/\bconst\s+sets\s*=\s*\{([\s\S]*?)\}\s*;/);
 if(!block)throw Error('Wardrobe options unavailable');
 const array=block[1].match(new RegExp('(?:^|,)\\s*'+key+'\\s*:\\s*\\[([^\\]]*)\\]'));
 if(!array)throw Error('Wardrobe category unavailable');
 const items=array[1].trim().split(/\s*,\s*/);
 if(items.length===0||items.length>100||items.some(item=>!/^(['"])[^'"\\\r\n]+\1$/.test(item)))throw Error('Unexpected wardrobe labels');
 return items.map(item=>item.slice(1,-1));
}
export function catalogue(source){
 return ['outfit','hairStyle'].flatMap(key=>readOptions(source,key).map((name,index)=>({key,name,index,newArrival:index>=(key==='outfit'?5:9)})));
}
