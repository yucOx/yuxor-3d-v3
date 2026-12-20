import plan from '../../../stories/catdrop/shots.json'
export const SHOTS=plan.shots.map(q=>({...q,light:q.a>=2900?'golden' as const:'day' as const}))
export const TOTAL=3990,FLASH_AT=-10,BLACK_AT=TOTAL,BLACK_FULL=TOTAL+1,FLASHBACK:number[]=[],GOLD_FROM=SHOTS.length-1
export const layersAt=(f:number)=>[{id:SHOTS.find(s=>f>=s.a&&f<s.b)!.id,alpha:1}]
export const dofAt=(f:number)=>({focus:null as null|((f:number)=>[number,number,number]),cInf:12})
export const zoomBlurAt=(f:number)=>.014*Math.max(0,1-f/24)
export const blackoutAt=(f:number)=>0
export const SH=Object.fromEntries(SHOTS.map(q=>[q.key+q.id,q.id]))

export function camAt(id:number,f:number){
 const {sin,cos,PI}=Math
 const q=SHOTS[id-1],k=q.key,t=f/60,u=(f-q.a)/(q.b-q.a),b=sin(t*3),s=(f-q.a)/60
 const on=(names:string)=>names.split(' ').includes(k)
 let view=3.65,cy=.77,cx=0,tilt=.09,angle=.07*sin(t),roll=.018*b
 if(on('jet fly airlift')){
 cy=-.31;view=6.7;tilt=-.12;roll=.08*b
 }else if(on('drop peek canopy box land')){
 const ground=k==='land',close=k==='peek',box=k==='box'
 const y=ground?Math.max(0,1-(f-q.a)/153)*1.98+.073*Math.max(0,sin((f-3062)*.15))*Number(f>=3062):box?0:.05*b
 if(close||box){view=box?2.73:2.26;cy=box?.22:.287;tilt=box?.32:.015;angle=.08*cos(t*2)}
 else{view=ground?5.8:k==='canopy'?5.41:5.78;cy=ground?1.31+.8*y:1.31+.21*(1-u);tilt=ground?.081:.028;roll=.055*b}
 }else if(on('farm grow ask story news valley')){
 const wide=k==='valley',news=k==='news'
 view=wide?8.6:news?4.05:4.36;cy=wide?1.25:.72;tilt=wide?.29:.1;angle=wide?-.28+.37*u:.12*cos(t)
 }else if(on('pest bite trap chase')){
 const bite=k==='bite',trap=k==='trap',run=k==='chase'
 view=trap?.68:bite?(id===13?1.75:2):run?3.82:3.95;cy=trap?.045:bite?.27:run?.42:.65
 tilt=trap?.55:bite?.09:.18
 if(bite){cx=-.005;angle=.029*b}
 }else if(on('dream tiny')){
 view=k==='tiny'?4.16:3.26;cy=k==='tiny'?.97:.56
 }else{
 const mass=on('rain swarm choir sing')
 if(mass){
 view=4.75;cy=.5
 }else{
 view=k==='wink'?4.12:4.02;cy=.68
 }}
 if(on("farm grow story ask news valley pest")){angle+=.38*(u-.5);tilt+=.06*sin(PI*u);view*=1.14-.14*u}
 if(on("jet fly")){angle+=.47*(u-.5);cy+=.31*(u-.5)}
 if(on("dream choir sing chase trap")){roll+=.064*sin(PI*u);angle+=.32*(u-.5)}
 if(id===1||id===22){cy=-.48;view=6.9-.76*u;angle=.09-.27*u;roll=.06*cos(u*PI);tilt=-.08}
 if(k==='wink'||k==='final'){angle=.012*sin(t);tilt=.01;roll=.006*b;view=4.34}
 const dist=view*(1.055-.089*u)/(2*Math.tan(PI/9))
 return {pos:[cx+dist*sin(angle),cy+dist*tilt,dist*cos(angle)] as const,look:[cx,cy,0] as const,roll,fov:40}
}
