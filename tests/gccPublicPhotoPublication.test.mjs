import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaultPublicationPhotoMode,registeredPhotoMime} from '../src/lib/teacherPublicationPhoto.js';
import {publicTeacherPresentation} from '../src/pages/public/OfficialTeacherProfiles.js';
test('registered portrait is selected when a public profile has no photo',()=>{
 assert.equal(defaultPublicationPhotoMode({hasRegisteredPhoto:true}),'registered');
 assert.equal(defaultPublicationPhotoMode({hasRegisteredPhoto:true,hasPublicPhoto:true}),'keep');
 assert.equal(defaultPublicationPhotoMode({hasRegisteredPhoto:true,explicitlyHidden:true}),'none');
 assert.equal(defaultPublicationPhotoMode({}),'none');
 assert.equal(defaultPublicationPhotoMode({hasPublicPhoto:true}),'keep');
});
test('registered photo mime handles private storage blob content type',()=>{
 assert.equal(registeredPhotoMime('image/webp','id/img.webp'),'image/webp');
 assert.equal(registeredPhotoMime('application/octet-stream','id/img.jpg'),'image/jpeg');
 assert.equal(registeredPhotoMime('','id/img.png'),'image/png');
 assert.equal(registeredPhotoMime('image/svg+xml','id/img.svg'),'');
});
test('dynamic published portrait appears in public presentation and explicit hide wins',()=>{
 const person={name:'registered:11111111-1111-4111-8111-111111111111',country:'IN',role:'regularEducator'};
 const row={display_name:'Fixture Teacher',photo_data:'data:image/webp;base64,YWJj'};
 assert.equal(publicTeacherPresentation(person,'en',row).image,row.photo_data);
 assert.equal(publicTeacherPresentation(person,'en',{...row,photo_data:''}).image,'');
});
test('publication requires consent and previews the registered image before copying',()=>{
 const s=readFileSync(new URL('../src/pages/host/RegisteredTeacherEditor.js',import.meta.url),'utf8');
 assert.match(s,/data-public-photo-preview/);assert.match(s,/defaultPublicationPhotoMode/);
 assert.match(s,/storage\.from\('teacher-photos'\)\.download\(current\.photo_path\)/);
 assert.match(s,/!f\('consent'\)\.checked/);assert.match(s,/No existing public photo\. Choose Use registered photo/);
 assert.match(s,/photo_data:photo/);assert.match(s,/photoRemoved/);
});
