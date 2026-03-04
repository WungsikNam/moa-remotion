import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { MeetingScene } from "./MeetingScene";
import { MoaLogo } from "./MoaLogo";

// ─── 타입 ────────────────────────────────────────────────────
interface SpeechBubbleProps {
  text: string;
  fromFrame: number;
  color?: string;
  textColor?: string;
  side?: "left" | "right";
  x: number;
  y: number;
  size?: "normal" | "small";
}

interface CharacterProps {
  fromFrame: number;
  side: "left" | "right";
  /** Storyset / unDraw에서 받은 SVG URL 또는 staticFile 경로 */
  src: string;
  x: number;
  y: number;
  width?: number;
}

// ─── 유틸: 타이핑 텍스트 (... 뒤에 pause 지원) ──────────────
const useTypingText = (text: string, startFrame: number, charsPerFrame = 2) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);

  // "..." 또는 "...." 패턴 감지 → 점 끝난 뒤 pause 삽입
  const dotMatch = text.match(/^(\.{2,})\s*/);
  if (dotMatch) {
    const dotPart = dotMatch[0]; // ".... " 등
    const dotLen = dotPart.length;
    const pauseFrames = 40; // ~0.67초 침묵

    // 1단계: 점 타이핑 (느리게)
    const dotChars = Math.min(dotLen, Math.floor(elapsed * 0.8));
    if (dotChars < dotLen) {
      return text.slice(0, dotChars);
    }

    // 2단계: pause (점 다 나온 후 대기)
    const dotDoneAt = dotLen / 0.8;
    const afterPause = elapsed - dotDoneAt - pauseFrames;
    if (afterPause < 0) {
      return text.slice(0, dotLen);
    }

    // 3단계: 나머지 텍스트 타이핑
    const restChars = Math.min(
      text.length - dotLen,
      Math.floor(afterPause * charsPerFrame)
    );
    return text.slice(0, dotLen + restChars);
  }

  const charCount = Math.min(text.length, Math.floor(elapsed * charsPerFrame));
  return text.slice(0, charCount);
};

// ─── 말풍선 컴포넌트 ─────────────────────────────────────────
const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  text,
  fromFrame,
  color = "white",
  textColor = "#1B2D5B",
  side = "right",
  x,
  y,
  size = "normal",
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

  const displayText = useTypingText(text, fromFrame + 5, 2.5);

  const fontSize = size === "small" ? 26 : 32;
  const padding = size === "small" ? "18px 28px" : "24px 36px";
  const maxWidth = size === "small" ? 340 : 480;
  const tailSize = size === "small" ? 16 : 22;

  // 말풍선 꼬리 방향
  const tailStyle: React.CSSProperties =
    side === "left"
      ? {
          position: "absolute",
          bottom: -tailSize,
          left: 40,
          width: 0,
          height: 0,
          borderLeft: `${tailSize}px solid transparent`,
          borderRight: `${tailSize}px solid transparent`,
          borderTop: `${tailSize}px solid ${color}`,
        }
      : {
          position: "absolute",
          bottom: -tailSize,
          right: 40,
          width: 0,
          height: 0,
          borderLeft: `${tailSize}px solid transparent`,
          borderRight: `${tailSize}px solid transparent`,
          borderTop: `${tailSize}px solid ${color}`,
        };

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: side === "left" ? "bottom left" : "bottom right",
        zIndex: 10,
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: color,
          borderRadius: 20,
          padding,
          maxWidth,
          boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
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
          {/* 타이핑 커서 */}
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
        {/* 꼬리 */}
        <div style={tailStyle} />
      </div>
    </div>
  );
};

