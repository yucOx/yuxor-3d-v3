import PLAN from '../../../stories/emu/plan.json'
import type {LightName} from './lights'
export const SHOTS=PLAN.shots.map(s=>({...s,light:(s.id>=14?"golden":"day") as LightName})), TOTAL=1883, FLASH_AT=9999,BLACK_AT=9999,BLACK_FULL=9999,GOLD_FROM=14,FLASHBACK:number[]=[]
export const layersAt=(f:number)=>[{id:SHOTS.find(s=>f<s.b)!.id,alpha:1}]
export const dofAt=(f:number)=>({cInf:[16,12,6,9,10,6,15,12,8,14,9,10,10,15,13][layersAt(f)[0].id-1],focus:null as null|((f:number)=>[number,number,number])})
export const zoomBlurAt=(f:number)=>.13*Math.max(0,1-f/12)
export const blackoutAt=(_f:number)=>0
export const SH=Object.fromEntries(SHOTS.map(s=>[s.action,s.id]))
