import * as T from 'three'
import lewis from './models/lewis.json'

const ink=0x282c3a, iron=0x555f70, trim=0xe7b867, green=0x8e9751, dark=0x505c40, wood=0xb46c39, cedar=0x814528
const palette:Record<string,number>={primary:0x465269,secondary:0x6a7887,trim:ink,walnut:0xad592e,brass:trim}
function group(name:string){
  const g=new T.Group(); g.name=name; return g
}
function mesh(g:T.Group, geo:T.BufferGeometry, color:number,x:number,y:number,z:number){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.75,flatShading:true}))
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m
}
const box=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)
function drum(g:T.Group,c:number,x:number,y:number,z:number,r:number,h:number,axis='z',sides=16){
  const m=mesh(g,new T.CylinderGeometry(r,r,h,sides),c,x,y,z)
  if(axis==='z')m.rotation.x=Math.PI/2
  if(axis==='x')m.rotation.z=Math.PI/2
  return m
}
function beam(g:T.Group,c:number,a:number[],b:number[],w:number,d=w){
  const start=new T.Vector3().fromArray(a),end=new T.Vector3().fromArray(b)
  const center=start.clone().lerp(end,.5)
  const m=box(g,c,center.x,center.y,center.z,w,start.distanceTo(end),d)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
  return m
}
export function gun(){
  const g=group('gun')
  for(const p of lewis){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(p.positions,3))
    geometry.setIndex(p.indices)
    geometry.scale(p.scale[0],p.scale[1],p.scale[2])
    geometry.applyQuaternion(new T.Quaternion().fromArray(p.rotation).normalize())
    geometry.translate(p.offset[0],p.offset[1],p.offset[2])
    geometry.computeVertexNormals()
    mesh(g,geometry,palette[p.role],0,-.22,0).name=p.name
  }
  return g
}
export function truck(){
  const g=group('truck')
  box(g,ink,0,.47,0,3.98,.22,1.19)
  box(g,dark,-1,.658,0,2.1,.16,1.52)
  box(g,green,.51,.938,0,1.02,.66,1.36)
  box(g,dark,.5,1.94,0,1.16,.12,1.51)
  box(g,green,.5,1.995,0,1.1,.035,1.46)
  box(g,green,1.43,.884,0,.93,.67,1.12)
  box(g,dark,1.94,.88,0,.13,.74,1.15)
  box(g,ink,2.012,.885,0,.025,.61,1.01)
  for(let i=-5;i<=5;i++)box(g,iron,2.03,.878,i*.09,.03,.565,.025)
  drum(g,trim,2.05,1.14,0,.054,.03,'x')
  box(g,iron,2,.435,0,.2,.13,1.65)
  box(g,iron,-2.015,.435,0,.17,.13,1.54)
  for(let i=0;i<3;i++)box(g,i===1?0x9e873f:0xb39d54,-2.012,.813+i*.134,0,.076,.124,1.49)
  let n=0
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(g,i===1?0x9e873f:0xb39d54,-1,.813+i*.134,s*.72,1.99,.124,.08)
    for(const x of [-1.96,-1,-.05]){
      box(g,dark,x,.933,s*.771,.1,.497,.055)
      for(const y of [.8,1.075])drum(g,trim,x,y,s*.81,.021,.022,'z',8)
    }
    box(g,dark,.07,1.58,s*.638,.11,.67,.085)
    beam(g,dark,[.98,1.235,s*.638],[.89,1.905,s*.638],.094)
    box(g,iron,.43,.48,s*.752,1.04,.083,.32)
    box(g,dark,.49,1.212,s*.69,.92,.05,.025)
    box(g,ink,.253,1.09,s*.702,.18,.04,.05)
    for(let i=0;i<6;i++)box(g,dark,1.14+i*.095,1.062,s*.565,.04,.191,.02).rotation.z=-.11
    drum(g,ink,1.889,1.016,s*.635,.136,.19,'x')
    drum(g,trim,1.992,1.016,s*.635,.125,.043,'x')
    drum(g,0xffedb5,2.016,1.016,s*.635,.095,.03,'x')
    drum(g,0xaf3329,-2.056,.682,s*.61,.065,.063,'x')
    for(const x of [-1.33,1.38]){
      box(g,dark,x,.871,s*.707,.64,.088,.36)
      for(const sign of [-1,1])box(g,dark,x+sign*.423,.747,s*.707,.339,.08,.36).rotation.z=-sign*.81
      const wheel=group('wheel'+n++)
      wheel.position.set(x,.39,s*.719);g.add(wheel)
      drum(wheel,ink,0,0,0,.39,.25,'z',20)
      drum(wheel,iron,0,0,s*.128,.26,.043)
      drum(wheel,green,0,0,s*.155,.209,.04)
      drum(wheel,trim,0,0,s*.18,.087,.06)
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3
        drum(wheel,ink,.15*Math.cos(a),.15*Math.sin(a),s*.177,.021,.025,'z',6)
      }
    }
  }
  box(g,dark,.04,1.575,0,.07,.63,1.28)
  box(g,0x93c5c6,.943,1.58,0,.03,.64,1.24).rotation.z=.134
  box(g,dark,.97,1.58,0,.053,.64,.043).rotation.z=.134
  box(g,cedar,.35,1.291,0,.4,.1,1.143)
  const lewis=gun();lewis.position.set(-1.05,1.65,.67)
  g.add(lewis)
  drum(g,iron,-1.05,1.363,.67,.046,.483,'y')
  box(g,iron,-1.05,1.163,.67,.39,.05,.21)
  return g
}
export function mill(){
  const g=group('mill')
  for(const s of [-1,1])for(const q of [-1,1]){
    beam(g,cedar,[s*.62,0,q*.62],[s*.14,3.35,q*.14],.09)
    for(let i=0;i<3;i++){
      const a=.62-.143*i,b=a-.143
      beam(g,wood,[s*a,i+.08,q*a],[-s*b,i+1,q*b],.042)
      beam(g,wood,[s*a,i+.08,q*a],[s*b,i+1,-q*b],.042)
    }
  }
  box(g,cedar,0,3.08,0,.69,.14,.62)
  drum(g,iron,0,3.35,0,.125,.95)
  beam(g,iron,[0,3.35,-.3],[1.75,3.49,-.3],.09)
  box(g,0xb74c37,1.69,3.49,-.3,.73,.67,.085).rotation.z=.08
  const rotor=group('rotor');rotor.position.set(0,3.35,.49);g.add(rotor)
  for(let i=0;i<14;i++){
    const blade=group('blade');rotor.add(blade);blade.rotation.z=i*Math.PI/7
    box(blade,iron,0,.434,0,.046,.868,.044)
    box(blade,i%2?0xd4d7c7:0xadbabe,0,.96,0,.232,.804,.048).rotation.y=.43
    box(blade,0xb74c37,0,1.31,0,.239,.116,.054).rotation.y=.43
  }
  drum(rotor,ink,0,0,0,.226,.173)
  drum(rotor,trim,0,0,.11,.16,.13)
  return g
}
export function fence(){
  const g=group('fence')
  for(const x of [-1.913,1.913]){
    box(g,cedar,x,.55,0,.171,1.1,.18)
    box(g,wood,x,1.09,0,.172,.03,.181)
    for(const y of [.416,.886])drum(g,iron,x,y,.169,.028,.052,'z',8)
  }
  for(const s of [-1,1]){
    beam(g,wood,[s*1.98,.894,.133],[s*.49,s===1?.423:.677,.133],.145,.078)
    beam(g,wood,[s*1.98,.404,.133],[s*.37,.084,.133],.145,.078)
    beam(g,0xefbc73,[s*.57,s===1?.439:.689,.133],[s*.323,s===1?.457:.658,.133],.044,.053)
  }
  box(g,wood,.014,.08,.56,1.094,.139,.11).rotation.y=-.634
  return g
}
