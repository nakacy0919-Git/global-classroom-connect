import test from 'node:test';
import assert from 'node:assert/strict';
import {safeZoomJoinUrlV273,safePublicZoomV273} from '../src/lib/zoomJoinV273.js';
test('only participant Zoom links can be opened; password is retained but other query parameters are stripped',()=>{
 assert.equal(safeZoomJoinUrlV273('https://us02web.zoom.us/j/12345?pwd=abc%2B123&omn=foo'),'https://us02web.zoom.us/j/12345?pwd=abc%2B123');
 assert.equal(safeZoomJoinUrlV273('https://zoom.us/my/classroom'),'https://zoom.us/my/classroom');
 for(const link of ['https://zoom.us/s/12345?zak=secret','https://zoom.us/j/12345?zak=secret','https://zoom.us/j/12345?tk=secret','https://zoom.us.evil.test/j/12345','https://u:p@zoom.us/j/12345','http://zoom.us/j/12345','https://zoom.us/signin','https://zoom.us/j/12345?pwd=','javascript:alert(1)'])assert.equal(safeZoomJoinUrlV273(link),null,link);
 assert.equal(safePublicZoomV273({available:false,zoom_url:'https://zoom.us/j/12345'}),null);
 assert.equal(safePublicZoomV273({available:true,zoom_url:'https://zoom.us/j/12345'}),'https://zoom.us/j/12345');
});
