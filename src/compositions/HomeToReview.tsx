import React from 'react';
import { useCurrentFrame, interpolate, Sequence, AbsoluteFill, spring, useVideoConfig } from 'remotion';
import { HomeScreen } from '../scenes/HomeScreen';
import { ReviewWritePage } from '../scenes/ReviewWritePage';

/**
 * HomeToReview Composition
 *
 * Timeline (60fps):
 *   0-120   (2s)   : Home screen visible, settle
 *   120-180 (1s)   : Cursor moves to "홈/오늘회고" button
 *   180-210 (0.5s) : Click effect + button highlight
 *   210-240 (0.5s) : Page transition (slide + fade)
 *   240-480 (4s)   : Review write page visible
 *   Total: 480 frames = 8s
 */

const TRANSITION = 15;

export const HomeToReview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor progress: starts at frame 120, reaches target at frame 195
  const cursorProgress = interpolate(frame, [120, 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Click ripple effect at frame 195
  const clickFrame = frame - 195;
  const clickRipple = clickFrame > 0 && clickFrame < 20
    ? interpolate(clickFrame, [0, 20], [0, 1], { extrapolateRight: 'clamp' })
    : 0;

  // Page transition: home slides left + fades out, review slides in from right
  const transitionStart = 210;
  const transitionDuration = 30;
  const transitionProgress = spring({
    frame: frame - transitionStart,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  // Home screen transform
  const homeX = interpolate(transitionProgress, [0, 1], [0, -200]);
  const homeOpacity = interpolate(transitionProgress, [0, 1], [1, 0]);
  const homeScale = interpolate(transitionProgress, [0, 1], [1, 0.96]);

  // Review page transform
  const reviewX = interpolate(transitionProgress, [0, 1], [300, 0]);
  const reviewOpacity = interpolate(transitionProgress, [0, 1], [0, 1]);

  // Show review page only after transition starts
  const showReview = frame >= transitionStart - 5;

  return (
    <AbsoluteFill style={{ background: '#F9FAFB' }}>
      {/* Home Screen layer */}
      {frame < transitionStart + 60 && (
        <AbsoluteFill style={{
          transform: `translateX(${homeX}px) scale(${homeScale})`,
          opacity: homeOpacity,
        }}>
          <HomeScreen cursorProgress={cursorProgress} />
        </AbsoluteFill>
      )}

      {/* Click ripple effect */}
      {clickRipple > 0 && frame < transitionStart && (
        <div style={{
          position: 'absolute',
          left: 200, top: 1020,
          width: 60 + clickRipple * 40,
          height: 60 + clickRipple * 40,
          borderRadius: '50%',
          background: `rgba(49, 130, 246, ${0.3 * (1 - clickRipple)})`,
          transform: 'translate(-50%, -50%)',
          zIndex: 50,
        }} />
      )}

      {/* Review Write Page layer */}
      {showReview && (
        <AbsoluteFill style={{
          transform: `translateX(${reviewX}px)`,
          opacity: reviewOpacity,
        }}>
          <ReviewWritePage />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
