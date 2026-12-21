import React from 'react'
import {Composition,AbsoluteFill} from 'remotion'
import {BridgeShort} from './videos/emu/Bridge'
import {SubtitleTrack} from './videos/emu/Subtitle'
import words from '../stories/emu/subs.json'
const Film=()=> <AbsoluteFill><BridgeShort/><SubtitleTrack words={words} max={23}/></AbsoluteFill>
export const Root=()=> <Composition id="Emu" component={Film} width={1080} height={1920} durationInFrames={1883} fps={30}/>
