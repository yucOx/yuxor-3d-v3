import * as T from 'three'
import {SHOTS} from './story'
import {card,hit} from './cards'
import {truck,gun,fence} from './props3'
import {farm} from './farm'
const {sin,cos,abs,PI}=Math
export const loadKit=async()=>({})
export class World{
 root=new T.Group()
 land=farm(this.root)
 people=[card(true),card(true),card(true)]
 birds=Array.from({length:6},(_,j)=>card(false,j>0))
 flock=Array.from({length:36},(_,k)=>this.birds[1+k%4].mesh.clone())
 car=truck();fence=fence();guns=[gun(),gun()]
 flare=new T.Mesh(new T.IcosahedronGeometry(.17),new T.MeshBasicMaterial({color:new T.Color(8,3,.5)}))
 dust=Array.from({length:15},()=>new T.Mesh(new T.DodecahedronGeometry(1),new T.MeshBasicMaterial({color:0xffdea4,transparent:true,opacity:.43,depthWrite:false})))
 active=new T.Group()
 constructor(kit:any){
 this.root.add(this.active);this.active.add(this.car,this.fence,...this.guns,this.flare,...this.flock,...this.people.map(x=>x.mesh),this.birds[0].mesh,this.birds[5].mesh,...this.dust)
 this.dust.forEach(m=>m.layers.set(3))
 }
 update(id:number,f:number,c:T.PerspectiveCamera,scene:T.Scene){
 let q=SHOTS[id-1],n=f-q.a,t=f/30,u=n/30,p=n/(q.b-q.a),v=hit(p)
 const X=id===11?u*3:id===12?9.8+u*3:id===2?hit((u-1.6)/3.2)*7:0
 this.land(t,X,id)
 scene.fog=new T.Fog(0xffe6bf,17,54)
 c.layers.enable(3)
 this.active.children.forEach(m=>m.visible=false)
 const put=(m:T.Object3D,x:number,z:number,y=0,s=1,d=1)=>{
 m.visible=true;m.position.set(X+x,y,z);m.scale.set(s*d,s,s);m.rotation.set(0,0,0);return m}
 const person=(k:number,x:number,z:number,a:any,b:any,at:number,pose:string,y=0,s=2.14,farmer=false)=>{
 const h=this.people[k];h.person(n,farmer,a,b,at,pose,k+1);return put(h.mesh,x,z,y,s)}
 const bird=(x:number,z:number,run=0,d=1,s=2.05,eat=0,y=0)=>{
 this.birds[0].draw(t,run,eat);return put(this.birds[0].mesh,x,z,y,s,d)}
 const flock=(split:number,dir=0,z=-1.1)=>{
 for(let j=1;j<=4;j++)this.birds[j].draw(t+j*.31,1,0)
 this.flock.forEach((m,j)=>{const d=dir||(j%2?1:-1)
 let x=(j%7-3)*1.12+sin(j*574)*.34
 if(dir)x=((j%8*1.35+u*2.7)%10.8-5.4)*d
 else x=(.48+abs(x)*.94+split*(3+j%3))*d
 put(m,x,z-Math.floor(j/7)*.7+sin(j)*.25,0,1.48+.17*sin(j*77),d)})}
 const fire=(x:number,y:number,z:number)=>{let b=put(this.flare,x,z,y);b.scale.set(1.7,.74,.72);b.rotation.z=sin(f)*.27}
 let width=3,cy=1.05,high=.48,angle=.1,focus=0,cx=0,roll=0
 switch(id){
 case 1:
 width=2.61+hit((u-1.05)/1.2)*1.1;cy=1.12;angle=-.21+.46*v
 bird(-.31,.14,0,1,2.25);person(0,.71,-.51,'determined','shock',56,'point')
 put(this.guns[0],.72,-.31,.82,.83,-1)
 break
 case 2:
 width=2.59+.66*v;angle=.25-.5*v;high=.28;bird(-.24+.18*sin(u*2),0,hit((u-1.48)*3),1,2.36);break
 case 3:
 width=3.2+v*3.1;cy=1.15;high=.42+v*3.5;angle=-.27+v*.49
 person(0,-.66,1.13,'smile','terror',98,'shrug',0,2.1,true)
 flock(0,1,-.28);break
 case 4:
 width=3.68;high=1.1;cy=.89;angle=.25-v*.49
 put(this.fence,0,-.38).rotation.x=-.19*hit((u-1.5)*5)
 bird(-1.25+u*.536,-.73+hit((u-1.14)*1.26)*1.41,1,1,1.95,0,.33*sin(PI*hit((u-1.19)*1.7)))
 this.birds[5].draw(t,0,0,true);put(this.birds[5].mesh,-2.8+u*.89,.93,.1+.25*abs(sin(t*8)),1.44);break
 case 5:
 width=4.55-.55*v;high=.83;angle=-.2+.34*v
 person(0,-1.14,.18,'worried','yell',22,'palm',0,1.95,true)
 for(let j=0;j<2;j++){let x=.06+j*1.14;person(j+1,x,-j*.84,'stern','smug',49+j*8,'hip');put(this.guns[j],x+.21,.4-j*.84,.84,.83).rotation.z=.15+.68*hit((u-1.6)*3)}break
 case 6:
 width=4.7+v*1.3;cy=1;high=2.48+1.64*v;angle=.17-.36*v
 flock(hit((u-2.85)/2.55),0,.1)
 person(0,-1.02,1.47,'determined','alarmed',112,'point')
 put(this.guns[0],-.59,1.62,.82).rotation.y=sin(u*3)*.65;break
 case 7:
 width=1.82-.24*v;cy=1.29;high=.02;angle=.22-.43*v;roll=.08*sin(u*4)
 person(0,-.06,0,'puzzled','overwhelmed',16,'shrug');break
 case 8:case 9:
 width=id==8?4.65-v:5.2-v;high=id==8?1.46:2.8;angle=id==8?-.35+.23*v:.18;cy=.87
 person(0,-1.04,.98,'plotting','determined',36,'point',-.22)
 put(this.guns[0],-.63,1.12,.62)
 if(id==9){flock(0,-1,-2.34);if(n>=60&&n<88&&n%5<3)fire(.34,.62,1.12)}
 else bird(2.5-u*.49,-2.52,1,-1,1.82)
 break
 case 10:
 width=2.36+.84*v;cy=1.09;high=.09;angle=-.2+.32*v
 person(0,-.51,0,'angry','shock',24,'shrug')
 put(this.guns[0],-.03,.23,.74).rotation.z=-.23*hit((u-.83)*3)
 if(n>24)flock(0,1,-1.64);break
 case 11:case 12:case 13:{
 let bounce=id===12?.34*abs(sin(u*6)):.024*sin(t*16),x=id===13?-.41-u*1.69:-1.07
 width=id===13?6.3-3.1*v:id===11?6.83-.75*v:6.62;cy=1.09;high=id===11?1.12:.53;angle=id===13?.11:.32-.31*v
 let d=id===13?-1:1,tilt=id===12?.105*sin(u*12):0
 let car=put(this.car,x,0,bounce,1,d);car.rotation.z=tilt*d
 for(let j=0;j<4;j++)car.getObjectByName('wheel'+j)!.rotation.z=-t*7.7
 for(let k=0;k<2;k++){
 let a=k?.51:-1.36,b=k?.72:.78
 let h=person(k,x+d*(a*cos(tilt)-b*sin(tilt)),k?.56:.41,'determined',id===12?'terror':'angry',25,'point',0,k?1.35:1.9)
 h.position.y=bounce+b*cos(tilt)+a*sin(tilt);h.rotation.z=tilt*d}
 if(id===13){person(2,.61,1,'angry','cry',58,'shrug',0,2,true);cx=.47*v}
 else bird(1.53+.1*sin(t*4),.23,1,1,2.21)
 this.dust.forEach((m,k)=>{let a=(t*1.9+k*.137)%1;put(m,x-d*(1.41+a*1.55),.87,.14+a*(.5+.28*sin(k)),.13+.22*a);m.material.opacity=.54*(1-a)})
 break}
 case 14:case 15:
 width=id==14?2.38:3.14-.52*v;angle=.12-.25*v;cy=id===14?1.24:1.04-.16*v;high=.31
 if(id===15&&u<3.6)put(this.car,-u*2.3,-2.75,0,.78,-1)
 bird(-.22,0,0,1,2.15,id===15?hit((u-2.93)*2)*(.81+.09*sin(t*10)):0);break
 }
 let target=new T.Vector3(X+cx,cy,focus)
 c.fov=39;c.near=.12;c.far=240
 let dist=width*.88889/Math.tan(c.fov*PI/360)*(1-.055*v)
 c.position.set(X+cx+sin(angle)*dist,cy+high,focus+cos(angle)*dist)
 c.lookAt(target);c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld()
 for(let m of [...this.people.map(h=>h.mesh),this.birds[0].mesh,...this.flock])if(m.visible)m.rotation.y=angle
 return target
 }
}
