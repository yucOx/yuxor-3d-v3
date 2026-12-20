import b from './times.json'
import type {LightName} from './lights'
export const TOTAL=1800,FLASH_AT=Math.round((b[11]+1.35)*30),BLACK_AT=1785,BLACK_FULL=1800,FLASHBACK:number[]=[],GOLD_FROM=100
export const SHOTS=[{light:'day' as LightName}],layersAt=(f:number)=>[{id:1,alpha:1}],dofAt=(f:number)=>({focus:null as null|((f:number)=>[number,number,number]),cInf:9}),zoomBlurAt=(f:number)=>.014*Math.max(0,1-Math.abs(f-FLASH_AT)/7),blackoutAt=(f:number)=>0
