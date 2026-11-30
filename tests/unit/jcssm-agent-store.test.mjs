import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOORS, AGENTS, getFloor } from '../../src/shared/jcssm-directory.js';
import { createAgentStore } from '../../src/shared/jcssm-agent-store.js';
test('20 unique floors and valid agent locations',()=>{
 assert.equal(FLOORS.length,20);
 assert.equal(new Set(FLOORS.map(f=>f.id)).size,20);
 assert.deepEqual(FLOORS.map(f=>f.floor),Array.from({length:20},(_,i)=>i+1));
 assert.equal(getFloor(20).id,'youmi');
 assert.equal(getFloor(19).id,'codex');
 assert.equal(getFloor(18).id,'doubao');
 assert.ok(AGENTS.every(a=>getFloor(a.floor).id===a.id));
});
test('rejects cross-source, duplicate and stale events',()=>{
 const store=createAgentStore();
 const e={eventId:'e1',agentId:'codex',source:'simulation',status:'coding',timestamp:'2026-11-30T12:00:00Z',progress:25};
 assert.equal(store.apply({...e,source:'live'}),false);
 assert.equal(store.apply(e),true);
 assert.equal(store.apply(e),false);
 assert.equal(store.apply({...e,eventId:'e2',timestamp:'2026-11-29T12:00:00Z'}),false);
 assert.equal(store.apply({...e,eventId:'e3',progress:101}),false);
 assert.equal(store.snapshot().find(a=>a.id==='codex').progress,25);
 assert.equal(createAgentStore('live').snapshot().find(a=>a.id==='codex').status,'offline');
});
