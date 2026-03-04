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

// ─── SVG 영역별 리빌 (analysis2.svg 기준 좌표) ──────────────
// analysis2.svg 내부 좌표를 기반으로 클립 영역을 순차적으로 노출
const RevealOverlay: React.FC<{
  revealStart: number;
  width: number;
  height: number;
}> = ({ revealStart, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // SVG 원본 크기 1440x900 기준 비율
  const sx = width / 1440;
  const sy = height / 900;

  // 각 섹션의 등장 타이밍 (revealStart 기준 오프셋 프레임)
  const sections = [
    // 헤더 + 서브헤더 (0~202)
    { delay: 0,   rect: { x: 0, y: 0, w: 1440, h: 202 } },
    // 메인 카드 배경 + 타이틀 영역 (202~400)
    { delay: 6,   rect: { x: 172, y: 202, w: 1096, h: 198 } },
    // 섹션 헤더 (핵심 키워드 / 감정 분석) (400~422)
    { delay: 18,  rect: { x: 172, y: 400, w: 1096, h: 22 } },
    // 키워드 행 1 + 감정분석 행 1 (y=422)
    { delay: 30,  rect: { x: 172, y: 422, w: 1096, h: 50 } },
    // 키워드 행 2 + 감정분석 행 2 (y=478)
    { delay: 42,  rect: { x: 172, y: 472, w: 1096, h: 56 } },
    // 키워드 행 3 + 감정분석 행 3 (y=534)
    { delay: 54,  rect: { x: 172, y: 528, w: 1096, h: 56 } },
    // 구분선 + 여백 (584~667)
    { delay: 66,  rect: { x: 172, y: 584, w: 1096, h: 83 } },
    // 하단 카드 1 (왼쪽)
    { delay: 78,  rect: { x: 212, y: 667, w: 332, h: 196 } },
    // 하단 카드 2 (가운데)
    { delay: 90,  rect: { x: 554, y: 667, w: 332, h: 196 } },
    // 하단 카드 3 (오른쪽)
    { delay: 102, rect: { x: 896, y: 667, w: 332, h: 196 } },
  ];

  return (
    <>
      {sections.map((section, i) => {
        const absStart = revealStart + section.delay;
        const op = interpolate(frame, [absStart, absStart + 10], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const slideY = spring({
          frame: Math.max(0, frame - absStart),
          fps,
          from: 15,
          to: 0,
          config: { damping: 14, stiffness: 120, mass: 0.6 },
        });

        const { x, y, w, h } = section.rect;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x * sx,
              top: (y * sy) + slideY,
              width: w * sx,
              height: h * sy,
              overflow: "hidden",
              opacity: op,
            }}
          >
            {/* analysis2 SVG를 오프셋시켜서 해당 영역만 보이게 */}
            <Img
              src={staticFile("retro-analysis2.svg")}
              style={{
                position: "absolute",
                left: -(x * sx),
                top: -(y * sy) - slideY,
                width: width,
                height: height,
              }}
            />
          </div>
        );
      })}
    </>
  );
};

