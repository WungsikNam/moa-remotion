import React from 'react';
import {interpolate, useCurrentFrame, spring} from 'remotion';

const palette = {
  darkNavy: '#1E2A4A',
  lightBlue: '#E8F1FD',
  pointBlue: '#3B6FE8',
  textNavy: '#1B2D5B',
};

const lines = [
  '회고의 필요성은 인식되지만,',
  '작성과 이후 활용 과정에서',
  '경험적 장벽이 발생합니다.',
];

export const Scene2_Insight: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = 60;
  const slideUp = (idx: number) => {
    const appear = spring({
      frame: frame - 15 - idx * Math.floor(0.3 * fps),
      fps,
      config: {damping: 12, stiffness: 180},
    });
    return {
      opacity: appear,
      transform: `translateY(${30 * (1 - appear)}px)`,
      transition: 'all 0.3s',
    };
  };
  const underlineProgress = interpolate(
    frame,
    [Math.floor(1.2 * fps), Math.floor(1.5 * fps)],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: palette.lightBlue,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          color: palette.pointBlue,
          fontSize: 14,
          fontWeight: 500,
          marginBottom: 32,
          textAlign: 'center',
          fontFamily: 'Pretendard',
        }}
      >Insight Summary</div>
      <div style={{textAlign: 'center'}}>
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              ...slideUp(i),
              color: i === 2 ? palette.pointBlue : palette.textNavy,
              fontWeight: 700,
              fontSize: 40,
              fontFamily: 'Pretendard',
              ...(i !== 2
                ? { wordBreak: 'keep-all' }
                : { whiteSpace: 'nowrap' }),
              marginBottom: i === 2 ? 24 : 8,
            }}
          >
            {line}
          </div>
        ))}
        <div
          style={{
            width: 400 * underlineProgress,
            height: 3,
            background: palette.pointBlue,
            margin: '0 auto',
            borderRadius: 2,
            transition: 'width 0.3s',
          }}
        />
      </div>
    </div>
  );
};
