// The round clock follows elapsed active time; physics is capped so a delayed
// frame cannot move the basket or stars through the playfield in one jump.
export function frameTiming(now, previous){
 const elapsed=previous===null?0:Math.max(0,(now-previous)/1000);
 return {elapsed,step:Math.min(elapsed,.05)};
}
