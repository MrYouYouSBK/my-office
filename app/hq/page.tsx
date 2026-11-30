'use client';
import { useEffect, useRef, useState } from 'react';
import { FLOORS, AGENTS } from '@/shared/jcssm-directory.js';

export default function HQPage() {
  const host=useRef<HTMLDivElement>(null);
  const engine=useRef<{select:(n:number)=>void;dispose:()=>void}|null>(null);
  const [floor,setFloor]=useState(0);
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
    <section style={{display:'flex',flexWrap:'wrap',gap:12}}>
      <nav aria-label="Floors" style={{flex:'1 1 230px',maxWidth:360,display:'grid',gap:4}}>
        <button onClick={()=>engine.current?.select(0)}>Tower overview</button>
        {[...FLOORS].reverse().map(f=><button key={f.id} aria-pressed={floor===f.floor} onClick={()=>engine.current?.select(f.floor)} style={{textAlign:'left',padding:8,color:'#e2e8f0',background:floor===f.floor?'#26384d':'#111c2e',border:'1px solid '+f.accent,borderRadius:4}}>{f.floor}F · {f.name} / {f.zh}</button>)}
      </nav>
      <section style={{flex:'5 1 320px',minWidth:0}}>
        <div ref={host} style={{height:'min(75vh,800px)',minHeight:320,overflow:'hidden',border:'1px solid #334155'}} />
        <h2>{current?current.floor+'F · '+current.name:'Tower overview'}</h2>
        {AGENTS.filter(a=>a.floor===floor).map(a=><p key={a.id}>{a.name} · {a.provider} · connection unverified</p>)}
        <p>Drag to orbit, scroll to zoom, select a floor or click equipment to inspect. This preview does not execute agent tasks.</p>
        {equipment && <aside aria-live="polite" style={{padding:12,border:'1px solid #67e8f9',borderRadius:8}}><strong>{equipment.name}</strong><p>{equipment.floor}F · Visual equipment only / 僅視覺設備</p><button onClick={()=>setEquipment(null)}>Close</button></aside>}
      </section>
    </section>
  </main>;
}
