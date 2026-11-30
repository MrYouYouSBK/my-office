import { canDispatch } from './jcssm-providers.js';
// In-memory simulation queue. Never runs commands or calls a provider.
export function createTaskQueue(){
 const tasks=new Map();
 const transitions={queued:['running','cancelled'],running:['approval','completed','failed','cancelled'],approval:['running','cancelled'],completed:[],failed:[],cancelled:[]};
 return {
  enqueue({id,agentId,title,mode='simulation'}){
   if(typeof id!=='string'||!id.trim()||tasks.has(id)||typeof title!=='string'||!title.trim()||title.length>500||!canDispatch(agentId,mode))return false;
   tasks.set(id,{id,agentId,title,mode,status:'queued',revision:0});return true;
  },
  transition(id,next,revision){
   const t=tasks.get(id);if(!t||t.revision!==revision||!transitions[t.status].includes(next))return false;
   tasks.set(id,{...t,status:next,revision:revision+1});return true;
  },
  allowed(id){const t=tasks.get(id);return t?[...transitions[t.status]]:[];},
  snapshot(){return [...tasks.values()].map(t=>({...t}));}
 };
}
