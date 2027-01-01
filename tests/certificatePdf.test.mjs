import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPdf,PAGE,DEFAULT_LAYOUT,freshLayout} from '../src/lib/certificatePdf.js';
test('20 A4 landscape pages and exact xref offsets',async()=>{
 const pdf=buildPdf(Array.from({length:20},()=>Uint8Array.from([255,216,255,217])));
 assert.equal(pdf.type,'application/pdf');
 const b=new Uint8Array(await pdf.arrayBuffer()),s=new TextDecoder('latin1').decode(b);
 assert.match(s,/\/Count 20/);assert.equal((s.match(/\/Type \/Page /g)||[]).length,20);
 assert.ok(s.includes('/MediaBox [0 0 '+PAGE.pointsW+' '+PAGE.pointsH+']'));
 const xref=Number(s.match(/startxref\n(\d+)/)[1]);assert.equal(s.slice(xref,xref+4),'xref');
 for(const [i,line] of s.slice(xref).split('\n').slice(3,65).entries()){const off=Number(line.slice(0,10));assert.ok(s.slice(off).startsWith((i+1)+' 0 obj'));}
});
test('bounds and independent layouts',()=>{assert.throws(()=>buildPdf([]));assert.throws(()=>buildPdf(Array(51).fill(new Uint8Array(1))));const l=freshLayout();l.name.x=20;assert.equal(DEFAULT_LAYOUT.name.x,50);});
