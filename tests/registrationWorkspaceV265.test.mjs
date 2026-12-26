import {test} from 'node:test';
import assert from 'node:assert/strict';
import {splitRegistrationNamesV265,registrationTotalsV265} from '../src/lib/registrationWorkspaceV265.js';
test('split keeps duplicate names, original identity, and only known grades',()=>{
 assert.deepEqual(splitRegistrationNamesV265({id:'a',name:'A, B, A',grade:'7'}),[{id:'a',name:'A',grade:'7'},{name:'B',grade:'7'},{name:'A',grade:'7'}]);
 assert.deepEqual(splitRegistrationNamesV265({id:'b',name:'C, D, E',grade:'5, 6'}),[{id:'b',name:'C',grade:''},{name:'D',grade:''},{name:'E',grade:''}]);
 assert.deepEqual(splitRegistrationNamesV265({name:'Single',grade:'9'}),[{name:'Single',grade:'9'}]);
 assert.deepEqual(splitRegistrationNamesV265({name:'A，B',grade:'5、6'}),[{name:'A',grade:''},{name:'B',grade:''}]);
});
test('headline counts exclude unfilled student places and unapproved requests',()=>{
 const result=registrationTotalsV265({facCount:25,studentCount:84,missingNames:14,byMember:new Map()}, {requests:[{status:'pending'},{status:'approved'}]});
 assert.equal(result.total,109);assert.equal(result.facilitators,25);assert.equal(result.students,84);assert.equal(result.missing,14);assert.equal(result.pending,1);
});
