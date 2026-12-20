import {flood} from './flood'
import * as T from 'three'
import {buildShip} from '../../../props/ship'
import {Pen,bodyFront,bodySide,type Outfit,type ExprIn,type FrontOpts,type SideOpts} from './toon'
import b from './times.json'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const loadKit=async()=>({})
const {sin,cos,PI}=Math,V=T.Vector3,cl=(x:number)=>Math.min(1,Math.max(0,x)),ease=(x:number)=>cl(x)**2*(3-2*cl(x))
function sailor(i:number){
 let c=document.createElement('canvas');c.width=400;c.height=500
 const g=c.getContext('2d')!,tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 let m=new T.Mesh(new T.PlaneGeometry(1.84,2.3).translate(0,1.05,0),new T.MeshBasicMaterial({map:tex,alphaTest:.47,side:T.DoubleSide}))
 let boss=i>=30
 const o={jacket:boss?i==30?'#194378':'#a32a25':['#46a7a4','#db4a31','#f3ac35','#4c7dad','#f2dbc0'][i%5],boots:'#281725',pants:'#343044',hat:boss?'tricorn':i%3?'cap':null,cap:'#b12f22',buttons:'#fcd456',belt:'#613020',scarf:boss?'#ffe098':'#fdf1da',moustache:boss?'#73391e':null,beard:i==31?'#66341c':null} as Outfit
 m.userData.draw=(t:number,run:boolean,face:ExprIn,lean:number,arm:FrontOpts['arm'])=>{
 g.setTransform(.48,0,0,.48,56,4);g.clearRect(-120,-10,860,1060)
 let opts:FrontOpts&SideOpts={mode:run?'march':'stand',phase:t*1.85+i*.21,expr:face,blink:sin(4*t+i)>.993,seed:i+1,lean,headTilt:sin(5*t+i)*5,arm,look:sin(3*t),armK:.86+.14*cos(t*7)}
 ;(run?bodySide:bodyFront)(new Pen(g),o,opts);tex.needsUpdate=true
 };return m
}
export class World{
 room=flood();root=new T.Group();ship=buildShip();crew=Array.from({length:32},(_,i)=>sailor(i));foam:(T.Mesh<T.SphereGeometry,T.MeshBasicMaterial>)[]=[];smoke:(T.Mesh<T.IcosahedronGeometry,T.MeshLambertMaterial>)[]=[];sea;spray;sun;court=new T.Group();sky;port=new T.Group()
 constructor(kit:{}){
 const R=this.root;R.add(this.room);R.add(this.ship,this.port,new T.HemisphereLight(0xfff6df,0xffc09e,1.82))
 this.sun=new T.DirectionalLight(0xffedc4,2.05);this.sun.position.set(-25,40,22);R.add(this.sun)
 this.sky=new T.Mesh(new T.SphereGeometry(570,40,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 n=normalize(v);gl_FragColor=vec4(mix(vec3(1.,.79,.52),vec3(.055,.4,.82),smoothstep(-.06,.53,n.y))+vec3(3.,2.,.9)*pow(max(0.,dot(n,normalize(vec3(-.5,.36,-1.)))),170.),1.);}`}))
 R.add(this.sky)
 let geo=new T.PlaneGeometry(480,480,250,250).rotateX(-PI/2)
 this.sea=new T.Mesh(geo,new T.MeshPhongMaterial({color:0x097a90,specular:0x96edff,shininess:27,flatShading:true}));R.add(this.sea)
 let batches:Record<number,T.BufferGeometry[]>={}
 function part(col:number,x:number,y:number,z:number,w:number,h:number,d:number,kind:number=0){
 let a=kind===1?new T.ConeGeometry(.72,1,4).rotateY(PI/4):kind===2?new T.SphereGeometry(.5,10,7):new T.BoxGeometry()
 ;(batches[col]??=[]).push(a.scale(w,h,d).translate(x,y,z))}
 for(let j=0;j<68;j++){
 let x=j*6-204,h=6+5*sin(j*79)**2,z=-61-4*cos(j)
 part(0x65524b,x,0,-65,6,3,22)
 part([0xce6640,0xf2bc73,0xa64032,0xffffba][j%4],x,h/2,z,5.9,h,8)
 part(j%4?0x923934:0x214760,x,h+2,z,6.6,4,9,1)
 for(let k=0;k<3;k++)for(let r=0;r<3;r++)part(0x273546,x-1.8+k*1.8,2.3+r*2,z+4.05,.8,1.25,.25)
 if(j%9===0){part(0xe4b878,x,9,-70,8,18,8);part(0x235661,x,26,-70,9,16,9,1)}
 for(let k=0;k<4;k++)part(0xfff9ec,x+k*5,25+sin(j)*12+k*1.5,-110,28,5+k,8,2)
 }
 for(let [col,gs] of Object.entries(batches))this.port.add(new T.Mesh(mergeGeometries(gs),new T.MeshLambertMaterial({color:+col})))
 for(let i=0;i<320;i++){
 let m=new T.Mesh(new T.SphereGeometry(1,5,3),new T.MeshBasicMaterial({color:i%3?0x92e4e6:0xc2ffff}));this.foam.push(m)}
 for(let i=0;i<42;i++){
 const a=sailor(i%24);a.position.set(i*1.17-24,1.55,-53);a.scale.setScalar(1.35);a.userData.draw(i,false,'grin',0,'up');this.port.add(a)
 }
 this.spray=new T.InstancedMesh(this.foam[0].geometry,new T.MeshBasicMaterial(),320)
 for(let i=0;i<320;i++)this.spray.setColorAt(i,this.foam[i].material.color)
 this.spray.frustumCulled=false;R.add(this.spray)
 this.ship.add(this.court)
 const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{let m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));m.position.set(x,y,z);this.court.add(m)}
 wall(4,8,-.25,10,6,.2,0x552f29)
 for(let j=0;j<20;j++){wall(j*.5,8,0,.45,6,.16,0x803e26);wall(j*.5,8.5,.1,.36,2.5,.08,0x492229)}
 for(let y of [6.45,7,9])wall(4,y,.2,10,.12,.15,0xc88937)
 for(let x of [1.9,6.1]){wall(x,8.3,.28,.97,2.6,.2,0xffcb70);wall(x,8.3,.4,.06,2.6,.1,0x412123);wall(x,8.3,.4,1,.1,.1,0x412123)}
 wall(4,6.55,3,.0+5,1,.6,0x6a2b1d);wall(4,7.05,3,5.2,.09,.75,0xe5ae5d)
 this.crew.forEach(m=>{this.ship.add(m);let sh=new T.Mesh(new T.CircleGeometry(.46,16).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x552422,transparent:true,opacity:.43}));this.ship.add(sh);m.userData.shadow=sh})
 for(let i=0;i<52;i++){let m=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:i%2?0xffeed9:0xe6dbcf,transparent:true}));this.ship.add(m);this.smoke.push(m)}
 }
 update(id:number,f:number,cam:T.PerspectiveCamera,scene:T.Scene){
 let t=f/30,k=b.findLastIndex(x=>x<=t),u=(t-b[k])/(b[k+1]-b[k]),S=this.ship
 this.room.visible=k===19;this.room.userData.step(t,u);let act=k<9||k>=22,run=k<2||k>=4&&k<=7
 let phase=(t-b[4])*2.05
 let roll=act?(run?(.13+.065*sin(t))*sin(phase-.4):.024*sin(t*2)):.016*sin(t*2)+.18*(ease((t-b[14])/1.3)-ease((t-b[15]+.4)/1.1))+.29*ease((t-b[16])/2)+.21*ease((t-b[18])/2)+.46*ease((t-b[19])/4)
 S.rotation.x=roll;S.position.y=.1*sin(t*2)-(!act?1.1*ease((t-b[19])/2.7)+29*ease((t-b[20])/4.3):0)
 S.userData.sails.forEach((s:T.Group,i:number)=>{s.scale.y=act?.05:.06+.94*ease((t-b[10]+.3-i*.19)/1.3);s.scale.x=.65+.26*sin(t*3+i)})
 let sea=this.sea.geometry,att=sea.attributes.position
 for(let j=0;j<att.count;j++)att.setY(j,.115*sin(att.getX(j)*1.6+t*2)+.115*cos(att.getZ(j)*1.2-t*2.7+att.getX(j)))
 att.needsUpdate=true
 this.foam.forEach((m,i)=>{m.position.set(45*sin(i*7)+sin(t+i),.13+.09*sin(i+t*2),38*cos(i*33)+.45*sin(t+i));m.scale.set(.55+.4*sin(i+t*2),.027,.1)})
 this.smoke.forEach((m,i)=>{let a=t-b[11]-1.32-(i%13)*.019;m.visible=a>0&&a<1.6;m.position.set(i%13*3-18+sin(i)*a,1.6+(i%2)*2.5+a*(2+sin(i)),6.6+a*(3+cos(i)));m.scale.setScalar(.38+Math.max(a,0)*1.2);m.material.opacity=cl(1.6-a);m.material.emissive.setRGB(9,3,.3).multiplyScalar(cl(1-a*2.35))})
 if(k===20||k===21){
 this.foam.slice(0,170).forEach((m,i)=>{const a=(t*1.2+i*.133)%1;m.position.set(18*Math.sin(i*12)+a,.18+.14*sin(a*PI),S.position.y< -17?25+4*cos(i):12+11*cos(i));m.scale.set((1-a)*.86,.13,.32)})
 }
 if(k===18){
 this.foam.slice(0,100).forEach((m,i)=>{const a=(t*1.6+i*.133)%1;m.position.set(12+sin(i)*a,.11+sin(a*PI)*(.08+.12*cos(i)**2),6.25+a*(1+sin(i)));m.scale.set(.16*(1-a),.045,.085)})
 }
 this.foam.forEach((m,i)=>{m.updateMatrix();this.spray.setMatrixAt(i,m.matrix)});this.spray.instanceMatrix.needsUpdate=true
 let eye:[number,number,number]=[44,19,65],look:[number,number,number]=[2,14,0],deck=false
 switch(k){
 case 0:eye=[24-8*u,12,32-9*u];look=[4,7,0];break
 case 1:case 4:case 5:eye=[10.7,15+u,2.42*sin(phase-.13)];look=[4.5,6.45,2.42*sin(phase-.13)];break
 case 2:case 9:eye=[-52+9*u,16+6*u,50];look=[-3,14,0];break
 case 3:case 8:case 22:case 23:case 24:deck=true;eye=[4+(k===24?.7:0),7.6,7.1-u*.5-(k===24?1.25:0)];look=[4+(k===24?.7:0),7.22,2];break
 case 6:eye=[10,16,2*sin(phase-.13)];look=[4.5,6.45,1.8*sin(phase-.13)];break
 case 7:case 14:case 15:eye=[43,6,16];look=[4,7,0];break
 case 10:eye=[26,12+u*5,28];look=[5,21+u*3,0];break
 case 11:eye=[12-u*5,3,22];look=[0,3.8,5];break
 case 12:eye=[3,2,11-u];look=[0,1.65,5.7];break
 case 13:eye=[31,22,18-u*5];look=[12,24,0];break
 case 16:eye=[41,6,40];look=[2,12,0];break
 case 17:eye=[-37,14+8*u,29];look=[-12,9,0];break
 case 18:eye=[14-u,1.35,11.4];look=[12,.85,5];break
 case 19:eye=[80.63-u*.44,1.46-u*.52,4.76-u*.37];look=[80,.55,.18];break
 case 20:case 21:eye=[54,16,49];look=[0,7-5*ease((t-b[20])/4),8];break
 }
 this.court.visible=k>=22
 S.updateMatrixWorld(true)
 let point=(a:[number,number,number])=>deck?S.localToWorld(new V(...a)):new V(...a)
 if(k===1||k>=4&&k<=6)deck=true;cam.zoom=1;let target=point(look);cam.position.copy(point(eye));cam.position.y+=.11*sin(t*2);cam.fov=50-2*u;cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 this.crew.forEach((m,i)=>{
 let boss=i>=30,close=deck||k===1||k===4||k===5
 m.visible=boss?deck&&!run&&(k!==24||i===31):(!deck||run)&&k<20
 m.userData.shadow.visible=m.visible;if(!m.visible)return
 let z=run?2.54*sin(phase-i*.009)+(i%3-1)*.84:(i%3-1)*2.2
 m.position.set(boss?3.3+1.4*(i-30):-.65+Math.floor(i/3)*.84,6.035,boss?2:z)
 m.userData.shadow.position.copy(m.position);m.userData.shadow.position.y+=.02
 m.rotation.y=Math.atan2(cam.position.x-m.position.x,cam.position.z-m.position.z)
 if(run&&deck){m.rotation.set(0,PI/2,0);m.rotateX(-.52);m.scale.setScalar(.75)}
 m.scale.x=(run&&cos(phase-i*.009)>0?-1:1)*(deck&&run?.78:1)
 m.scale.y=(run&&deck?.74:1)*(.99+.015*sin(t*6+i))
 let alarm=k===0||k===7||k===8||k>=14&&k<22
 m.userData.draw(t,run,alarm?'shock':k>=22?k===24?'nervous':'stern':k===3?'neutral':i%3===0?'nervous':i%3===1?'neutral':'grin',roll*25+sin(t*3+i)*3,boss?(k>=23?'shrug':i===30?'point':'fold'):alarm?'up':'hips')
 })
 
 this.port.children.slice(-42).forEach((a,i)=>a.rotation.z=.09*sin(t*4+i))
 this.port.position.x=k>=9&&k<22?-(t-b[9])*1.1:0
 scene.fog=new T.FogExp2(0xffdebc,.006);return target
 }
}
