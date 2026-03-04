import React from 'react';
import {interpolate, useCurrentFrame, spring} from 'remotion';

const palette = {
  white: '#FFFFFF',
  pointBlue: '#3B6FE8',
  textNavy: '#1B2D5B',
};

export const Scene3_Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = 60;
  const scale = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 180},
    from: 0.5,
    to: 1,
  });
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  import React from "react";
  import { useCurrentFrame, interpolate, spring } from "remotion";

  export const Scene3_Logo: React.FC = () => {
    const frame = useCurrentFrame();

    const sceneOpacity = interpolate(frame, [0, 20], [0, 1], {
      extrapolateRight: "clamp",
    });

    const logoProgress = spring({
      frame: frame - 10,
      fps: 60,
      config: { damping: 12, stiffness: 180 },
    });
    const logoScale = interpolate(logoProgress, [0, 1], [0.5, 1]);
    const logoOpacity = interpolate(logoProgress, [0, 1], [0, 1]);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#FFFFFF",
          opacity: sceneOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* 중앙 로고 이미지 */}
        <img
          src={"/logo.png"}
          alt="moa logo"
          style={{
            width: 220,
            height: 220,
            objectFit: "contain",
            opacity: logoOpacity,
            transform: `scale(${logoScale})`,
            transition: "opacity 0.3s, transform 0.3s",
          }}
        />
      </div>
    );
  };
          transform: `translateY(${30 * (1 - interpolate(frame, [30, 60], [0, 1]))}px)`,
