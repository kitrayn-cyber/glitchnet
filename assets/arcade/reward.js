export const ROOM_KEY='glitchnet-room-v1';
// Never normalize an existing save here: room inventory and future fields belong to the room.
export function award(storage, amount){
 if(!Number.isSafeInteger(amount)||amount<0) return false;
 try{
  const raw=storage.getItem(ROOM_KEY);
  const room=raw===null?{coins:150,owned:[]}:JSON.parse(raw);
  if(!room||typeof room!=='object'||Array.isArray(room)||!Number.isFinite(room.coins)||room.coins<0||!Array.isArray(room.owned)||!Number.isSafeInteger(room.coins+amount))return false;
  if(amount===0)return true;
  if(storage.getItem('glitchnet-room-backup-v1')===null)storage.setItem('glitchnet-room-backup-v1',JSON.stringify({room:raw,positions:storage.getItem('glitchnet-room-positions-v1')}));
  room.coins+=amount;storage.setItem(ROOM_KEY,JSON.stringify(room));return true;
 }catch{return false;}
}
export function balance(storage){try{const raw=storage.getItem(ROOM_KEY);if(raw===null)return 150;const room=JSON.parse(raw);return Number.isFinite(room?.coins)&&Array.isArray(room?.owned)?room.coins:null;}catch{return null;}}
