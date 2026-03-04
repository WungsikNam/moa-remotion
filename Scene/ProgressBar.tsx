import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

/**
 * 하단 진행 바 — 전체 영상에 걸쳐 표시
 * 영상의 연결감을 주고 전문적인 느낌을 더해줌
 */
export const ProgressBar = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // 진행률
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 바 자체의 등장 (처음 30프레임)
  const barOpacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 바 끝의 미세한 글로우 펄스
  const glowPulse = interpolate(
    frame % 60,
    [0, 30, 60],
    [0.4, 0.8, 0.4],
    { easing: Easing.inOut(Easing.sin) }
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        height: 4,
        backgroundColor: "rgba(59, 111, 232, 0.1)",
        opacity: barOpacity,
        zIndex: 100,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress}%`,
          background: `linear-gradient(90deg, #3B6FE8 0%, #6B9BFF 100%)`,
          borderRadius: "0 2px 2px 0",
          boxShadow: `0 0 8px rgba(59, 111, 232, ${glowPulse * 0.5})`,
          transition: "none",
        }}
      />
    </div>
  );
};
