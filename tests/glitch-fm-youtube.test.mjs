import {createRequire} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {playlistId,embedUrl}=require('../assets/glitch-fm/youtube.js');
const id='PL590L5WQmH8fJ54F9R9e4QjFfJrK0V8iB';
test('accepts playlist and watch links from YouTube and builds a visible official player URL',()=>{assert.equal(playlistId(`https://www.youtube.com/playlist?list=${id}`),id);assert.equal(playlistId(`https://music.youtube.com/watch?v=abc&list=${id}`),id);assert.equal(embedUrl(id),`https://www.youtube-nocookie.com/embed/videoseries?list=${id}`)});
test('rejects forged hosts, invalid IDs and non-https links',()=>{for(const url of [`https://youtube.com.evil.test/playlist?list=${id}`,`http://youtube.com/playlist?list=${id}`,'https://youtube.com/playlist?list=bad!','not a url'])assert.equal(playlistId(url),null)});
