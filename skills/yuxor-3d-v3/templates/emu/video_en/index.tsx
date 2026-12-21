import React from 'react'
import {Composition,AbsoluteFill,registerRoot} from 'remotion'
import {BridgeShort} from '../emu/Bridge'
import {SubtitleTrack} from '../emu/Subtitle'
import words from '../../../stories/emu/subs_en.json'
const Film=()=> <AbsoluteFill><BridgeShort/><SubtitleTrack words={words} max={23}/></AbsoluteFill>
registerRoot(()=> <Composition id="EmuEN" component={Film} width={1080} height={1920} durationInFrames={1883} fps={30}/>)
