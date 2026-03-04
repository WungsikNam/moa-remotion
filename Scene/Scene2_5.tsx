import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";

// ─── 말풍선 컴포넌트 ─────────────────────────────────────────
const SpeechBubble: React.FC<{
  text: string;
  fromFrame: number;
  x: number;
  y: number;
  maxWidth?: number;
  color?: string;
  textColor?: string;
  fontSize?: number;
  tailSide?: "left" | "right";
}> = ({
  text,
  fromFrame,
  x,
  y,
  maxWidth = 480,
  color = "white",
  textColor = "#1B2D5B",
  fontSize = 30,
  tailSide = "left",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: Math.max(0, frame - fromFrame),
    fps,
    from: 0,
    to: 1,
    config: { damping: 12, stiffness: 160, mass: 0.5 },
  });

  const opacity = interpolate(frame, [fromFrame, fromFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 타이핑 효과
  const elapsed = Math.max(0, frame - fromFrame - 8);
  const charCount = Math.min(text.length, Math.floor(elapsed * 2.5));
  const displayText = text.slice(0, charCount);

  const tailStyle: React.CSSProperties =
    tailSide === "left"
      ? {
          position: "absolute",
          bottom: -16,
          left: 32,
          width: 0, height: 0,
          borderLeft: "14px solid transparent",
          borderRight: "14px solid transparent",
          borderTop: `16px solid ${color}`,
        }
      : {
          position: "absolute",
          bottom: -16,
          right: 32,
          width: 0, height: 0,
          borderLeft: "14px solid transparent",
          borderRight: "14px solid transparent",
          borderTop: `16px solid ${color}`,
        };

  return (
    <div style={{
      position: "absolute",
      left: x,
      top: y,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: tailSide === "left" ? "bottom left" : "bottom right",
      zIndex: 10,
    }}>
      <div style={{
        position: "relative",
        backgroundColor: color,
        borderRadius: 18,
        padding: "20px 28px",
        maxWidth,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
      }}>
        <p style={{
          margin: 0,
          fontSize,
          fontFamily: "Pretendard, -apple-system, sans-serif",
          fontWeight: 600,
          color: textColor,
          lineHeight: 1.6,
          whiteSpace: "pre-wrap",
          minHeight: fontSize * 1.6,
        }}>
          {displayText}
          {displayText.length < text.length && (
            <span style={{
              display: "inline-block",
              width: 2, height: fontSize,
              backgroundColor: textColor,
              marginLeft: 2,
              verticalAlign: "middle",
              opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0,
            }}/>
          )}
        </p>
        <div style={tailStyle}/>
      </div>
    </div>
  );
};

// ─── Scene2_5 메인 ───────────────────────────────────────────
export const Scene2_5 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 배경 fade in
  const bgOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // PM 캐릭터 등장
  const charScale = spring({
    frame: Math.max(0, frame - 10),
    fps,
    from: 0,
    to: 1,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });
  const charOpacity = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 호흡 애니메이션
  const breathY = interpolate(
    frame % 150,
    [0, 37, 75, 112, 150],
    [0, -5, 0, -5, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // 고민하는 느낌 — 살짝 좌우 흔들림
  const thinkX = interpolate(
    frame % 200,
    [0, 50, 100, 150, 200],
    [0, -3, 0, 3, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // 배경 어두운 원 장식 (고민 무드)
  const decorOpacity = interpolate(frame, [0, 40], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 씬 끝부분 — 마지막 말풍선 후 페이드아웃
  // 말풍선 1: 40f, 말풍선 2: 180f
  // 페이드아웃: 320f~360f
  const fadeOut = interpolate(frame, [320, 360], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      width: "100%", height: "100%",
      backgroundColor: "#E8F1FD",
      position: "relative", overflow: "hidden",
      fontFamily: "Pretendard, -apple-system, sans-serif",
      opacity: fadeOut,
    }}>
      {/* 배경 */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundColor: "#E8F1FD",
        opacity: bgOpacity,
      }}/>

      {/* 배경 장식 — 희미한 원들 (고민하는 무드) */}
      <div style={{
        position: "absolute", top: -100, right: -100,
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.08) 0%, transparent 70%)",
        opacity: decorOpacity, pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", bottom: -150, left: -150,
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.06) 0%, transparent 70%)",
        opacity: decorOpacity, pointerEvents: "none",
      }}/>

      {/* ── PM 캐릭터 (working.svg) ─────────────────────────── */}
      <div style={{
        position: "absolute",
        left: "50%",
        top: 230,
        width: 800,
        transform: `translateX(-50%) scale(${charScale}) translateY(${breathY}px) translateX(${thinkX}px)`,
        transformOrigin: "bottom center",
        opacity: charOpacity,
      }}>
        <Img
          src={staticFile("thinking.svg")}
          style={{ width: "100%", height: "auto" }}
        />
      </div>

      {/* ── 말풍선: 하나씩 교체 ──────────────────────────── */}
      {frame < 180 && (
        <SpeechBubble
          text={`팀원들이 솔직한 마음을 모르겠어...`}
          fromFrame={40}
          x={480}
          y={80}
          color="white"
          textColor="#1B2D5B"
          fontSize={60}
          maxWidth={1800}
        />
      )}
      {frame >= 180 && (
        <SpeechBubble
          text={"팀원들의 솔직한 마음을 모을 수 있는 툴을\n기반으로 조직문화를 개선할 수 있으면 얼마나 좋을까?"}
          fromFrame={180}
          x={250}
          y={60}
          color="#3B6FE8"
          textColor="white"
          fontSize={58}
          maxWidth={1600}
        />
      )}

      {/* ── 씬 하단 레이블 ──────────────────────────────────── */}
      <div style={{
        position: "absolute",
        bottom: 48,
        right: 80,
        opacity: interpolate(frame, [30, 60], [0, 0.4], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        }),
      }}>
        <p style={{
          margin: 0,
          fontSize: 20,
          color: "#1B2D5B",
          fontFamily: "Pretendard, -apple-system, sans-serif",
          fontWeight: 300,
          letterSpacing: "0.05em",
        }}>
          PM의 고민
        </p>
      </div>
    </div>
  );
};
