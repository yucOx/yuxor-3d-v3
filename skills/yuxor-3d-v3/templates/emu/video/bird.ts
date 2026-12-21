const {sin,cos,abs}=Math, ink='#272234', gold='#ffbc48', cream='#fff1ca'
export function bird(c:CanvasRenderingContext2D,t:number,run:number,eat:number,rabbit=false){
function paint(f:string,w=0){if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}}
function e(x:number,y:number,a:number,b:number,f:string,w=0,l=0){c.beginPath();c.ellipse(x,y,a,b,l,0,7);paint(f,w)}
function line(f:string,w:number,...v:number[]){c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function poly(f:string,...v:number[]){c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();paint(f,3)}
function at(x:number,y:number,s:number,l=0,d=1){c.save();c.translate(x,y);c.rotate(l);c.scale(d*s,s)}
const end=()=>c.restore()
function wheat(x:number,y:number,s:number){at(x,y,s,.17*sin(3*t+x));line('#a85828',4,0,0,0,-85);for(let j=0;j<4;j++)for(let d of [-1,1])e(5*d,-55-j*10,5,10,d<0?'#ffa72c':'#ffe276',1,d*.59);end()}
function emu(x:number,y:number,s:number,d=1,run=0,eat=0){
let a=t*16+x*.015,b=run*abs(sin(a))*12+3*sin(a*.25)
e(x,y,70*s,10*s,'#7c382950')
at(x,y,s,0,d)
for(let z of [1,-1]){
let k=run*z*sin(a),h=run*Math.max(0,z*cos(a))*31
let v=[-9*z,-105-b,11+25*k,-57-h,60*k-9+z*13,-7-h,60*k+13+z*13,-5-h]
line(ink,15,...v);line(z==1?'#aa7156':'#f1af62',7,...v)
}
at(0,-b,1)
e(-8,-114,75,53,'#754035',6,-.13)
for(let j=0;j<6;j++)e(-55+j*16,-96,14,24,'#754035',0,.55)
e(-13,-132,65,33,'#ac6541',0,-.17)
for(let j=0;j<5;j++)line('#e49353',5,-60+j*17,-131,-49+j*17,-141)
at(36,-128,1,.12*run+.06*sin(t*4)+eat*1.95)
line(ink,33,0,0,10,-57,2,-99);line('#398399',23,0,0,10,-57,2,-99);line('#89cecb',6,7,-4,17,-58,10,-94)
e(1,-112,41,38,'#283548',5)
for(let j=0;j<3;j++)line(ink,7,-9,-139,-37+j*14,-149-j*5)
e(-11,-98,14,7,'#3f8494')
poly(gold,23,-112,65,-97,28,-90)
line(ink,3,33,-99,57,-97)
if(eat>0){for(let j=0;j<3;j++)e(55+j*5,-88+12*sin(t*12+j),3,6,gold)}
e(14,-119,22,22,cream,4);let blink=sin(t*3+x*.001)>.985
e(20,-118,11,blink?1:14,ink);if(!blink)e(24,-124,4,4,'white')
end();end();end()}

if(rabbit){at(236,661,2.1);e(0,0,45,29,cream,4);e(-42,-9,13,13,'white',3);for(let j of [0,1]){e(10+19*j,-48,10,36,cream,4,-.48);e(25*j,-2+23,15,7,cream,3)}e(32,-22,27,24,cream,4);e(42,-27,6,7,ink);end()}
else emu(204,765,2.66,1,run,eat)
}
