import React from "react"
import {registerRoot,Composition} from "remotion"
import {Vasa} from "./Bridge"
registerRoot(()=>React.createElement(Composition,{id:'Vasa',component:Vasa,width:1080,height:1920,fps:30,durationInFrames:1800}))
