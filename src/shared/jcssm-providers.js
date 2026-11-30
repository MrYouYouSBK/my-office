// Explicit capability registry: account availability never implies a live agent.
import { AGENTS } from './jcssm-directory.js';
export const PROVIDERS=Object.freeze(AGENTS.map(a=>Object.freeze({agentId:a.id,provider:a.provider,capabilities:Object.freeze(['simulation']),liveVerified:false})));
export function resolveProvider(agentId){return PROVIDERS.find(p=>p.agentId===agentId)??null;}
export function canDispatch(agentId,mode){const p=resolveProvider(agentId);return !!p&&(mode==='simulation'||(mode==='live'&&p.liveVerified&&p.capabilities.includes('dispatch')));}
