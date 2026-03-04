import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

interface TypingTextProps {
  text: string;
  startFrame?: number;
  speed?: number; // chars per frame
  color?: string;
  fontSize?: number;
  fontWeight?: string | number;
  cursorColor?: string;
  cursorBlinkFrames?: number;
  style?: React.CSSProperties;
}

export const TypingText: React.FC<TypingTextProps> = ({
  text,
  startFrame = 0,
  speed = 2,
  color = '#fff',
  fontSize = 48,
  fontWeight = 700,
  cursorColor = '#fff',
  cursorBlinkFrames = 30,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const charsToShow = Math.min(
    text.length,
    Math.floor((frame - startFrame) * speed)
  );
  const visibleText = text.slice(0, charsToShow);
  const showCursor = Math.floor((frame - startFrame) / cursorBlinkFrames) % 2 === 0 && charsToShow < text.length;

  return (
    <span
      style={{
        color,
        fontSize,
        fontWeight,
        fontFamily: 'Pretendard',
        wordBreak: 'keep-all',
        ...style,
      }}
    >
      {visibleText}
      {showCursor && (
        <span style={{color: cursorColor, opacity: 1}}>|</span>
      )}
    </span>
  );
};
