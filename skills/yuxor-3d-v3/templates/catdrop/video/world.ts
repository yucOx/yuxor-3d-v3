import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {staticFile,getInputProps} from 'remotion'
import {SHOTS,camAt} from './story'
import {card,hit} from './cast'
export type Kit=Record<string,T.Group>
const V=T.Vector3,{sin,cos,PI}=Math
export async function loadKit():Promise<Kit>{
 const kit:Kit={}
 await Promise.all(['crate','plane','hut','trap'].map(async n=>{
 const g=(await new GLTFLoader().loadAsync(staticFile('catdrop/'+n+'.glb'))).scene
 g.traverse(o=>{if(o instanceof T.Mesh){
 const c=o.material.color.clone()
 o.material=new T.MeshToonMaterial({color:c,side:T.DoubleSide})
 }})
 kit[n]=g
 }))
 return kit
}
function put<P extends T.Object3D>(parent:T.Object3D,o:P,x=0,y=0,z=0,s=1){parent.add(o);o.position.set(x,y,z);o.scale.setScalar(s);return o}
const ball=new T.SphereGeometry(1,16,10)
function shape(p:T.Object3D,c:string,x:number,y:number,z:number,a:number,b:number,d:number,geo:T.BufferGeometry=ball){
 const m=put(p,new T.Mesh(geo,new T.MeshToonMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);return m
}
function line(p:T.Object3D,a:T.Vector3,b:T.Vector3,r:number,c:string){
 const o=shape(p,c,0,0,0,r,a.distanceTo(b),r,new T.CylinderGeometry(1,1,1,6))
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())
 return o
}
export class World{
 root=new T.Group();land=put(this.root,new T.Group());air=put(this.root,new T.Group());clouds=put(this.root,new T.Group())
 plane:T.Group;crate:T.Group;trap:T.Group;chute=put(this.root,new T.Group());props:T.Group[]=[]
 cards=Array.from({length:7},()=>card());crowd:T.Mesh[]=[];stalks:T.Group[]=[];shadows:T.Mesh[]=[]
 constructor(kit:Kit){
 const root=this.root
 root.add(new T.HemisphereLight(0xfff9f1,0xffcab9,1.58))
 put(root,new T.DirectionalLight(0xffefcd,2.24),-6,9,5)
 const sky=put(root,new T.Mesh(new T.SphereGeometry(120,32,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=smoothstep(-.46,.44,normalize(v).y);gl_FragColor=vec4(mix(vec3(1.,.86,.52),mix(vec3(.29,.83,1.),vec3(.025,.31,.71),h),smoothstep(-.5,-.05,normalize(v).y)),1.);}' })));sky.layers.set(3)
 for(let i=0;i<42;i++){
 const x=(i%7-3)*7,y=Math.floor(i/7)*5-13,z=-12-(i%3)*6
 for(let j=-2;j<=2;j++){
 const m=shape(this.clouds,'#fff9f3',x+1.6*j+sin(i)*3,y+1.5*sin(7*i),z,2.25,2.1-.64*Math.abs(j),1.9);m.layers.set(3)
 }}
 this.plane=put(root,kit.plane.clone())
 for(let h of [-1,1]){
 const p=put(this.plane,new T.Group(),3.45*h,1.65,4.2)
 const part=this.plane.getObjectByName(h<0?'plane_prop_l':'plane_prop_r')
 if(part){p.attach(part);this.props.push(p)}
 }
 this.crate=put(root,kit.crate.clone());this.trap=put(root,kit.trap.clone())
 for(let i=0;i<16;i++){
 const a=i*PI/8
 const m=shape(this.chute,i%2?'#fff5cd':'#ed3929',0,2.2,0,1.22,1.08,1.22,new T.SphereGeometry(1,6,14,a,PI/8,0,PI/2))
 if(i%2)m.material.emissive.setRGB(1.02,.76,.35)
 if(i%2===0)line(this.chute,new V(-1.21*cos(a),2.2,1.21*sin(a)),new V(-.53*Math.sign(cos(a)),.75,.39*Math.sign(sin(a))),.009,'#553c32')
 }
 const l=this.land
 shape(l,'#d7ad59',0,-.12,-6,38,.22,31,new T.BoxGeometry())
 for(let i=-6;i<=6;i++){
 shape(l,'#478e89',i*4,-1,-18,6,5+3*cos(i*2),6)
 if(i%2===0)put(l,kit.hut.clone(),i*2.7+1.2,0,-8+sin(i)).rotation.y=i*.15+.21
 const x=i*2.6+.7,z=-5.4+sin(i*4),h=4+sin(i*7)
 line(l,new V(x,0,z),new V(x+.45,h,z),.14,'#885132')
 for(let j=0;j<8;j++){
 const a=j*PI/4
 const m=shape(l,j%2?'#298449':'#82bd39',x+.45+cos(a),h+.22*cos(j*4),z+sin(a),1.66,.19,.53);m.rotation.order='YXZ';m.rotation.y=-a;m.rotateZ(-.32+.25*sin(j))
 }
 }
 for(let i=0;i<145;i++){
 let x=sin(i*412)*7,z=cos(i*112)*5-2
 if(Math.abs(x)<1.32&&z>-1.2){shape(l,'#be8d47',x,.006,z,.09,.009,.05).layers.set(3);continue}
 shape(l,i%2?'#86b334':'#a9be39',x,.05,z,.57,.17,.4).layers.set(3)
 }
 for(let i=0;i<42;i++){
 const x=(i%14-6.5)*.39,z=-1.52-Math.floor(i/14)*.45
 const p=put(l,new T.Group(),x,0,z,.8+.19*sin(i*8));this.stalks.push(p)
 const stalk=shape(p,'#639529',0,.56,0,.033,.58,.033);stalk.layers.set(3)
 for(let h of [-1,1])shape(p,'#92c333',h*.14,.55+h*.17,0,.073,.44,.04).rotation.z=-h*.45
 shape(p,'#ffb928',.063,1.16,0,.095,.34,.075).rotation.z=-.33
 }
 for(const c of this.cards)root.add(c.mesh)
 for(let i=0;i<4;i++){const m=shape(l,'#855124',0,.012,0,.5,.012,.22);m.layers.set(3);this.shadows.push(m)}
 for(let i=0;i<36;i++){const o=this.cards[i%4].mesh.clone();root.add(o);this.crowd.push(o)}
 }
 update(id:number,f:number,cam:T.PerspectiveCamera,scene:T.Scene){
 const q=SHOTS[id-1],k=q.key,t=f/60,u=(f-q.a)/(q.b-q.a),b=sin(t*3),s=(f-q.a)/60
 const on=(names:string)=>names.split(' ').includes(k)
 const field=on('valley farm grow pest bite ask box trap chase land story news')
 this.land.visible=field
 this.clouds.visible=!on('final wink')
 scene.fog=new T.FogExp2(field?0xffefb9:0xb8edff,field?.023:.012)
 this.clouds.position.set(1.7*sin(t*.71),field?1:on('drop peek')?-3+5*u:1.55*sin(t*1.35),0)
 for(const x of [...this.cards.map(c=>c.mesh),...this.shadows,...this.crowd,this.plane,this.crate,this.trap,this.chute])x.visible=false

 const actor=(i:number,kind:string,x:number,y:number,z:number,size:number,j=0)=>{
 const c=this.cards[i];c.draw(kind,t+i*.17,k,u,j);const m=c.mesh;m.visible=true;m.position.set(x,y,z);m.scale.setScalar(size)
 if(field&&i<4&&kind!=='paper'&&kind!=='head'){const sh=this.shadows[i];sh.visible=true;sh.position.set(x,.016,z);sh.scale.set(.23*size,.016,.105*size)}
 return m}
 const crate=(x:number,y:number,z:number,rope:boolean)=>{
 this.chute.scale.setScalar(1);this.crate.visible=true;this.crate.position.set(x,y,z);this.crate.rotation.z=.046*b
 if(rope){this.chute.visible=true;this.chute.position.set(x,y,z);this.chute.rotation.z=.046*b;if(k==="land"&&f>=3062){this.chute.scale.y=1-.18*hit((f-3062)/60);this.chute.rotation.z+=.24*hit((f-3062)/60)}}
 actor(0,'head',x-.025*b,y+.484+.013*b,z+.448,.673)}
 if(on('jet fly')||id===1||id===22){
 this.plane.visible=true;this.plane.position.set(-.21+.22*u,-.24+.07*b,0);this.plane.scale.setScalar(.135)
 this.plane.rotation.set(.04*sin(t),k==='jet'?-.87+.43*u:.21-.48*u,.14*sin(t*2))
 if(id===1||id===22){
 const approach=1-(1-u)**2
 this.plane.scale.setScalar(.127+.011*approach)
 this.plane.position.set(-.26+.088*approach,-.07-.38*approach,0)
 this.plane.rotation.set(-.12+.18*u,-.75+.39*approach,.32-.47*approach)
 }
 for(const p of this.props)p.rotation.z=t*25

 }else if(on('drop peek canopy box land')){
 const ground=k==='land',close=k==='peek',box=k==='box'
 const y=ground?Math.max(0,1-(f-q.a)/153)*1.98+.073*Math.max(0,sin((f-3062)*.15))*Number(f>=3062):box?0:.05*b
 const x=-.09+.085*sin(t*2)
 crate(x,y,0,!box&&id>22)
 if(box)this.cards[0].mesh.visible=false


 if(ground){const sh=this.shadows[0];sh.visible=true;sh.position.set(x,.012,0);sh.scale.set(.72,.015,.48)}
 }else if(on('farm grow ask story news valley')){
 const wide=k==='valley',news=k==='news'

 actor(0,'man',wide?-.75:-.17,1.14,0,2.4)
 if(news)actor(1,'paper',-.08,.68,.39,1.29)
 if(wide)actor(1,'man',.82,.97,-.6,2.05)
 }else if(on('pest bite trap chase')){
 const bite=k==='bite',trap=k==='trap',run=k==='chase'


 if(trap){this.trap.visible=true;this.trap.position.set(-.03,0,0);this.trap.rotation.y=.35-.6*u}
 else if(bite){actor(0,'rat',-.126,.36+.014*b,0,.81)}
 else if(run){actor(0,'rat',.28+.15*u,.26+.042*Math.abs(sin(t*15)),0,.54);actor(1,'cat',-.62+.29*u,.5+.073*Math.abs(cos(t*13)),0,.98)}
 else{actor(0,'man',-.47,1.06,-.27,2.22);actor(1,'rat',.28+.18*u,.39+.03*b,.18,.84)}
 }else if(on('dream tiny')){
 actor(0,'cat',-.15,.77+.045*b,0,1.37)
 if(k==='tiny'){this.chute.visible=true;this.chute.scale.setScalar(.55);this.chute.position.set(-.15,.53,-.42)}

 }else{
 const mass=on('rain swarm choir sing')
 if(mass){

 for(let j=0;j<4;j++){actor(j,'head',0,0,0,.75,j);this.cards[j].mesh.visible=false}
 const count=k==='rain'?2:k==='swarm'?6:3
 for(let i=0;i<count*count;i++){
 const o=this.crowd[i],r=Math.floor(i/count),a=1.81/count
 o.material=this.cards[i%4].mesh.material;o.visible=true;o.scale.setScalar(a*1.05);o.position.set(-.15+(i%count-(count-1)/2)*a+.045*sin(i+t*4),.98+(r-(count-1)/2)*a*1.22+.07*cos(t*5+i)-.29*u,-r*.026)
 }
 }else{
 actor(0,'cat',-.129,.72,0,k==='wink'?1.55-.33*hit(s):1.55)
 }}
 if(k==='wink'){
 for(let j=1;j<=4;j++){actor(j,'head',0,0,0,.4,j%4);this.cards[j].mesh.visible=false}
 for(let i=0;i<22;i++){
 const m=this.crowd[i];m.material=this.cards[i%4+1].mesh.material;m.visible=true
 const top=i<12,r=top?Math.floor(i/6):(i-12)%5
 const x=top?-.13+(i%6-2.5)*.303:(i<17?-.89:.63)
 const arrival=hit(s+.009-i*.003)
 m.position.set(x,(top?2.08-r*.31:1.45-r*.308)+.018*sin(t*7+i)+.09*(1-arrival),-.12)
 m.scale.setScalar(.306*Math.max(0,arrival))
 }
 }
 if(k!=="tiny"&&!(k==="land"&&f>=3062))this.chute.scale.setScalar(1)
 for(let i=0;i<this.stalks.length;i++){
 const m=this.stalks[i];m.rotation.z=.085*sin(4*t+i*.38);m.scale.y=(.88+.12*sin(i*8))*(k==='grow'?.17+.95*u:1)
 if(i===6&&k==='bite'){m.position.set(.207,0,.088);m.scale.set(.45,.32-.066*u,.51);m.rotation.z=.08*sin(t*16)}
 else{m.position.set((i%14-6.5)*.39,0,-1.52-Math.floor(i/14)*.45);m.scale.x=m.scale.z=.88}
 }
 const pose=camAt(id,f),target=new V(...pose.look)
 cam.position.set(...pose.pos);cam.lookAt(target);cam.rotateZ(pose.roll);cam.near=.15;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 for(const m of [...this.cards.map(c=>c.mesh),...this.crowd])if(m.visible){m.quaternion.copy(cam.quaternion);m.rotateZ(.023*sin(t*4+m.position.x*8))}
 if(getInputProps().frameCheck){
 this.cards.forEach(({mesh:m},i)=>{
 if(!m.visible)return
 const v=m.position.clone().project(cam)
 const x=(1+v.x)/2,y=(1-v.y)/2
 if(x<.04||x>.84||y<.08||y>.75)console.log('SAFE|'+[f,id,i,'centre',x,y,x,y,y].join('|'))
 })
 }
 return target
 }
}