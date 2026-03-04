import React from 'react';
import { Composition } from 'remotion';
import { MoaPromo } from './compositions/MoaPromo';
import { HomeToReview } from './compositions/HomeToReview';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MoaPromo"
        component={MoaPromo}
        durationInFrames={5700}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="HomeToReview"
        component={HomeToReview}
        durationInFrames={480}
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};
