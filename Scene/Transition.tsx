import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import React from "react";

interface TransitionProps {
  children: React.ReactNode;
  /** 씬 전체 프레임 수 */
  durationInFrames: number;
  /** 입장 효과 (기본 15f) */
  enterFrames?: number;
  /** 퇴장 효과 (기본 15f) */
  exitFrames?: number;
  /** 입장 방향 */
  enterFrom?: "fade" | "left" | "right" | "bottom" | "zoom";
  /** 퇴장 방향 */
  exitTo?: "fade" | "left" | "right" | "top" | "zoom";
}

export const SceneTransition: React.FC<TransitionProps> = ({
  children,
  durationInFrames,
  enterFrames = 15,
  exitFrames = 15,
  enterFrom = "fade",
  exitTo = "fade",
}) => {
  const frame = useCurrentFrame();

  // ── 입장 ──
  const enterProgress = enterFrames > 0
    ? interpolate(frame, [0, enterFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;

  // ── 퇴장 ──
  const exitStart = durationInFrames - Math.max(exitFrames, 1);
  const exitProgress = exitFrames > 0
    ? interpolate(frame, [exitStart, durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.cubic),
      })
    : 1;

  // 입장 변환
  let enterTranslateX = 0;
  let enterTranslateY = 0;
  let enterScale = 1;
  const enterOpacity = enterProgress;

  switch (enterFrom) {
    case "left":
      enterTranslateX = interpolate(enterProgress, [0, 1], [-80, 0]);
      break;
    case "right":
      enterTranslateX = interpolate(enterProgress, [0, 1], [80, 0]);
      break;
    case "bottom":
      enterTranslateY = interpolate(enterProgress, [0, 1], [60, 0]);
      break;
    case "zoom":
      enterScale = interpolate(enterProgress, [0, 1], [1.1, 1]);
      break;
    case "fade":
    default:
      break;
  }

  // 퇴장 변환
  let exitTranslateX = 0;
  let exitTranslateY = 0;
  let exitScale = 1;
  const exitOpacity = exitProgress;

  switch (exitTo) {
    case "left":
      exitTranslateX = interpolate(exitProgress, [0, 1], [-80, 0]);
      break;
    case "right":
      exitTranslateX = interpolate(exitProgress, [0, 1], [80, 0]);
      break;
    case "top":
      exitTranslateY = interpolate(exitProgress, [0, 1], [-60, 0]);
      break;
    case "zoom":
      exitScale = interpolate(exitProgress, [0, 1], [1.08, 1]);
      break;
    case "fade":
    default:
      break;
  }

  // 현재 단계에 따라 입장/퇴장 효과 적용
  const isEntering = frame < enterFrames;
  const isExiting = frame > exitStart;

  let opacity = 1;
  let translateX = 0;
  let translateY = 0;
  let scale = 1;

  if (isEntering) {
    opacity = enterOpacity;
    translateX = enterTranslateX;
    translateY = enterTranslateY;
    scale = enterScale;
  } else if (isExiting) {
    opacity = exitOpacity;
    translateX = exitTranslateX;
    translateY = exitTranslateY;
    scale = exitScale;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        opacity,
        transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
        position: "absolute",
        inset: 0,
      }}
    >
      {children}
    </div>
  );
};
