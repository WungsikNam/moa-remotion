import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { MoaLogo } from "./MoaLogo";

// ─── 타이핑 텍스트 ──────────────────────────────────────────
const useTypingText = (text: string, startFrame: number, charsPerFrame = 2) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);

  const dotMatch = text.match(/^(\.{2,})\s*/);
  if (dotMatch) {
    const dotPart = dotMatch[0];
    const dotLen = dotPart.length;
    const pauseFrames = 40;
    const dotChars = Math.min(dotLen, Math.floor(elapsed * 0.8));
    if (dotChars < dotLen) return text.slice(0, dotChars);
    const dotDoneAt = dotLen / 0.8;
    const afterPause = elapsed - dotDoneAt - pauseFrames;
    if (afterPause < 0) return text.slice(0, dotLen);
    const restChars = Math.min(text.length - dotLen, Math.floor(afterPause * charsPerFrame));
    return text.slice(0, dotLen + restChars);
  }

  return text.slice(0, Math.min(text.length, Math.floor(elapsed * charsPerFrame)));
};

// ─── 말풍선 ─────────────────────────────────────────────────
interface BubbleProps {
  text: string;
  fromFrame: number;
  x: number;
  y: number;
  color?: string;
  textColor?: string;
  maxWidth?: number;
  fontSize?: number;
}

const TextBubble: React.FC<BubbleProps> = ({
  text,
  fromFrame,
  x,
  y,
  color = "white",
  textColor = "#1B2D5B",
  maxWidth = 700,
  fontSize = 36,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: Math.max(0, frame - fromFrame),
    fps,
    from: 0,
    to: 1,
    config: { damping: 12, stiffness: 150, mass: 0.6 },
  });

  const opacity = interpolate(frame, [fromFrame, fromFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const displayText = useTypingText(text, fromFrame + 5, 2);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "center center",
        zIndex: 10,
      }}
    >
      <div
        style={{
          backgroundColor: color,
          borderRadius: 24,
          padding: "24px 40px",
          maxWidth,
          boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize,
            fontFamily: "Pretendard, -apple-system, sans-serif",
            fontWeight: 600,
            color: textColor,
            lineHeight: 1.5,
            whiteSpace: "pre-wrap",
            minHeight: fontSize * 1.5,
          }}
        >
          {displayText}
          {displayText.length < text.length && (
            <span
              style={{
                display: "inline-block",
                width: 2,
                height: fontSize,
                backgroundColor: textColor,
                marginLeft: 2,
                verticalAlign: "middle",
                opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0,
              }}
            />
          )}
        </p>
      </div>
    </div>
  );
};

// ─── Scene2 메인 ────────────────────────────────────────────
export const Scene2 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 배경 fade in
  const bgOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // thinking 일러스트 등장
  const thinkingScale = spring({
    frame: Math.max(0, frame - 10),
    fps,
    from: 0,
    to: 1,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });

  // 일러스트 idle float (더 큰 움직임)
  const floatY = interpolate(
    frame % 120,
    [0, 30, 60, 90, 120],
    [0, -12, 0, -8, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // 좌우 기울기 (생각하는 느낌)
  const tiltDeg = interpolate(
    frame % 180,
    [0, 45, 90, 135, 180],
    [0, -2.5, 0, 2.5, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // 호흡 스케일
  const breathScale = interpolate(
    frame % 90,
    [0, 45, 90],
    [1, 1.02, 1],
    { easing: Easing.inOut(Easing.sin) }
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#1E2A4A",
        position: "relative",
        overflow: "hidden",
        fontFamily: "Pretendard, -apple-system, sans-serif",
      }}
    >
      {/* 배경 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#E8F1FD",
          opacity: bgOpacity,
        }}
      />

      {/* ── 좌상단 PM의 고민 ── */}
      <div style={{
        position: "absolute",
        top: 50, left: 60,
        opacity: interpolate(frame, [5, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${spring({ frame: Math.max(0, frame - 5), fps, from: 30, to: 0, config: { damping: 12, stiffness: 140, mass: 0.6 } })}px)`,
        zIndex: 15,
      }}>
        <span style={{
          display: "inline-block",
          backgroundColor: "rgba(59,111,232,0.1)",
          border: "1.5px solid rgba(59,111,232,0.2)",
          borderRadius: 30,
          padding: "10px 32px",
          fontSize: 28, fontWeight: 700,
          color: "#3B6FE8",
          fontFamily: "Pretendard, -apple-system, sans-serif",
          letterSpacing: "0.02em",
        }}>PM의 고민</span>
      </div>

      {/* 말풍선 — 가운데, 같은 위치에서 하나씩 교체 */}
      {frame < 170 && (
        <TextBubble
          text={`"팀원들이 솔직한 마음을 모르겠어..."`}
          fromFrame={50}
          x={480}
          y={80}
          color="white"
          textColor="#1B2D5B"
          fontSize={60}
          maxWidth={1800}
        />
      )}
      {frame >= 170 && frame < 290 && (
        <TextBubble
          text={`"어떻게 하면 해결할 수 있을까?"`}
          fromFrame={180}
          x={510}
          y={80}
          color="white"
          textColor="#3B6FE8"
          fontSize={60}
          maxWidth={1800}
        />
      )}
      {frame >= 290 && (
        <TextBubble
          text={"팀 활동을 하면서 팀원들의 솔직한 의견을 알지 못해 답답했던 경험, 있으신가요?"}
          fromFrame={300}
          x={420}
          y={60}
          color="#3B6FE8"
          textColor="white"
          fontSize={50}
          maxWidth={1100}
        />
      )}

      {/* Thinking 일러스트 — 가운데 */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 230,
          width: 800,
          transform: `translateX(-50%) scale(${thinkingScale * breathScale}) translateY(${floatY}px) rotate(${tiltDeg}deg)`,
          transformOrigin: "bottom center",
        }}
      >
        <Img
          src={staticFile("thinking.svg")}
          style={{ width: "100%", height: "auto" }}
        />
      </div>

      {/* 배경 장식 */}
      <div
        style={{
          position: "absolute",
          top: -200,
          right: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(59,111,232,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <MoaLogo />
    </div>
  );
};
