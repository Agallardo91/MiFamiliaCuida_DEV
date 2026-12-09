import { useState } from 'react';
import { useNavigate, useSearchParams, useRevalidator } from 'react-router';
import type { RecordModel } from 'pocketbase';
import { HeartHandshake, CheckCheck, CalendarDays, Users, Bell } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Welcome } from '@/components/home/welcome';
import { Agenda } from '@/components/home/agenda';
import { CareSummary } from '@/components/home/care-summary';
import { CareModules } from '@/components/home/care-modules';
import { CareEntryForm } from '@/components/care-entry-form';
import { FamilyManager } from '@/components/family-manager';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { DEMO_ENTRIES, type CareEntry } from '@/data/demo-care';
import { dayKey } from '@/constants/care';
export function CareDashboard({demo=false,families=[]}:{demo?:boolean;families?:RecordModel[]}) {
 const [params,setParams]=useSearchParams();
 const active=Math.min(3,Math.max(0,Number(params.get('modulo'))||0));
 const [familyId,setFamilyId]=useState('');
 const family=families.find(f=>f.id===familyId)||families[0];
 const [dialog,setDialog]=useState('');const [error,setError]=useState('');
 const navigate=useNavigate();const revalidator=useRevalidator();
 const data=usePocketbaseRecords<CareEntry>('care_entries',{enabled:!demo&&Boolean(family),filter:family?pb.filter('family = {:id}',{id:family.id}):'',sort:'-created',realtime:true});
 const entries=demo?DEMO_ENTRIES:data.records;const day=demo?'2026-12-02':dayKey();
 const onModule=(n:number)=>setParams({modulo:String(n)});
 const requestAdd=()=>demo?navigate('/login'):setDialog('entry');
 async function done(e:CareEntry){if(demo){navigate('/login');return;}try{await data.update(e.id,e.kind==='medicine'?{last_taken:e.last_taken===day?'':day,done:false}:{done:!e.done});}catch{setError('No se pudo actualizar. Intenta nuevamente.');}}
 async function remove(e:CareEntry){if(demo){navigate('/login');return;}if(!window.confirm('¿Eliminar este registro para toda la familia?'))return;try{await data.remove(e.id);}catch{setError('No se pudo eliminar el registro.');}}
 const tasks=entries.filter(e=>e.kind==='task');
 const alertCount=entries.filter(e=>e.kind==='medicine'&&e.refill&&e.refill<=new Date(new Date(day+'T12:00:00Z').getTime()+3*86400000).toISOString().slice(0,10)).length;
 const stats=[{icon:CalendarDays,value:tasks.filter(t=>!t.done).length,label:'Cuidados pendientes'},{icon:CheckCheck,value:tasks.filter(t=>t.done).length,label:'Cuidados realizados'},{icon:Users,value:demo?3:(family?.members?.length||0)+1,label:'Personas cuidando'},{icon:Bell,value:alertCount,label:'Alertas de reposición'}];
 return <AppShell demo={demo} active={active} onModule={onModule}>
 <main className="dashboard">
 {demo&&<div className="demo-ribbon"><span><HeartHandshake size={15}/> Conoce cómo puede cuidar tu familia · Datos de ejemplo</span><button onClick={()=>navigate('/login')}>Comenzar →</button></div>}
 {!demo&&families.length>0&&<div className="family-select"><label>Espacio familiar <select value={family?.id} onChange={e=>setFamilyId(e.target.value)}>{families.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label></div>}
 {!demo&&!family ? <section className="onboarding"><HeartHandshake size={45}/><h1>El cuidado comienza en familia.</h1><p>Crea un espacio privado o únete al de un familiar.</p><FamilyManager families={[]} onChange={()=>revalidator.revalidate()}/></section> : <>
 {active===0 ? <>
 <Welcome person={demo?'Elena':family?.person||'tu familia'} demo={demo} onFamily={()=>demo?navigate('/login'):setDialog('family')}/>
 <div className="stat-strip">{stats.map(s=><div key={s.label}><span className="stat-icon"><s.icon size={21}/></span><span><strong>{s.value}</strong><small>{s.label}</small></span></div>)}</div>
 {data.isLoading&&!demo ? <div className="empty-state">Cargando la agenda compartida…</div> : <div className="care-grid"><Agenda entries={entries} demo={demo} onAdd={requestAdd} onDone={e=>void done(e)}/><CareSummary entries={entries} day={day} onModule={onModule} onDone={e=>void done(e)}/></div>}
 </> : <CareModules module={active} entries={entries} onAdd={requestAdd} onDone={e=>void done(e)} onRemove={e=>void remove(e)} day={day} demo={demo}/>}
 </>}
 {Boolean(error||data.error)&&<p role="alert" className="error-message">{error||'No se pudo cargar la información.'} <button onClick={()=>{setError('');void data.reload();}}>Reintentar</button></p>}
 </main>
 <Dialog open={Boolean(dialog)} onOpenChange={open=>{if(!open)setDialog('');}}><DialogContent className="care-dialog"><DialogTitle>{dialog==='family'?'Tu red de cuidados':'Compartir un cuidado'}</DialogTitle><DialogDescription>La información estará disponible solo para tu grupo familiar.</DialogDescription>
 {dialog==='family' ? <FamilyManager families={families} onChange={()=>{setDialog('');revalidator.revalidate();}}/> : family&&<CareEntryForm kind={['task','medicine','note','profile'][active]} onSave={async form=>{form.set('family',family.id);await data.create(form);setDialog('');}}/>}
 </DialogContent></Dialog></AppShell>;
}
