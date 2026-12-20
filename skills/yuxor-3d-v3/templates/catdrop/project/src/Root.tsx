import React from "react";
import {Composition} from "remotion";
import {CatDrop,FILM_FRAMES} from "./videos/catdrop/Bridge";
export const RemotionRoot=()=> <Composition id="CatDrop" component={CatDrop} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920}/>;
