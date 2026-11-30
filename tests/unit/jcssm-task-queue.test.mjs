import test from 'node:test';
import assert from 'node:assert/strict';
import { createTaskQueue } from '../../src/shared/jcssm-task-queue.js';
import { canDispatch } from '../../src/shared/jcssm-providers.js';
test('unverified live providers cannot dispatch',()=>{assert.equal(canDispatch('codex','live'),false);assert.equal(canDispatch('unknown','simulation'),false);});
test('simulation queue enforces revision and lifecycle',()=>{const q=createTaskQueue();assert.equal(q.enqueue({id:'1',agentId:'codex',title:'test',mode:'live'}),false);assert.equal(q.enqueue({id:'1',agentId:'codex',title:'test'}),true);assert.equal(q.transition('1','completed',0),false);assert.equal(q.transition('1','running',0),true);assert.equal(q.transition('1','approval',0),false);assert.equal(q.transition('1','approval',1),true);assert.equal(q.transition('1','running',2),true);assert.equal(q.transition('1','completed',3),true);});
