import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";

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

// ─── Scene6 메인 ─────────────────────────────────────────────
export const Scene6 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 타임라인 ──
  // Phase 1 (0~90f): FEATURE 03 텍스트 중앙 등장
  // Phase 2 (90f~): 텍스트 좌상단 이동, retro-done1.svg 등장
  // Phase 3: 커서 클릭 → retro-done2.svg 전환
  const PHASE2_START = 90;
  const CLICK_FRAME = PHASE2_START + 60;  // 150f — 클릭
  const RESULT_START = CLICK_FRAME + 12;  // 162f — 결과 전환

  // 텍스트 위치 전환 (빠르게 35f)
  const textX = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -360], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const textY = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -180], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const textScale = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [1, 0.72], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // FEATURE 03 배지
  const badgeOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const badgeY = spring({
    frame, fps, from: 30, to: 0,
    config: { damping: 12, stiffness: 150 },
  });

  // 텍스트 라인별 등장 (빠르게)
  const line1 = spring({
    frame: Math.max(0, frame - 15), fps, from: 50, to: 0,
    config: { damping: 14, stiffness: 140, mass: 0.6 },
  });
  const line1Op = interpolate(frame, [15, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const line2 = spring({
    frame: Math.max(0, frame - 30), fps, from: 50, to: 0,
    config: { damping: 14, stiffness: 140, mass: 0.6 },
  });
  const line2Op = interpolate(frame, [30, 45], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const line3 = spring({
    frame: Math.max(0, frame - 45), fps, from: 50, to: 0,
    config: { damping: 14, stiffness: 140, mass: 0.6 },
  });
  const line3Op = interpolate(frame, [45, 60], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 언더라인
  const underlineW = interpolate(frame, [60, 85], [0, 700], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // SVG 등장 — 회전 + 슬라이드 + 스케일
  const svgScale = spring({
    frame: Math.max(0, frame - PHASE2_START - 10), fps,
    from: 0.5, to: 1,
    config: { damping: 12, stiffness: 80, mass: 0.8 },
  });
  const svgOpacity = interpolate(frame, [PHASE2_START + 10, PHASE2_START + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const svgSlideX = spring({
    frame: Math.max(0, frame - PHASE2_START - 10), fps,
    from: 300, to: 0,
    config: { damping: 14, stiffness: 50 },
  });
  const svgRotate = spring({
    frame: Math.max(0, frame - PHASE2_START - 10), fps,
    from: 4, to: 0,
    config: { damping: 14, stiffness: 60 },
  });

  // SVG float — Y + 살짝 회전
  const floatY = interpolate(
    frame % 180,
    [0, 45, 90, 135, 180],
    [0, -8, 0, -8, 0],
    { easing: Easing.inOut(Easing.sin) }
  );
  const floatRotate = interpolate(
    frame % 240,
    [0, 60, 120, 180, 240],
    [0, -0.5, 0, 0.5, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // retro-done1 → retro-done2 전환
  const img1Opacity = interpolate(frame, [RESULT_START, RESULT_START + 20], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const img2Opacity = interpolate(frame, [RESULT_START, RESULT_START + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const img2Scale = spring({
    frame: Math.max(0, frame - RESULT_START), fps,
    from: 1.08, to: 1,
    config: { damping: 10, stiffness: 120 },
  });

  // 전환 플래시
  const flashOpacity = interpolate(frame, [RESULT_START, RESULT_START + 6, RESULT_START + 18], [0, 0.7, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 커서 — 한 번 클릭
  const clickSequence = [
    { frame: CLICK_FRAME, x: 1600, y: 815 },
  ];

  // 배경 그라데이션 전환
  const bgBlue = interpolate(frame, [PHASE2_START, PHASE2_START + 60], [0, 1], {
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
      <div style={{
        position: "absolute", top: -200, right: -200,
        width: 800, height: 800, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", bottom: -300, left: -100,
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.04) 0%, transparent 70%)",
        pointerEvents: "none",
      }}/>

      {/* ── 텍스트 블록 (중앙 → 좌상단 전환) ─────────────── */}
      <div style={{
        position: "absolute",
        left: "50%", top: "50%",
        transform: `translate(calc(-50% + ${textX}px), calc(-50% + ${textY}px)) scale(${textScale})`,
        transformOrigin: "center center",
        width: 900,
      }}>
        {/* FEATURE 03 */}
        <div style={{
          opacity: badgeOpacity,
          transform: `translateY(${badgeY}px)`,
          marginBottom: 24,
        }}>
          <span style={{
            display: "inline-block",
            backgroundColor: "#3B6FE8",
            color: "white",
            fontSize: 20, fontWeight: 800,
            padding: "8px 20px",
            borderRadius: 8,
            letterSpacing: "0.15em",
          }}>FEATURE 03 — 회고 내용 리뷰</span>
        </div>

        {/* 텍스트 라인들 */}
        <div style={{ transform: `translateY(${line1}px)`, opacity: line1Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>팀원들의 회고 결과를</p>
        </div>
        <div style={{ transform: `translateY(${line2}px)`, opacity: line2Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>한눈에 확인하고</p>
        </div>
        <div style={{ transform: `translateY(${line3}px)`, opacity: line3Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#3B6FE8",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>팀의 방향을 정리합니다.</p>
        </div>

        {/* 언더라인 */}
        <div style={{
          height: 5, width: underlineW,
          backgroundColor: "#3B6FE8", borderRadius: 3, marginTop: 12,
        }} />
      </div>

      {/* ── SVG 일러스트 (retro-done1 → retro-done2 전환) ─── */}
      <div style={{
        position: "absolute",
        right: -30,
        top: "50%",
        transform: `translateY(calc(-50% + ${floatY}px)) translateX(${svgSlideX}px) scale(${svgScale}) rotate(${svgRotate + floatRotate}deg)`,
        opacity: svgOpacity,
        width: 1100,
        transformOrigin: "right center",
      }}>
        {/* retro-done1.svg */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: img1Opacity,
        }}>
          <Img
            src={staticFile("retro-done1.svg")}
            style={{ width: "100%", height: "auto" }}
          />
        </div>
        {/* retro-done2.svg */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: img2Opacity,
          transform: `scale(${img2Scale})`,
          transformOrigin: "center center",
        }}>
          <Img
            src={staticFile("retro-done2.svg")}
            style={{ width: "100%", height: "auto" }}
          />
        </div>
        {/* 전환 플래시 */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundColor: "white",
          opacity: flashOpacity,
          borderRadius: 16,
          pointerEvents: "none",
          zIndex: 10,
        }} />
        {/* 높이 확보용 hidden img */}
        <Img
          src={staticFile("retro-done1.svg")}
          style={{ width: "100%", height: "auto", visibility: "hidden" }}
        />
      </div>

      {/* ── 커서 (Phase 2 이후) ────────────────────────── */}
      <Cursor clicks={clickSequence} show={frame > PHASE2_START + 30} />
    </div>
  );
};
