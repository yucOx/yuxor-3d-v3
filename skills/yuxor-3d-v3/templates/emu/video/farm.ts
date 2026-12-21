import * as T from 'three'
import {mill} from './props3'
export function farm(root:T.Group){
let seed=38
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const box=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0),round=new T.DodecahedronGeometry(1),pole=new T.CylinderGeometry(.8,1,1,9)
const part=(g:T.BufferGeometry,col:number,x:number,y:number,z:number,a:number,b:number,d:number,no=false)=>{
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,flatShading:true,roughness:.92}))
 m.position.set(x,y,z);m.scale.set(a,b,d);m.receiveShadow=true;m.castShadow=!no;if(no)m.layers.set(3);root.add(m);return m}
const ground=part(box,0xd3985f,0,-.12,0,180,.22,120)
const sky=new T.Mesh(new T.SphereGeometry(130,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float k=smoothstep(-.06,.29,normalize(v).y);gl_FragColor=vec4(mix(vec3(1.,.79,.52),vec3(.055,.41,.92),k),1.);}' }))
sky.layers.set(3);root.add(sky)
for(let j=0;j<20;j++){
 let x=j*7-64
 part(round,j%2?0xa58681:0x9a8b91,x,-1,-31-rand()*12,9,4+rand()*6,9,true)
 for(let k=0;k<3;k++)part(round,0xfff3df,x+k*2,10+rand()*2,-26,2.4,.72+rand()*.46,2,true)
 let z=-11-rand()*10
 part(pole,0x71412f,x,2,z,.24,4,.23).rotation.z=rand()*.32
 for(let k=0;k<4;k++)part(round,[0x658842,0x9baa4b,0x4c7550,0x7d9940][k],x+rand()*3-1.6,3+rand()*1.7,z+rand(),1.7,1.08,1.55)
}
for(const x of [-15,-3.3,12,26]){
 const z=-9;part(box,0xb54635,x,1.25,z,4.2,2.5,3.8)
 for(let d of [-1,1]){
 part(box,0x5a454a,x+d*1.14,3,z,2.67,.2,4.4).rotation.z=-d*.49
 part(box,0xffd498,x+d*.95,1,z+1.94,.11,2,.1)
 part(box,0xffcb82,x,1,z+2.01,.095,2.56,.075).rotation.z=d*.73
 }
 part(box,0x7a3031,x,1,z+1.91,1.85,2,.12)
 part(box,0xffd898,x,2,z+2,2,.12,.08)
 let tri=part(new T.CylinderGeometry(1,1,1,3),0xb94f35,x,2.8,z,2.5,3.79,.89);tri.rotation.x=Math.PI/2
 part(pole,0xabb3b1,x-3,1.9,z-1,1,3.8,1)
 part(new T.ConeGeometry(1,1,14),0x823835,x-3,4.26,z-1,1,1,1)
}
const mills=[2.6,-10,17].map(x=>{let m=mill();m.position.set(x,0,-6.2);root.add(m);return m})
for(let j=-15;j<=20;j++){part(box,0x965132,j*1.9,.55,-4.45,.14,1.1,.13);for(let y of [.38,.85])part(box,0xb9703c,j*1.9,y,-4.5,1.9,.1,.09)}
const instances=(geo:T.BufferGeometry,count:number)=>{
 let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),count);m.layers.set(3);m.receiveShadow=true;root.add(m);return m}
const specs=instances(rock,1800),stalk=instances(pole,4700),grain=instances(rock,4700)
let a=new T.Object3D()
for(let j=0;j<4700;j++){
 let x=rand()*58-25,z=j<3550?-3.52-rand()*7:4.15+rand()*3,y=.34+rand()*.48
 a.position.set(x,y*.5,z);a.scale.set(.021,y,.021);a.rotation.z=(rand()-.5)*.4;a.updateMatrix()
 stalk.setMatrixAt(j,a.matrix);stalk.setColorAt(j,new T.Color(0xad7323))
 a.position.x-=Math.sin(a.rotation.z)*y*.54;a.position.y=y;a.scale.set(.07,.18,.07);a.updateMatrix()
 grain.setMatrixAt(j,a.matrix);grain.setColorAt(j,new T.Color([0xffc33c,0xe69921,0xffdf74][j%3]))
 if(j<1800){a.position.set(x,.002,rand()*8-4);a.scale.set(.028+rand()**3*.36,.004+rand()**5*.052,.025+rand()*.08);a.rotation.z=0;a.updateMatrix();specs.setMatrixAt(j,a.matrix);specs.setColorAt(j,new T.Color([0xb67346,0xe6b77c,0x976543][j%3]))}
}
const sun=new T.DirectionalLight('#fff0d0',2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.2,far:48});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
root.add(sun,sun.target,new T.HemisphereLight('#fff5e0','#dda9aa',1.68))
const lake=part(new T.CylinderGeometry(1,1,1,36),0x55acbc,.6,.015,-.8,2.5,.04,1.36)
const ripples=Array.from({length:12},(_,k)=>part(rock,0xc3f5ea,rand()*3-1,.048,rand()*1.5-1.6,.24,.007,.025,true))
const tuft=new T.Group();root.add(tuft)
for(let j=0;j<15;j++){
 let x=rand()*.48,z=rand()*.32,h=.36+rand()*.28
 for(let m of [part(pole,0xb38224,x,h*.5,z,.01,h,.01,true),part(rock,0xffc443,x,h,z,.047,.128,.045,true)])tuft.add(m)
}
return (t:number,x:number,id:number)=>{
 mills.forEach(m=>{const r=m.getObjectByName('rotor');if(r)r.rotation.z=t*.92})
 sun.position.set(x-6,9,4);sun.target.position.x=x
 sun.color.set(id>=14?'#ffbf7e':'#ffefd6')
 lake.visible=id==8||id==9
 ripples.forEach((v,k)=>{v.visible=lake.visible;v.scale.x=.15+.11*Math.sin(k+t*3)})
 tuft.visible=id===15||id===2;tuft.position.set(id===15?.68:.37,0,-.17)
}
}
