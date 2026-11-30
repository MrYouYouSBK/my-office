// Read-only projection of upstream My Office session messages.
// Never retain prompts, paths, credentials, session IDs in the exposed summary.
export function createSessionProjection(){
 const sessions=new Map();
 let ready=false;
 function put(s){if(s&&typeof s.id==='string'&&['work','wait','rest'].includes(s.status))sessions.set(s.id,s.status);}
 return {
  apply(m){
   if(!m||typeof m!=='object')return;
   if(m.k==='snap'&&Array.isArray(m.sessions)){sessions.clear();m.sessions.forEach(put);ready=true;}
   else if(ready&&['sess','ev','stats'].includes(m.k))put(m.s);
   else if(ready&&m.k==='gone')sessions.delete(m.id);
  },
  snapshot(){const counts={work:0,wait:0,rest:0};for(const s of sessions.values())counts[s]++;return {ready,total:sessions.size,...counts};},
  reset(){sessions.clear();ready=false;}
 };
}
