(function(root){
'use strict';
function validId(id){return typeof id==='string' && /^[A-Za-z0-9_-]{10,100}$/.test(id)}
function playlistId(value){try{const u=new URL(value.trim());if(u.protocol!=='https:'||!['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname))return null;const id=u.searchParams.get('list');return validId(id)?id:null}catch(_){return null}}
function embedUrl(id){if(!validId(id))throw new Error('Invalid playlist ID');return 'https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(id)}
const api={validId,playlistId,embedUrl};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GlitchFMYouTube=api;
})(typeof globalThis!=='undefined'?globalThis:this);
