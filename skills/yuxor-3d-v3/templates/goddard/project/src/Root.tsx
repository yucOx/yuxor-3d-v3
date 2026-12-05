import React from "react";
import { Composition } from "remotion";
import { GoddardShort, FILM_FRAMES } from "./videos/goddard/Bridge";
import { GoddardShortEN, FILM_FRAMES as FILM_FRAMES_EN } from "./videos/goddard_en/Bridge";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GoddardShort" component={GoddardShort} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GoddardShortEN" component={GoddardShortEN} durationInFrames={FILM_FRAMES_EN} fps={30} width={1080} height={1920} />
  </>
);
