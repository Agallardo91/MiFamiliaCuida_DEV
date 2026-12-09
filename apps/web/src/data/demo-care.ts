import type { RecordModel } from 'pocketbase';
export interface CareEntry extends RecordModel { family:string; kind:string; title:string; day:string; time:string; responsible:string; body:string; done:boolean; refill:string; last_taken:string; audio:string; }
export const DEMO_ENTRIES = [
 {id:'demo1',kind:'task',title:'Control con el cardiólogo',day:'2026-12-02',time:'10:30',responsible:'Armando · Hijo',body:'Centro médico · Llevar los últimos exámenes',done:false},
 {id:'demo2',kind:'task',title:'Comprar medicamentos',day:'2026-12-03',time:'09:00',responsible:'Inge · Yerna',body:'Farmacia habitual',done:false},
 {id:'demo3',kind:'task',title:'Una tarde en familia',day:'2026-12-04',time:'16:00',responsible:'Byron · Nieto',body:'Visita y paseo por el parque',done:true},
 {id:'demo4',kind:'task',title:'Retirar resultados de exámenes',day:'2026-12-05',time:'11:00',responsible:'Eduardo · Hijo',body:'Laboratorio',done:false},
 {id:'med1',kind:'medicine',title:'Losartán',time:'08:00',body:'50 mg · 1 comprimido al día, según receta',responsible:'Armando',refill:'2026-12-05',done:true},
 {id:'med2',kind:'medicine',title:'Metformina',time:'13:00',body:'850 mg · Según indicación médica, con el almuerzo',responsible:'Eduardo',refill:'2026-12-20',done:false},
 {id:'note1',kind:'note',title:'Una buena mañana',day:'2026-12-02',time:'09:15',responsible:'Armando',body:'Mamá durmió bien y desayunó con buen ánimo. Salimos a caminar un ratito.',done:false},
 {id:'profile1',kind:'profile',title:'Olga',body:'80 años\nAntecedentes: Demencia senil e hipertensión.\nAlergias: registrar y confirmar con su médico.\nContacto familiar: Armando, hijo.\nMédico tratante: registrar teléfono y dirección.',done:false}
].map(item => ({family:'demo',refill:'',last_taken:'',audio:'',created:'',updated:'',collectionId:'',collectionName:'care_entries',...item})) as CareEntry[];
