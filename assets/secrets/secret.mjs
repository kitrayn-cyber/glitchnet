import { DESTINATIONS, readSave, writeSave } from './portal.mjs';
const content = {
 garden: { tag: 'A PLACE LEFT DREAMING', hint: 'The flowers remember a gentle touch. Try each one.', art: '✿　　✾　　✿　　✾　　✿', objects: [
  ['moonflower', '✿', 'Moonflower', 'A moonflower unfolds. You tucked a little silver petal into your journal.'],
  ['dewdrop', '✧', 'Dewdrop', 'A dewdrop holds a tiny reflection of a sky you almost remember.'],
  ['moth', '🦋', 'Sleepy moth', 'A sleepy moth leaves you a dusting of starlight.'] ] },
 glitch: { tag: 'ERR0R / SOMEWHERE BETWEEN', hint: 'The broken pieces are clickable. Listen to what they say.', art: '▟ ▚ ▞ ▛ ░ ▒ ▓ ▞', objects: [
  ['fragment', '▣', 'Corrupted file', 'FRAGMENT 01: The network dreams when nobody is looking.'],
  ['eye', '◉', 'Watching eye', 'FRAGMENT 02: Someone left a door in the code. It was supposed to stay closed.'],
  ['static', '⚡', 'Static spark', 'FRAGMENT 03: If you can read this, the glitch remembers you.'] ] },
 shop: { tag: 'OPEN ONLY AFTER MIDNIGHT', hint: 'The shopkeeper offers one of each curious treasure as a gift.', art: '✦　☾　✦　☾　✦', objects: [
  ['bow', '🎀', 'Velvet moon bow', 'The black cat wraps a velvet moon bow just for you. A shop-exclusive keepsake!'],
  ['lamp', '🏮', 'Starlight lantern', 'A starlight lantern flickers into your collection. A shop-exclusive keepsake!'],
  ['cat', '🐈‍⬛', 'Pocket familiar', 'The shopkeeper gives you a tiny cat familiar. It seems to know a secret.'] ] }
};
const params = new URLSearchParams(location.search);
const place = DESTINATIONS.find(x => x.id === params.get('place')) || DESTINATIONS[0];
const data = content[place.id];
document.body.classList.add(place.id);
document.title = place.name + ' ✧ GlitchNet';
document.getElementById('place-name').textContent = place.name;
document.getElementById('place-tag').textContent = data.tag;
document.getElementById('place-description').textContent = place.description;
document.getElementById('place-hint').textContent = data.hint;
document.querySelector('.art-details').textContent = data.art;
let storage; try { storage = localStorage; } catch { storage = null; }
const save = readSave(storage);
const first = !save.discovered.includes(place.id);
if (first) save.discovered.push(place.id);
function persist() { if (!writeSave(storage, save)) document.getElementById('save-status').textContent = 'Your browser could not save this visit. Secrets will last for this page only.'; }
persist();
document.getElementById('reveal').textContent = first ? '✧ NEW SECRET DISCOVERED! ✧' : '✧ You found your way back ✧';
function render() {
 document.getElementById('journal').innerHTML = DESTINATIONS.map(p => '<div class="journal-entry">' + (save.discovered.includes(p.id) ? '☑ ' + p.name : '□ ????????') + '</div>').join('');
 document.getElementById('keepsakes').textContent = save.collected.length + ' little keepsake' + (save.collected.length === 1 ? '' : 's') + ' collected across the secrets.';
 document.querySelectorAll('[data-item]').forEach(button => { const found = save.collected.includes(button.dataset.item); button.classList.toggle('found', found); button.querySelector('.item-state').textContent = found ? 'found ✓' : 'discover'; });
}
const objects = document.getElementById('objects');
data.objects.forEach(([id, icon, name, message]) => {
 const button = document.createElement('button'); button.type = 'button'; button.dataset.item = place.id + ':' + id; button.className = 'object';
 const symbol = document.createElement('span'); symbol.className = 'object-icon'; symbol.textContent = icon;
 const label = document.createElement('span'); label.textContent = name;
 const state = document.createElement('small'); state.className = 'item-state';
 button.append(symbol, label, state);
 button.addEventListener('click', () => { if (!save.collected.includes(button.dataset.item)) { save.collected.push(button.dataset.item); persist(); } document.getElementById('message').textContent = message; render(); });
 objects.append(button);
});
render();
