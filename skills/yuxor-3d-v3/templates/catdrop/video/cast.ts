import * as T from 'three'
import {Pen,bodyFront,PARENT} from './toon'
const {sin,cos,PI}=Math
export const hit=(s:number)=>s<=0?0:1-Math.exp(-14*s)*cos(19*s)
export function card(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=768
 const g=canvas.getContext('2d')!,map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25}));mesh.layers.set(3)
 function draw(kind:string,t:number,k:string,u:number,j=0){
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,768,768);map.needsUpdate=true
 const ink='#271931',milk='#fff2d6',fur=['#ff9630','#b1afc5','#f5e1c0','#74667a'][j%4],rat=kind==='rat'
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink
 const oval=(x:number,y:number,a:number,b:number,c:string,l=9,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,PI*2);g.fillStyle=c;g.fill();if(l){g.lineWidth=l;g.stroke()}}
 const path=(p:number[],c:string,l=9,fill=false)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(fill){g.closePath();g.fillStyle=c;g.fill()}g.lineWidth=l;g.strokeStyle=fill?ink:c;g.stroke();g.strokeStyle=ink}
 const blink=(t+.43+j*.21)%1.81<.085,run=k==='chase',b=sin(5*t+j),pop=hit(u*2)
 if(kind==='man'){
 g.scale(.75,.75);g.translate(212,0)
 const happy=k==='grow'||k==='story'||(k==='farm'&&t>16),ask=k==='ask'
 bodyFront(new Pen(g),{...PARENT,jacket:'#1e9992',pants:'#3a3559',skin:'#e6a36c',hat:'cap',cap:'#ffbc30'},{
 mode:'stand',blink,expr:happy?(b>0?'grin':'smile'):ask?(b>0?'puzzled':'thinking'):(b>0?'shock':'worried'),arm:ask?'shrug':happy?'up':'point',armRaw:true,armK:pop*.88+.12*b,lean:(happy?-9:13)*pop+4*b,headTilt:6*sin(6*t),look:sin(4*t+.45),sink:6*b,drag:4*cos(5*t),seed:4})
 return}
 if(kind==='paper'){
 g.translate(384,384);g.rotate(-.08+b*.04)
 path([-295,-228,0,-203,290,-242,280,215,0,259,-291,214],'#ffecc5',10,true)
 for(let i=0;i<10;i++)for(let h of [-1,1])path([h*28,-158+i*38,h*(235-27*(i%3)),-178+i*38],'#956b54',i===0?17:8)
 path([0,-200,0,255],'#c9a67e');return}
 if(rat){
 path(Array.from({length:35},(_,i)=>[390-i*10,559+80*sin(i*.19+t*5)]).flat(),ink,28)
 path(Array.from({length:35},(_,i)=>[390-i*10,559+80*sin(i*.19+t*5)]).flat(),'#f59b96',14)
 oval(383,539,200,132,'#827389')
 for(let h of [-1,1])oval(399+h*120+(run?40*sin(t*24)*h:0),667,57,23,'#fdaea2')
 g.translate(480,423+18*sin(t*16));g.rotate(.15+b*.11)
 for(let h of [-1,1]){oval(h*119,-115,88,92,'#887890');oval(h*119,-115,58,60,'#fb9c9b',0)}
 oval(0,0,180,158,'#ab9bb2');oval(118,58,112,83,'#e1cbd2',6)
 for(let x of [-36,92]){oval(x,-24,42,blink?6:62,'white');oval(x+11,-18,18,blink?5:34,ink,0)}
 oval(220,34,32,28,ink);oval(214,23,10,7,'white',0)
 path([90,120,116,162,148,142,137,109],'white',7,true);path([25,84,66,117,131,112],ink)
 for(let h of [-1,1])path([64,63,-74,72+h*25],ink,5)
 return}
 const head=kind==='head',sing=k==='sing'||k==='choir'
 if(!head){
 g.translate(384,0)
 g.beginPath();g.moveTo(75,610);g.bezierCurveTo(405,682,233,320,323+20*b,387);g.lineWidth=83;g.stroke();g.lineWidth=60;g.strokeStyle=fur;g.stroke();g.strokeStyle=ink
 oval(0,535,146,170,fur);oval(0,566,98,120,milk,0)
 for(let h of [-1,1]){
 const stride=run?h*64*sin(t*19):0
 oval(h*90+stride,689-10*h*b,70,37,milk)
 oval(h*(148+pop*26)+stride,526+40*h*b,44,74,fur,9,h*.51)
 }
 oval(0,455,139,38,'#e63e36');oval(9,485,28,30,'#ffd12c',7)
 g.translate(0,272+8*b);g.scale(.83,.83)
 }else g.translate(384,368+9*b)
 g.rotate(.08*sin(4*t+j)+(k==='wink'?.16*pop:0))
 for(let h of [-1,1]){
 path([h*286,-62,h*(269+9*b),-261,h*78,-174],fur,13,true)
 path([h*247,-86,h*240,-207,h*139,-158],'#ff8585',5,true)}
 oval(0,0,299,210,fur,13)
 for(let h of [-1,0,1])path([h*90-22,-187,h*86,-112+Math.abs(h)*18,h*90+22,-184],j===0?'#b74a22':'#726070',1,true)
 for(let h of [-1,1]){
 const x=h*119,y=-15
 if(blink||(k==='wink'&&j===0&&!head&&h===1&&u>.012&&u<.83)){path([x-57,y+4,x,y-18,x+54,y+3],ink,17)}
 else{oval(x,y,74,81,'#fffff6',11);const dx=run?22:14*sin(3*t+.55);oval(x+dx,y+4,45,59,ink,0);oval(x+dx-16,y-18,15,16,'white',0);oval(x+dx+16,y+25,7,8,'#ffdea4',0)}
 oval(h*186,85,40,16,'#ff7577',0)
 for(let l of [-1,1])path([h*195,83+l*14,h*345,87+l*53],ink,7)
 oval(h*48,103,63,46,milk,0)}
 const m=sing?39+29*sin(t*17+j):k==='peek'?22+9*b:8
 oval(0,131,41,m,ink,4);if(m>20)oval(0,131+.46*m,26,m*.38,'#ff8395',0)
 path([-23,61,23,61,0,83],'#fa7475',8,true)
 path([-66,108,-38,119,0,90,38,119,66,108],ink,8)
 if(head)for(let h of [-1,1])oval(h*179,197,58,39,milk)
 }
 return {mesh,draw}
}
