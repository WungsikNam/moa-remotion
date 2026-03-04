import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {TypingText} from '../components/TypingText';

const QUESTIONS = [
  '팀플레이를 하면서\n솔직한 의견을 표현 못해본 적 있나요?',
  '회고를 써야 하는데\n뭘 써야 할지 몰라서 막막했던 적 있나요?',
  '열심히 쓴 회고가\n결국 아무도 안 읽고 끝난 적 있나요?',
];

const QUESTION_FRAMES = [0, 361, 721];
const QUESTION_DURATIONS = [360, 360, 360];

export const Scene1_Questions: React.FC = () => {
  const frame = useCurrentFrame();
  let questionIdx = 0;
  for (let i = 0; i < QUESTION_FRAMES.length; i++) {
    if (frame >= QUESTION_FRAMES[i]) questionIdx = i;
  }
  const fadeOut = interpolate(
    frame,
    [QUESTION_FRAMES[questionIdx] + QUESTION_DURATIONS[questionIdx] - 30, QUESTION_FRAMES[questionIdx] + QUESTION_DURATIONS[questionIdx]],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#1E2A4A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          opacity: fadeOut,
          transition: 'opacity 0.25s',
          textAlign: 'center',
        }}
      >
        <TypingText
          text={QUESTIONS[questionIdx]}
          startFrame={QUESTION_FRAMES[questionIdx]}
          speed={2}
          color="#fff"
          fontSize={48}
          fontWeight={700}
        />
      </div>
    </div>
  );
};
