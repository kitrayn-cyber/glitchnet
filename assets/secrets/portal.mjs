export const DESTINATIONS = [
  { id: 'garden', name: 'Forgotten Garden', weight: 55, icon: '✿', description: 'A moonlit place where forgotten things still bloom.' },
  { id: 'glitch', name: 'Glitch Dimension', weight: 35, icon: '◇', description: 'A broken reflection full of messages between the pixels.' },
  { id: 'shop', name: 'Midnight Shop', weight: 10, icon: '☾', description: 'A little shop that only opens when the moon remembers.' }
];
export const SAVE_KEY = 'glitchnet-secret-door-v1';
export function chooseDestination(random = Math.random) {
  const total = DESTINATIONS.reduce((sum, place) => sum + place.weight, 0);
  let roll = Math.min(Math.max(random(), 0), 0.999999999) * total;
  return DESTINATIONS.find(place => (roll -= place.weight) < 0) || DESTINATIONS[DESTINATIONS.length - 1];
}
export function readSave(storage) {
  try {
    const saved = JSON.parse(storage.getItem(SAVE_KEY) || '{}');
    return { discovered: Array.isArray(saved.discovered) ? saved.discovered.filter(x => typeof x === 'string') : [], collected: Array.isArray(saved.collected) ? saved.collected.filter(x => typeof x === 'string') : [] };
  } catch { return { discovered: [], collected: [] }; }
}
export function writeSave(storage, save) { try { storage.setItem(SAVE_KEY, JSON.stringify(save)); return true; } catch { return false; } }