// ─── 캐릭터 컴포넌트 ─────────────────────────────────────────
const Character: React.FC<CharacterProps> = ({
  fromFrame,
  side,
  src,
  x,
  y,
  width = 320,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: Math.max(0, frame - fromFrame),
    fps,
    from: 0,
    to: 1,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });

  // 자연스러운 호흡 효과
  const breathY = interpolate(
    frame,
    [fromFrame, fromFrame + 90, fromFrame + 180, fromFrame + 270, fromFrame + 360],
    [0, -5, 0, -5, 0],
    { extrapolateRight: "extend", easing: Easing.inOut(Easing.sin) }
  );

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale}) translateY(${breathY}px) scaleX(${side === "right" ? -1 : 1})`,
        transformOrigin: "bottom center",
        width,
      }}
    >
      <Img src={src} style={{ width: "100%", height: "auto" }} />
    </div>
  );
};

// ─── 강조 텍스트 컴포넌트 ────────────────────────────────────
const EmphasisText: React.FC<{ text: string; fromFrame: number }> = ({
  text,
  fromFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: Math.max(0, frame - fromFrame),
    fps,
    from: 0.7,
    to: 1,
    config: { damping: 10, stiffness: 120 },
  });

  const opacity = interpolate(frame, [fromFrame, fromFrame + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: 160,
        transform: `translateX(-50%) scale(${scale})`,
        opacity,
        textAlign: "center",
        zIndex: 20,
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 52,
          fontWeight: 800,
          fontFamily: "Pretendard, -apple-system, sans-serif",
          color: "#1B2D5B",
          letterSpacing: "-0.02em",
        }}
      >
        {text}
      </p>
      {/* 파란 언더라인 */}
      <div
        style={{
          height: 4,
          borderRadius: 2,
          backgroundColor: "#3B6FE8",
          marginTop: 8,
          width: interpolate(
            frame,
            [fromFrame + 15, fromFrame + 35],
            [0, 520],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
          marginLeft: "auto",
          marginRight: "auto",
        }}
      />
    </div>
  );
};

// ─── Scene1 메인 ─────────────────────────────────────────────
export const Scene1 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 배경 fade in
  const bgOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 상단 상황 설명 텍스트
  const titleOpacity = interpolate(frame, [5, 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const titleY = spring({
    frame: Math.max(0, frame - 5), fps, from: 30, to: 0,
    config: { damping: 12, stiffness: 140, mass: 0.6 },
  });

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
      {/* 배경 — 라이트 블루 카드 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#E8F1FD",
          opacity: bgOpacity,
        }}
      />

      {/* ── 좌상단 상황 설명 ─────────────────────────────────────── */}
      <div style={{
        position: "absolute",
        top: 50, left: 60,
        transform: `translateY(${titleY}px)`,
        opacity: titleOpacity,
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
        }}>스프린트 회고 시간</span>
      </div>

      {/* ── 회의 일러스트 (캐릭터별 애니메이션) ─────────────────── */}
      <div
        style={{
          position: "absolute",
          left: 460,
          top: 250,
          width: 1000,
        }}
      >
        <MeetingScene />
      </div>

      {/* ── PM(왼쪽 위 여성) 말풍선: 머리 위 ─────────────────────── */}
      <SpeechBubble
        text="이번 스프린트 어땠나요?"
        fromFrame={30}
        color="white"
        textColor="#3B6FE8"
        side="left"
        x={500}
        y={180}
      />

      {/* ── 팀원 답변 1: 오른쪽 위 보라남자 머리 위 ──────────────── */}
      <SpeechBubble
        text="....네, 괜찮았어요"
        fromFrame={120}
        color="#F0F0F0"
        textColor="#888888"
        side="right"
        x={1050}
        y={240}
        size="small"
      />

      {/* ── 팀원 답변 2: 왼쪽 아래 캐릭터 위 ─────────────────── */}
      <SpeechBubble
        text="...나쁘지 않았어요"
        fromFrame={200}
        color="#F0F0F0"
        textColor="#888888"
        side="left"
        x={480}
        y={540}
        size="small"
      />


      {/* ── 팀원 답변 3: 오른쪽 아래 캐릭터 위 ─────────────────── */}
      <SpeechBubble
        text="......"
        fromFrame={200}
        color="#F0F0F0"
        textColor="#888888"
        side="right"
        x={1100}
        y={520}
        size="small"
      />

      <MoaLogo />

      {/* ── 배경 장식: 원형 그라디언트 ────────────────────────── */}
      <div
        style={{
          position: "absolute",
          top: -200,
          left: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(59,111,232,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -200,
          right: -200,
          width: 700,
          height: 700,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(59,111,232,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
