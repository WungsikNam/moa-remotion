import React from 'react';
import { useCurrentFrame, interpolate, Sequence, AbsoluteFill } from 'remotion';
import { Scene1_Questions } from '../scenes/Scene1_Questions';
import { Scene2_Insight } from '../scenes/Scene2_Insight';
import { Scene3_Logo } from '../scenes/Scene3_Logo';
import { Scene4_Dashboard } from '../scenes/Scene4_Dashboard';
import { Scene5_AIAssistant } from '../scenes/Scene5_AIAssistant';
import { Scene6_Analysis } from '../scenes/Scene6_Analysis';
import { Scene7_CTA } from '../scenes/Scene7_CTA';

const TRANSITION = 15; // cross-fade frames (0.25s)

const SceneWrapper: React.FC<{
  from: number;
  duration: number;
  isFirst: boolean;
  isLast: boolean;
  children: React.ReactNode;
}> = ({ from, duration, isFirst, isLast, children }) => {
  const frame = useCurrentFrame();

  let opacity = 1;
  if (!isFirst && frame < TRANSITION) {
    opacity = interpolate(frame, [0, TRANSITION], [0, 1], { extrapolateRight: 'clamp' });
  }
  if (!isLast && frame > duration - TRANSITION) {
    opacity = interpolate(frame, [duration - TRANSITION, duration], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return (
    <AbsoluteFill style={{ opacity }}>
      {children}
    </AbsoluteFill>
  );
};

export const MoaPromo: React.FC = () => {
  const scenes = [
    { from: 0,    duration: 1080, component: <Scene1_Questions startFrame={0} /> },
    { from: 1080, duration: 600,  component: <Scene2_Insight /> },
    { from: 1680, duration: 600,  component: <Scene3_Logo /> },
    { from: 2280, duration: 840,  component: <Scene4_Dashboard /> },
    { from: 3120, duration: 1200, component: <Scene5_AIAssistant startFrame={0} /> },
    { from: 4320, duration: 780,  component: <Scene6_Analysis startFrame={0} /> },
    { from: 5100, duration: 600,  component: <Scene7_CTA startFrame={0} /> },
  ];

  return (
    <AbsoluteFill style={{ background: '#1E2A4A' }}>
      {scenes.map(({ from, duration, component }, idx) => (
        <Sequence
          key={idx}
          from={from}
          durationInFrames={duration}
          layout="none"
        >
          <SceneWrapper
            from={from}
            duration={duration}
            isFirst={idx === 0}
            isLast={idx === scenes.length - 1}
          >
            {component}
          </SceneWrapper>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
