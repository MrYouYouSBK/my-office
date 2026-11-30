import { AGENTS } from './jcssm-directory.js';

export const STATUSES = Object.freeze(['idle','thinking','researching','coding','working','meeting','approval','completed','error','offline']);
const statuses = new Set(STATUSES);

// Separate simulation and live feeds. Provider events must be authenticated upstream.
// This module is an in-memory presentation reducer, not an authorization boundary.
export function createAgentStore(source='simulation') {
  if (!['simulation','live'].includes(source)) throw new TypeError('Invalid source');
  const records = new Map(AGENTS.map(a=>[a.id,{...a,status:'offline',progress:0,source,lastEventAt:null}]));
  const seen = new Set();
  return {
    snapshot:()=>Array.from(records.values(), a=>({...a})),
    apply(event) {
      if (!event || event.source!==source || !records.has(event.agentId) ||
          typeof event.eventId!=='string' || !event.eventId.trim() || seen.has(event.eventId) ||
          !statuses.has(event.status) || typeof event.timestamp!=='string') return false;
      const time=Date.parse(event.timestamp);
      const prev=records.get(event.agentId);
      if (!Number.isFinite(time) || (prev.lastEventAt!==null && time<Date.parse(prev.lastEventAt))) return false;
      if (event.progress!==undefined && (!Number.isFinite(event.progress)||event.progress<0||event.progress>100)) return false;
      const progress=event.progress ?? (event.status==='completed'?100:0);
      records.set(event.agentId,{...prev,status:event.status,progress,lastEventAt:event.timestamp,taskId:typeof event.taskId==='string'?event.taskId:null});
      seen.add(event.eventId);
      if(seen.size>10000) seen.delete(seen.values().next().value);
      return true;
    }
  };
}
