'use client';
import { useEffect, useRef, useState } from 'react';
import { FLOORS } from '@/shared/jcssm-directory.js';
import { createAgentStore } from '@/shared/jcssm-agent-store.js';
import { createTaskQueue } from '@/shared/jcssm-task-queue.js';

export default function HQPage() {
  const host=useRef<HTMLDivElement>(null);
  const engine=useRef<{select:(n:number)=>void;dispose:()=>void}|null>(null);
  const [floor,setFloor]=useState(0);
  const [live,setLive]=useState({ready:false,total:0,work:0,wait:0,rest:0});
  const [liveEnabled,setLiveEnabled]=useState(false);
  useEffect(()=>{
    if(!liveEnabled)return;
    let active=true;
    let timer:ReturnType<typeof setTimeout>|undefined;
    const controller=new AbortController();
    async function poll(){
      try{
        const response=await fetch('/api/hq/sessions',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)])});
        if(!response.ok)throw new Error('HQ feed unavailable');
        const data=await response.json();
        const {total,work,wait,rest}=data;
        if(data.ready!==true||![total,work,wait,rest].every(v=>Number.isSafeInteger(v)&&v>=0)||total!==work+wait+rest)throw new Error('Invalid aggregate');
        if(!active)return;
        setLive({ready:true,total,work,wait,rest});
        timer=setTimeout(poll,2000);
      }catch{
        if(!active)return;
        setLive({ready:false,total:0,work:0,wait:0,rest:0});
        timer=setTimeout(poll,5000);
      }
    }
    void poll();
    return ()=>{active=false;controller.abort();if(timer!==undefined)clearTimeout(timer);};
  },[liveEnabled]);
  const [store]=useState(()=>createAgentStore('simulation'));
  const [agents,setAgents]=useState(()=>store.snapshot());
  const [demoAgent,setDemoAgent]=useState('codex');
  const [queue]=useState(()=>createTaskQueue());
  const [tasks,setTasks]=useState(()=>queue.snapshot());
  const [taskTitle,setTaskTitle]=useState('');
  const [taskNotice,setTaskNotice]=useState('');
  function addTask(){
    const title=taskTitle.trim();
    if(!title)return;
    if(queue.enqueue({id:crypto.randomUUID(),agentId:demoAgent,title,mode:'simulation'})){
      setTasks(queue.snapshot());setTaskTitle('');setTaskNotice('Simulation task queued');
    }else setTaskNotice('Task rejected');
  }
  function moveTask(id:string,next:string,revision:number){
    setTaskNotice(queue.transition(id,next,revision)?'Simulation state updated':'Transition rejected');
    setTasks(queue.snapshot());
  }
  function simulate(status:string,progress:number){
    if(store.apply({eventId:crypto.randomUUID(),agentId:demoAgent,source:'simulation',status,timestamp:new Date().toISOString(),progress}))setAgents(store.snapshot());
  }
  function navigate(n:number){setFloor(n);setEquipment(null);engine.current?.select(n);}

  const [equipment,setEquipment]=useState<{name:string;floor:number;mode:string}|null>(null);
  const [status,setStatus]=useState('Loading 3D engine…');
  useEffect(()=>{
    let cancelled=false;
    import('@/office/world/jcssm-tower.js').then(({mountTower})=>{
      if(cancelled||!host.current)return;
      engine.current=mountTower(host.current,setFloor,setEquipment);
      setStatus('3D preview · providers not connected');
    }).catch(()=>{if(!cancelled)setStatus('3D unavailable · check WebGL support');});
    return ()=>{cancelled=true;engine.current?.dispose();engine.current=null;};
  },[]);
  const current=FLOORS.find(f=>f.floor===floor);
  return <main style={{background:'#080e19',color:'#e2e8f0',minHeight:'100dvh',padding:16,fontFamily:'system-ui'}}>
    <header style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
      <h1>JCSSM AI HQ / 20F</h1><a href="/" style={{color:'#67e8f9'}}>Original live office</a>
    </header>
    <p role="status">{status}</p>
    <section style={{border:'1px solid #475569',padding:12,marginBottom:12}}>
      <h2>Live Office Sessions / 真實工作狀態</h2>
      <button onClick={()=>{setLiveEnabled(!liveEnabled);setLive({ready:false,total:0,work:0,wait:0,rest:0});}}>{liveEnabled?'Disconnect live feed':'Connect read-only live feed'}</button>
      <p role="status">{!liveEnabled?'Disconnected':live.ready?'Live upstream snapshot':'Connecting or unavailable'}</p>
      {liveEnabled&&live.ready&&<p>Total {live.total} · Working {live.work} · Waiting {live.wait} · Resting {live.rest}</p>}
      <p>Aggregate upstream sessions only; individual HQ agents remain unverified. No commands or approvals are sent.</p>
    </section>
    <section style={{display:'flex',flexWrap:'wrap',gap:12}}>
      <nav aria-label="Floors" style={{flex:'1 1 230px',maxWidth:360,display:'grid',gap:4}}>
        <button onClick={()=>navigate(0)}>Tower overview</button>
        {[...FLOORS].reverse().map(f=><button key={f.id} aria-pressed={floor===f.floor} onClick={()=>navigate(f.floor)} style={{textAlign:'left',padding:8,color:'#e2e8f0',background:floor===f.floor?'#26384d':'#111c2e',border:'1px solid '+f.accent,borderRadius:4}}>{f.floor}F · {f.name} / {f.zh}</button>)}
      </nav>
      <section style={{flex:'5 1 320px',minWidth:0}}>
        <div ref={host} style={{height:'min(75vh,800px)',minHeight:320,overflow:'hidden',border:'1px solid #334155'}} />
        <h2>{current?current.floor+'F · '+current.name:'Tower overview'}</h2>
        {agents.filter(a=>!floor||a.floor===floor).map(a=><p key={a.id}>{a.name} · {a.provider} · {a.status} · {a.progress}% · simulation only</p>)}
        <fieldset style={{border:'1px solid #475569',padding:12}}><legend>UACE Simulation / 模擬測試</legend><label>Agent <select value={demoAgent} onChange={e=>setDemoAgent(e.target.value)}>{agents.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{[['thinking',10],['working',50],['approval',75],['completed',100],['error',0],['offline',0]].map(([s,p])=><button key={s} onClick={()=>simulate(String(s),Number(p))}>{s}</button>)}</div><p>Local state only. No provider requests, commands or approvals are sent.</p></fieldset>
        <fieldset style={{border:'1px solid #475569',padding:12,marginTop:12}}>
          <legend>Task Queue / 模擬任務佇列</legend>
          <label>Task title <input value={taskTitle} maxLength={500} onChange={e=>setTaskTitle(e.target.value)} /></label>
          <button disabled={!taskTitle.trim()} onClick={addTask}>Queue for {demoAgent}</button>
          <p role="status">{taskNotice}</p>
          {tasks.map(t=><article key={t.id} style={{borderTop:'1px solid #475569',padding:8}}>
            <strong>{t.title}</strong><p>{t.agentId} · {t.status} · simulation only</p>
            {queue.allowed(t.id).map(next=><button key={next} onClick={()=>moveTask(t.id,next,t.revision)}>{next}</button>)}
          </article>)}
          <p>No external execution or approval. Tasks are reset when the page reloads.</p>
        </fieldset>
        <p>Drag to orbit, scroll to zoom, select a floor or click equipment to inspect. This preview does not execute agent tasks.</p>
        {equipment && <aside aria-live="polite" style={{padding:12,border:'1px solid #67e8f9',borderRadius:8}}><strong>{equipment.name}</strong><p>{equipment.floor}F · Visual equipment only / 僅視覺設備</p><button onClick={()=>setEquipment(null)}>Close</button></aside>}
      </section>
    </section>
  </main>;
}