// ─── 커서 + 클릭 리플 ────────────────────────────────────────
const Cursor: React.FC<{
  clicks: { frame: number; x: number; y: number }[];
  show: boolean;
}> = ({ clicks, show }) => {
  const frame = useCurrentFrame();
  if (!show) return null;

  const allPoints = [{ frame: 0, x: 960, y: 540 }, ...clicks];
  let cursorX = allPoints[0].x;
  let cursorY = allPoints[0].y;

  for (let i = 0; i < allPoints.length; i++) {
    const curr = allPoints[i];
    const next = allPoints[i + 1];
    if (!next) {
      if (frame >= curr.frame) { cursorX = curr.x; cursorY = curr.y; }
      break;
    }
    if (frame >= curr.frame && frame < next.frame) {
      const moveStart = next.frame - 25;
      if (frame < moveStart) { cursorX = curr.x; cursorY = curr.y; }
      else {
        const t = interpolate(frame, [moveStart, next.frame], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });
        cursorX = curr.x + (next.x - curr.x) * t;
        cursorY = curr.y + (next.y - curr.y) * t;
      }
      break;
    }
  }

  const cursorOpacity = interpolate(frame, [clicks[0].frame - 30, clicks[0].frame - 15], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <>
      {clicks.map((click, i) => {
        const elapsed = frame - click.frame;
        if (elapsed < 0 || elapsed > 35) return null;
        const rippleScale = interpolate(elapsed, [0, 25], [0, 2.5], {
          extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
        });
        const rippleOpacity = interpolate(elapsed, [0, 8, 35], [0, 0.6, 0], {
          extrapolateRight: "clamp",
        });
        return (
          <div key={i} style={{
            position: "absolute", left: click.x - 20, top: click.y - 20,
            width: 40, height: 40, borderRadius: "50%",
            border: "3px solid #3B6FE8",
            transform: `scale(${rippleScale})`, opacity: rippleOpacity,
            pointerEvents: "none",
          }} />
        );
      })}
      <div style={{
        position: "absolute", left: cursorX, top: cursorY,
        opacity: cursorOpacity, pointerEvents: "none", zIndex: 20,
      }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M5 3L19 12L12 13L9 20L5 3Z"
            fill="white" stroke="#1B2D5B" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

// ─── Scene7 메인 ─────────────────────────────────────────────
export const Scene7 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 타임라인 ──
  const PHASE2_START = 90;
  const ZOOM_START = PHASE2_START + 38;
  const ZOOM_PEAK = ZOOM_START + 28;
  const CLICK_FRAME = ZOOM_PEAK + 5;
  const REVEAL_START = CLICK_FRAME + 18;
  const ZOOM_OUT_START = REVEAL_START + 10;
  const ZOOM_OUT_END = ZOOM_OUT_START + 30;

  // SVG 컨테이너 크기
  const SVG_WIDTH = 1100;
  const SVG_HEIGHT = SVG_WIDTH * (900 / 1440); // 비율 유지

  // ── 줌 애니메이션 ──
  const zoomScale = (() => {
    if (frame < ZOOM_START) return 1;
    if (frame < ZOOM_PEAK) {
      return interpolate(frame, [ZOOM_START, ZOOM_PEAK], [1, 1.9], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < ZOOM_OUT_START) return 1.9;
    return interpolate(frame, [ZOOM_OUT_START, ZOOM_OUT_END], [1.9, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  })();

  const zoomTransX = (() => {
    if (frame < ZOOM_START) return 0;
    if (frame < ZOOM_PEAK) {
      return interpolate(frame, [ZOOM_START, ZOOM_PEAK], [0, -250], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < ZOOM_OUT_START) return -250;
    return interpolate(frame, [ZOOM_OUT_START, ZOOM_OUT_END], [-250, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
    });
  })();
  const zoomTransY = (() => {
    if (frame < ZOOM_START) return 0;
    if (frame < ZOOM_PEAK) {
      return interpolate(frame, [ZOOM_START, ZOOM_PEAK], [0, -120], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < ZOOM_OUT_START) return -120;
    return interpolate(frame, [ZOOM_OUT_START, ZOOM_OUT_END], [-120, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
    });
  })();

  // 텍스트 위치 전환
  const textX = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -600], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
  });
  const textY = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -180], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
  });
  const textScale = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [1, 0.72], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
  });

  // 줌 시 텍스트 페이드
  const textZoomOp = interpolate(frame, [ZOOM_START, ZOOM_START + 15], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const textZoomIn = interpolate(frame, [ZOOM_OUT_START + 10, ZOOM_OUT_END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const textFinalOp = frame < ZOOM_START + 15 ? textZoomOp : textZoomIn;

  // FEATURE 03 배지
  const badgeOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const badgeY = spring({
    frame, fps, from: 30, to: 0,
    config: { damping: 12, stiffness: 150 },
  });

  // 텍스트 라인별 등장
  const line1 = spring({ frame: Math.max(0, frame - 15), fps, from: 50, to: 0, config: { damping: 14, stiffness: 140, mass: 0.6 } });
  const line1Op = interpolate(frame, [15, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line2 = spring({ frame: Math.max(0, frame - 30), fps, from: 50, to: 0, config: { damping: 14, stiffness: 140, mass: 0.6 } });
  const line2Op = interpolate(frame, [30, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line3 = spring({ frame: Math.max(0, frame - 45), fps, from: 50, to: 0, config: { damping: 14, stiffness: 140, mass: 0.6 } });
  const line3Op = interpolate(frame, [45, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 언더라인
  const underlineW = interpolate(frame, [60, 85], [0, 700], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });

  // SVG 등장
  const svgScale = spring({ frame: Math.max(0, frame - PHASE2_START - 10), fps, from: 0.5, to: 1, config: { damping: 12, stiffness: 80, mass: 0.8 } });
  const svgOpacity = interpolate(frame, [PHASE2_START + 10, PHASE2_START + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const svgSlideX = spring({ frame: Math.max(0, frame - PHASE2_START - 10), fps, from: 300, to: 0, config: { damping: 14, stiffness: 50 } });
  const svgRotate = spring({ frame: Math.max(0, frame - PHASE2_START - 10), fps, from: 4, to: 0, config: { damping: 14, stiffness: 60 } });

  // float (줌 중 멈춤)
  const isZooming = frame >= ZOOM_START && frame <= ZOOM_OUT_END;
  const floatY = isZooming ? 0 : interpolate(frame % 180, [0, 45, 90, 135, 180], [0, -8, 0, -8, 0], { easing: Easing.inOut(Easing.sin) });
  const floatRotate = isZooming ? 0 : interpolate(frame % 240, [0, 60, 120, 180, 240], [0, -0.5, 0, 0.5, 0], { easing: Easing.inOut(Easing.sin) });

  // AI 분석 버튼 글로우
  const glowStart = PHASE2_START + 30;
  const glowPulse = interpolate((frame - glowStart) % 30, [0, 15, 30], [0.4, 1, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowOpacity = frame >= glowStart && frame < CLICK_FRAME + 10
    ? interpolate(frame, [glowStart, glowStart + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * glowPulse
    : 0;

  // 줌인 시 버튼 스크린 좌표
  const btnScreenX = interpolate(frame, [ZOOM_START, ZOOM_PEAK], [1250, 960], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const btnScreenY = interpolate(frame, [ZOOM_START, ZOOM_PEAK], [652, 520], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const clickSequence = [{ frame: CLICK_FRAME, x: btnScreenX, y: btnScreenY }];

  // 배경
  const bgBlue = interpolate(frame, [PHASE2_START, PHASE2_START + 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgDim = interpolate(frame, [ZOOM_START, ZOOM_PEAK, ZOOM_OUT_START, ZOOM_OUT_END], [0, 0.3, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // analysis1 페이드아웃
  const analysis1Op = frame < REVEAL_START ? 1 : interpolate(frame, [REVEAL_START, REVEAL_START + 12], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 클릭 플래시
  const clickFlash = interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 5, CLICK_FRAME + 12], [0, 0.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      width: "100%", height: "100%",
      background: `linear-gradient(135deg, #F8FAFF ${100 - bgBlue * 30}%, #EEF3FF 100%)`,
      position: "relative", overflow: "hidden",
      fontFamily: "Pretendard, -apple-system, sans-serif",
    }}>

      {/* 배경 장식 원 */}
      <div style={{ position: "absolute", top: -200, right: -200, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,111,232,0.06) 0%, transparent 70%)", pointerEvents: "none" }}/>
      <div style={{ position: "absolute", bottom: -300, left: -100, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,111,232,0.04) 0%, transparent 70%)", pointerEvents: "none" }}/>

      {/* ── 텍스트 블록 ─── */}
      <div style={{
        position: "absolute", left: "50%", top: "50%",
        transform: `translate(calc(-50% + ${textX}px), calc(-50% + ${textY}px)) scale(${textScale})`,
        transformOrigin: "center center", width: 900, opacity: textFinalOp,
      }}>
        <div style={{ opacity: badgeOpacity, transform: `translateY(${badgeY}px)`, marginBottom: 24 }}>
          <span style={{ display: "inline-block", backgroundColor: "#3B6FE8", color: "white", fontSize: 20, fontWeight: 800, padding: "8px 20px", borderRadius: 8, letterSpacing: "0.15em" }}>FEATURE 03 — 회고 인사이트</span>
        </div>
        <div style={{ transform: `translateY(${line1}px)`, opacity: line1Op, marginBottom: 8 }}>
          <p style={{ margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B", lineHeight: 1.4, whiteSpace: "nowrap" }}>팀의 회고를 분석하여</p>
        </div>
        <div style={{ transform: `translateY(${line2}px)`, opacity: line2Op, marginBottom: 8 }}>
          <p style={{ margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B", lineHeight: 1.4, whiteSpace: "nowrap" }}>핵심 키워드와 인사이트를</p>
        </div>
        <div style={{ transform: `translateY(${line3}px)`, opacity: line3Op, marginBottom: 8 }}>
          <p style={{ margin: 0, fontSize: 52, fontWeight: 700, color: "#3B6FE8", lineHeight: 1.4, whiteSpace: "nowrap" }}>자동으로 도출합니다.</p>
        </div>
        <div style={{ height: 5, width: underlineW, backgroundColor: "#3B6FE8", borderRadius: 3, marginTop: 12 }} />
      </div>

      {/* ── SVG UI 영역 ─── */}
      <div style={{
        position: "absolute", right: 120, top: "50%",
        transform: [
          `translateY(calc(-50% + ${floatY}px))`,
          `translateX(${svgSlideX + zoomTransX}px)`,
          `translateY(${zoomTransY}px)`,
          `scale(${svgScale * zoomScale})`,
          `rotate(${svgRotate + floatRotate}deg)`,
        ].join(" "),
        opacity: svgOpacity, width: SVG_WIDTH, height: SVG_HEIGHT,
        transformOrigin: "50% 66%",
      }}>

        {/* analysis1 SVG — 클릭 전 (그대로) */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: analysis1Op,
        }}>
          <Img src={staticFile("retro-analysis1.svg")} style={{ width: "100%", height: "100%" }} />
        </div>

        {/* 버튼 글로우 */}
        <div style={{
          position: "absolute",
          left: `${(646.5 / 1440) * 100}%`, top: `${(579.5 / 900) * 100}%`,
          width: `${(147 / 1440) * 100}%`, height: `${(35 / 900) * 100}%`,
          borderRadius: 20,
          boxShadow: `0 0 16px 6px rgba(59,111,232,${glowOpacity * 0.9}), 0 0 32px 12px rgba(59,111,232,${glowOpacity * 0.5})`,
          border: `2px solid rgba(59,111,232,${glowOpacity})`,
          opacity: glowOpacity > 0 ? 1 : 0, zIndex: 12, pointerEvents: "none",
        }} />

        {/* 클릭 플래시 */}
        <div style={{
          position: "absolute", inset: 0, backgroundColor: "white",
          opacity: clickFlash,
          borderRadius: 16, pointerEvents: "none", zIndex: 10,
        }} />

        {/* analysis2 SVG — 클릭 후, 영역별 순차 리빌 */}
        {frame >= REVEAL_START && (
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 16 }}>
            <RevealOverlay
              revealStart={REVEAL_START}
              width={SVG_WIDTH}
              height={SVG_HEIGHT}
            />
          </div>
        )}
      </div>

      {/* 줌인 배경 딤 */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,1)", opacity: bgDim, pointerEvents: "none", zIndex: 15 }}/>

      {/* 커서 */}
      <div style={{ position: "absolute", inset: 0, zIndex: 16 }}>
        <Cursor clicks={clickSequence} show={frame > PHASE2_START + 30} />
      </div>
      <MoaLogo />
    </div>
  );
};
