import * as THREE from 'three';

export function buildShip(){
 const ship=new THREE.Group(), V=THREE.Vector3, dark=0x291822, oak=0xae5428, honey=0xe68c3e, gold=0xffbd3d, red=0xad2520, blue=0x14456b;
 const positions=[], colors=[], m=new THREE.Matrix4(), p=new V(), q=new THREE.Quaternion(), up=new V(0,1,0), c=new THREE.Color();
 const box=new THREE.BoxGeometry().toNonIndexed(), cyl=new THREE.CylinderGeometry(.5,.5,1,10).toNonIndexed(), ball=new THREE.SphereGeometry(.5,8,6).toNonIndexed();
 function stamp(g,col,x,y,z,w,h,d,rot){
   m.compose(new V(x,y,z),rot||new THREE.Quaternion(),new V(w,h,d));c.set(col);
   const a=g.attributes.position;
   for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(m);positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b)}
 }
 function b(...a){stamp(box,...a)}
 function line(col,r,x,y,z,X,Y,Z,g=cyl){
  const v=new V(X-x,Y-y,Z-z),len=v.length(); if(!len)return;
  stamp(g,col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,q.setFromUnitVectors(up,v.normalize()));
 }
 function quad(col,...a){
  c.set(col);for(const j of [0,1,2,2,3,0]){positions.push(...a[j]);colors.push(c.r,c.g,c.b)}
 }
 const w=x=>Math.abs(x)<=12?5.75:x>12?5.75-5.3*((x-12)/12)**2:5.75-1.6*((x+12)/12)**2;
 for(let x=-24;x<24;x++){
  const X=x+1;
  quad(0xd58c4d,[x,6,-w(x)],[x,6,w(x)],[X,6,w(X)],[X,6,-w(X)]);
  b(0x865039,x,6.004,0,.025,.008,2*w(x));
  for(let s of [-1,1]){
   const z=w(x)*s,Z=w(X)*s;
   function band(col,y,Y,a=1,A=1){quad(col,[x,y,z*a],[X,y,Z*a],[X,Y,Z*A],[x,Y,z*A])}
   band(0x61302a,-5,-2,.1,.86);band(0x823521,-2,0,.86,1);
   for(let i=0;i<12;i++) band([oak,0xbd612e,0x984422,0xc96a32][(i+Math.abs(Math.floor(x/5)))%4],i*.5,(i+1)*.5);
   for(let y of [.35,2.7,3.05,5.25,5.85,6.95])line(dark,.2,x,y,z,X,y,Z,box);
   for(let y of [.53,2.87,5.48,7.08])line(gold,.095,x,y,z,X,y,Z,box);
   b(dark,x,6.45,z,.17,1,.17);
   if(x%3===0 && Math.abs(x)<=18)for(let y of [1.6,4.1]){
    const tilt=new THREE.Quaternion().setFromAxisAngle(up,Math.atan((w(x-.5)-w(x+.5))*s));
    b(gold,x,y,z+s*.05,1.56,1.42,.15,tilt);b(dark,x,y,z+s*.11,1.38,1.24,.17,tilt);
    b(red,x,y+.83,z+.52*s,1.5,.16,1.2,tilt);
    line(0x89633e,.61,x,y,z,x,y,z+.7*s);
    line(gold,.69,x,y,z+.54*s,x,y,z+.69*s);
    line(0x180f1a,.44,x,y,z+.69*s,x,y,z+.75*s);
   }
  }
 }
 b(red,-20.5,8,0,7,4.1,8.5); b(red,-22,10.8,0,4,1.9,8);
 b(oak,-23.95,1,0,.2,10,8.3);
 for(let y of [.35,2.7,3.05,5.25,5.85]) b(dark,-24.12,y,0,.21,.16,8.35);
 for(let s of [-1,1]){
  b(gold,-24.25,8.75,4.1*s,.32,6.45,.31);
  quad(red,[-24,11.72,4*s],[-24,14,0],[-24,14,0],[-24,11.72,0]);
  for(let i=0;i<4;i++)stamp(ball,gold,-24.26,13.89-i*.48,i*s,.51,.51,.5);
  for(let y of [1.6,4.1]){b(gold,-24.19,y,2.6*s,.14,1.52,1.4);b(dark,-24.27,y,2.6*s,.08,1.28,1.16)}
 }
 b(0x743121,-24.48,1,0,.91,9,.5);
 stamp(ball,gold,-24.35,11.72,0,.72,3.6,3.4);
 stamp(ball,blue,-24.49,11.72,0,.72,3.0,2.85);
 for(const [y,z] of [[11,0],[12,.6],[12,-.6]]){b(gold,-24.94,y,z,.22,.33,.73);for(let n=-1;n<=1;n++)b(gold,-24.94,y+.22,z+n*.3,.22,.16,.12)}
 for(let i=-1;i<=1;i++)b(gold,-24.04,13.7,i*.59,.28,.8,.29);
 
 for(let y of [6,8,10,11.8]){
  b(gold,-24.12,y,0,.3,.2,8.8);for(let s of [-1,1]) b(gold,-20.5,y,4.27*s,7.4,.22,.24);
 }
 for(let y of [7,9,11])for(let i=-3;i<=3;i++){
  b(gold,-24.16,y,i,.25,1.55,.88);b(blue,-24.32,y,i,.13,1.26,.62);b(gold,-24.42,y,i,.12,1.36,.1);
  if(y!==11||i<0)for(let s of [-1,1]){
   b(gold,-20.5+i,y,4.36*s,.78,1.48,.2);b(blue,-20.5+i,y,4.48*s,.54,1.17,.1);
  }
 }
 for(let s of [-1,1]){
  line(gold,.35,-24,11.8,4*s,-24,14,0);
  line(gold,.35,18,6.3,4*s,29,8,.35*s);
  line(dark,.19,20,3,3*s,29,8,.35*s);
 }
 line(oak,.56,19,6,0,34,11,0);stamp(ball,gold,29,8,0,2,2,1.4);
 const sails=ship.userData.sails=[];
 for(let [x,h] of [[-17,27],[-4,42],[13,36]]){
  line(oak,.64,x,6,0,x,h,0);line(dark,.74,x,6,0,x,h*.59,0);
  stamp(cyl,honey,x,h*.61,0,3.4,.8,3.4);stamp(cyl,dark,x,h*.62,0,3.55,.19,3.55);
  stamp(ball,gold,x,h,0,.86,.86,.86);
  quad(red,[x,h,0],[x-7,h-.8,0],[x-6,h-2,0],[x,h-1.75,0]);
  for(let s of [-1,1])for(let j=-2;j<=2;j++)line(dark,.064,x+j*.9,6.4,s*5,x,h*.61,0);
  for(let s of [-1,1]) for(let y=7.25;y<h*.58;y+=.68){
   const f=(h*.61-y)/(h*.61-6.4);line(dark,.05,x-1.8*f,y,s*5*f,x+1.8*f,y,s*5*f,box)
  }
  if(x===-17){line(oak,.26,-23,14,0,-12,24,0);continue}
  for(let [y,r,H] of [[h*.57,10,h*.57-9],[h*.9,7,h*.26]]){
   line(oak,.44,x-.18*r,y,-.984*r,x+.18*r,y,.984*r);for(let s of [-1,1])line(dark,.07,x+s*.18*r,y,s*.984*r,x,y+3,0);
   const sail=new THREE.Group();sail.position.set(x,y,0);ship.add(sail);sails.push(sail);
   const g=new THREE.PlaneGeometry(1,1,20,12),a=g.attributes.position,cs=[];
   for(let i=0;i<a.count;i++){
    const u=a.getX(i)*2,v=.5-a.getY(i);
    a.setXYZ(i,.22+Math.sin(v*Math.PI)*2.65+(1-u*u)*1.6*v,-H*v+1.25*v*(1-u*u),u*r*(1-v*.09));
    c.set(Math.abs(u)>.99||v===1 ? 0xb38553 : (i%21)%2 ? 0xfff9df : 0xe7d4ae);cs.push(c.r,c.g,c.b)
   }
   g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.computeVertexNormals();
   sail.rotation.y=.18;
   sail.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
 }
 for(let [x,h,X,H] of [[-17,27,-4,24],[-4,42,13,22],[13,36,33,11],[-4,24,13,9],[13,22,33,11]])line(dark,.085,x,h,0,X,H,0);
 for(let s of [-1,1])for(let x of [-12,-10,11,15]){
  stamp(cyl,oak,x,6.47,4*s,.8,.94,.8);for(let y of [6.15,6.75])stamp(cyl,dark,x,y,4*s,.84,.09,.84);
  b(honey,x+1,6.39,4*s,.8,.78,.8)
 }
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
 ship.add(new THREE.Mesh(geom,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true})));return ship;
}
