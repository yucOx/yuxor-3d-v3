import * as T from 'three'
export function flood(){
 const room=new T.Group()
 function bar(x:number,y:number,z:number,w:number,h:number,d:number,c:number){
 let m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);room.add(m);return m
 }
 for(let i=0;i<13;i++){
 let y=i*.28-.6
 if(y<.48||y>1.8)bar(0,y,0,8,.27,.25,i%2?0xa35025:0x97411c)
 else for(let j of [-1,1])bar(j*2.37,y,0,3.2,.27,.25,i%2?0x984219:0xac5625)
 bar(i*.36-2.16,-.26,2,.35,.2,6,0xb36532)
 }
 for(let j of [-1,1]){
 bar(.85*j,1.3,.19,.19,3.2,.24,0x672b19)
 for(let y of [.5,1.75])bar(.85*j,y,.34,.12,.12,.08,0xffb436)
 bar(j*1.65,.43,1.35,.18,.43,1.7,0xb43815)
 }
 for(let y of [.41,1.86])bar(0,y,.19,1.7,.14,.27,0xd18c45)
 let tube=new T.Mesh(new T.CylinderGeometry(.24,.17,2.1,14),new T.MeshPhongMaterial({color:0x33303c}));tube.rotation.x=Math.PI/2;tube.position.set(1.47,.85,1.35);room.add(tube)
 bar(0,3.8,0,9,2,.4,0x572713)
 bar(0,2.67,1.9,8,.27,5,0x51251d)
 const flow=new T.PlaneGeometry(1,1,24,24)
 const stream=new T.Mesh(flow,new T.MeshPhongMaterial({color:0x16a8c2,side:T.DoubleSide,specular:0x88ccff,shininess:12}))
 room.add(stream)
 let jets=Array.from({length:36},(_,i)=>{let m=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshPhongMaterial({color:i%4===0?0xc1ffff:i%2?0x29b7c8:0x0789ac,flatShading:true}));room.add(m);return m})
 room.userData.step=(t:number,u:number)=>{
 room.position.set(80,-.5-u*.76,0);room.rotation.z=-.12-u*.15
 let p=flow.attributes.position
 for(let j=0;j<p.count;j++){
 let a=Math.floor(j/25)/24,x=j%25/24-.5
 p.setXYZ(j,x*(1.46+a*.6),.84+u*.58+.052*Math.sin(21*x+t*9-a*15)+.09*Math.sin(11*a-t*10)-.94*a*a,.1+a*(2.5+u))
 }
 p.needsUpdate=true;flow.computeVertexNormals()
 jets.forEach((m,i)=>{
 let a=(t*1.4+i*.357)%1,x=((i%9)-4)*.141
 m.position.set(x*(1+a*.52),.86+u*.58+.14*Math.sin(i+8*t)+.18*a-.82*a*a,.23+a*(1.88+u))
 m.scale.set(.038+a*.06,.047+.04*u,.23+.08*u);m.rotation.x=.65*a
 })
 }
 return room
}
