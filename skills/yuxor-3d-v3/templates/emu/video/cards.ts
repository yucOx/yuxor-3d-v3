import * as T from 'three'
import {Pen,bodyFront,Outfit,Expr} from './toon'
import {rigPose} from './rig'
import {bird} from './bird'
export const hit=(v:number)=>{let x=Math.max(0,Math.min(v,1));return x*x*(3-2*x)}
export function card(human=false,small=false){
 const canvas=document.createElement('canvas'),w=human?680:800,h=human?1040:800
 canvas.width=small?400:w;canvas.height=small?400:h
 const c=canvas.getContext('2d')!,map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const plane=new T.PlaneGeometry(w/h,1);plane.translate(human?0:.19,human?.438:.455,0)
 const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map,alphaTest:.45,side:T.DoubleSide}))
 mesh.layers.set(3);mesh.castShadow=true;mesh.customDepthMaterial=new T.MeshDepthMaterial({map,alphaTest:.45,depthPacking:T.RGBADepthPacking})
 const draw=(t:number,run=0,eat=0,rabbit=false)=>{
 c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h)
 bird(c,t,run,eat,rabbit);map.needsUpdate=true}
 const person=(f:number,farmer:boolean,from:Expr,to:Expr,accent:number,pose:any,seed:number)=>{
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.translate(40,0)
 const o:Outfit={hat:'straw',cap:farmer?undefined:'#b2a065',jacket:farmer?'#d46032':'#87834c',pants:farmer?'#446579':'#64583f',boots:'#442938',buttons:'#e5b34a',belt:'#533632',moustache:seed==2?undefined:'#543028',skin:farmer?'#ffbf90':'#ffdbb9'}
 const q=rigPose(f,o,[{f:0,R:'rest',L:'hip',look:.65,head:-4},{f:accent,lean:to==='shock'?-10:6,R:pose,L:pose==='shrug'?'shrug':'palm',look:farmer?-.8:.92,head:8,sink:14},{f:accent+22,head:-3,look:-.42,lean:-4,sink:0}],[],[[0,from],[accent,to]],seed)
 bodyFront(new Pen(c),o,{...q.fo,mode:'stand',seed,headTilt:(q.fo.headTilt||0)+2*Math.sin(f/9),sink:(q.fo.sink||0)+3*Math.sin(f/6)})
 map.needsUpdate=true}
 return {mesh,draw,person}
}
