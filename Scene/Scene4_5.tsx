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
      const moveStart = next.frame - 20;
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

  const cursorOpacity = interpolate(frame, [clicks[0].frame - 25, clicks[0].frame - 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <>
      {clicks.map((click, i) => {
        const elapsed = frame - click.frame;
        if (elapsed < 0 || elapsed > 30) return null;
        const rippleScale = interpolate(elapsed, [0, 20], [0, 2.5], {
          extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
        });
        const rippleOpacity = interpolate(elapsed, [0, 6, 30], [0, 0.5, 0], {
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

// ─── 스텝 인디케이터 ──────────────────────────────────────────
const StepIndicator: React.FC<{
  totalSteps: number;
  currentStep: number;
  opacity: number;
}> = ({ totalSteps, currentStep, opacity }) => {
  return (
    <div style={{
      position: "absolute",
      bottom: 40, left: "50%",
      transform: "translateX(-50%)",
      display: "flex", gap: 10,
      opacity,
      zIndex: 15,
    }}>
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div key={i} style={{
          width: i === currentStep ? 28 : 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: i === currentStep ? "#3B6FE8" : "rgba(59,111,232,0.2)",
          transition: "width 0.2s",
        }} />
      ))}
    </div>
  );
};

// ─── Scene4_5: 회고 생성 과정 ─────────────────────────────────
export const Scene4_5 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 7개 SVG 스텝 정의 ──
  const steps = [
    { src: staticFile("retro-name.svg"),            label: "회고 이름 입력" },
    { src: staticFile("retro-date.svg"),             label: "회고 날짜 설정" },
    { src: staticFile("retro-template-before.svg"),  label: "템플릿 선택" },
    { src: staticFile("retro-template-after.svg"),   label: "템플릿 선택 완료" },
    { src: staticFile("retro-reference.svg"),         label: "참고자료 추가" },
    { src: staticFile("retro-embed-done.svg"),       label: "임베드 완료" },
    { src: staticFile("retro-created.svg"),          label: "회고 생성 완료" },
  ];

  // ── Phase 1 (0~80f): 텍스트 중앙 등장 ──
  // ── Phase 2 (80f~): 텍스트 왼쪽+위로, SVG 순차 등장 ──
  const PHASE2_START = 80;

  // 텍스트 위치 전환
  const textX = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -440], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const textY = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -180], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const textScale = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [1, 0.65], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // FEATURE 02 배지
  const badgeOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const badgeY = spring({
    frame, fps, from: 30, to: 0,
    config: { damping: 12, stiffness: 150 },
  });

  // 텍스트 라인별 등장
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
  const underlineW = interpolate(frame, [55, 78], [0, 600], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── SVG 스텝 타이밍 ──
  // Phase 2 시작 후 각 스텝의 시작 프레임
  const SVG_START = PHASE2_START + 40; // SVG 영역 등장 시작
  const STEP_DURATION = 55; // 각 스텝 지속 시간
  const FADE_DURATION = 12; // 크로스페이드 시간

  // 현재 활성 스텝 계산
  const svgElapsed = Math.max(0, frame - SVG_START);
  const currentStepIndex = Math.min(
    steps.length - 1,
    Math.floor(svgElapsed / STEP_DURATION)
  );

  // SVG 컨테이너 등장
  const svgContainerScale = spring({
    frame: Math.max(0, frame - PHASE2_START - 10), fps,
    from: 0.5, to: 1,
    config: { damping: 12, stiffness: 80, mass: 0.8 },
  });
  const svgContainerOpacity = interpolate(frame, [PHASE2_START + 10, PHASE2_START + 30], [0, 1], {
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

  // SVG float
  const floatY = interpolate(
    frame % 180,
    [0, 45, 90, 135, 180],
    [0, -6, 0, -6, 0],
    { easing: Easing.inOut(Easing.sin) }
  );
  const floatRotate = interpolate(
    frame % 240,
    [0, 60, 120, 180, 240],
    [0, -0.3, 0, 0.3, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // 스텝 인디케이터 표시
  const indicatorOpacity = interpolate(frame, [SVG_START - 10, SVG_START + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 커서 클릭 포인트 (각 스텝 전환마다 클릭)
  const cursorClicks = steps.slice(0, -1).map((_, i) => ({
    frame: SVG_START + STEP_DURATION * (i + 1) - 5,
    x: 1050 + Math.sin(i * 1.5) * 80,
    y: 450 + Math.cos(i * 1.2) * 60,
  }));

  // 배경 장식 원
  const circle1X = interpolate(frame % 300, [0, 150, 300], [0, 20, 0], {
    easing: Easing.inOut(Easing.sin),
  });
  const circle2Y = interpolate(frame % 240, [0, 120, 240], [0, -15, 0], {
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <div style={{
      width: "100%", height: "100%",
      background: "linear-gradient(135deg, #F8FAFF 0%, #EEF3FF 50%, #F5F8FF 100%)",
      position: "relative", overflow: "hidden",
      fontFamily: "Pretendard, -apple-system, sans-serif",
    }}>

      {/* 배경 장식 */}
      <div style={{
        position: "absolute", top: -150 + circle2Y, right: -100 + circle1X,
        width: 700, height: 700, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", bottom: -200, left: -50 + circle1X,
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.04) 0%, transparent 70%)",
        pointerEvents: "none",
      }}/>

      {/* 메인 콘텐츠 */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        transform: `translate(${textX}px, ${textY}px) scale(${textScale})`,
        transformOrigin: "center center",
      }}>

        {/* FEATURE 02 배지 */}
        <div style={{
          opacity: badgeOpacity,
          transform: `translateY(${badgeY}px)`,
          marginBottom: 20,
        }}>
          <span style={{
            display: "inline-block",
            backgroundColor: "rgba(59,111,232,0.08)",
            border: "1.5px solid rgba(59,111,232,0.15)",
            color: "#3B6FE8",
            fontSize: 20, fontWeight: 800,
            padding: "8px 20px",
            borderRadius: 8,
            letterSpacing: "0.15em",
          }}>FEATURE 01 — 회고 생성</span>
        </div>

        {/* 텍스트 라인들 */}
        <div style={{ transform: `translateY(${line1}px)`, opacity: line1Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>간단한 몇 단계만으로</p>
        </div>
        <div style={{ transform: `translateY(${line2}px)`, opacity: line2Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>회고 공간을 생성하고</p>
        </div>
        <div style={{ transform: `translateY(${line3}px)`, opacity: line3Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#3B6FE8",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>팀원들에게 공유합니다.</p>
        </div>

        {/* 언더라인 */}
        <div style={{
          height: 4, width: underlineW,
          backgroundColor: "#3B6FE8", borderRadius: 2, marginTop: 12,
        }} />
      </div>

      {/* SVG 영역 (Phase 2) */}
      {frame > PHASE2_START && (
        <div style={{
          position: "absolute",
          right: 60, top: "50%",
          transform: `translateY(-50%) translateX(${svgSlideX}px) scale(${svgContainerScale}) rotate(${svgRotate + floatRotate}deg) translateY(${floatY}px)`,
          opacity: svgContainerOpacity,
          width: 1100,
        }}>
          {/* SVG 스텝 크로스페이드 */}
          {steps.map((step, i) => {
            const stepStart = SVG_START + i * STEP_DURATION;
            const stepEnd = stepStart + STEP_DURATION;

            // 각 스텝의 opacity 계산
            let stepOpacity = 0;
            if (frame >= stepStart && frame < stepEnd + FADE_DURATION) {
              // 페이드 인
              stepOpacity = interpolate(
                frame,
                [stepStart, stepStart + FADE_DURATION],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              // 마지막 스텝이 아니면 페이드 아웃
              if (i < steps.length - 1) {
                const fadeOutOp = interpolate(
                  frame,
                  [stepEnd - FADE_DURATION, stepEnd],
                  [1, 0],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
                stepOpacity = Math.min(stepOpacity, fadeOutOp);
              }
            }
            // 마지막 스텝은 계속 보임
            if (i === steps.length - 1 && frame >= stepStart) {
              stepOpacity = interpolate(
                frame,
                [stepStart, stepStart + FADE_DURATION],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
            }

            // 스텝 전환 시 살짝 스케일 펀치
            const stepScale = (frame >= stepStart && frame < stepStart + 8)
              ? interpolate(frame, [stepStart, stepStart + 8], [1.03, 1], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                })
              : 1;

            return (
              <div key={i} style={{
                position: "absolute", inset: 0,
                opacity: stepOpacity,
                transform: `scale(${stepScale})`,
              }}>
                <Img
                  src={step.src}
                  style={{
                    width: "100%", height: "auto",
                    borderRadius: 16,
                    boxShadow: "0 12px 40px rgba(0,0,0,0.08)",
                  }}
                />
              </div>
            );
          })}

          {/* 스텝 라벨 */}
          {steps.map((step, i) => {
            const stepStart = SVG_START + i * STEP_DURATION;
            const isActive = currentStepIndex === i && frame >= SVG_START;
            if (!isActive) return null;

            const labelOp = interpolate(
              frame,
              [stepStart, stepStart + 10],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            const labelY = spring({
              frame: Math.max(0, frame - stepStart), fps,
              from: 15, to: 0,
              config: { damping: 12, stiffness: 150, mass: 0.5 },
            });

            return (
              <div key={`label-${i}`} style={{
                position: "absolute",
                bottom: -50, left: "50%",
                transform: `translateX(-50%) translateY(${labelY}px)`,
                opacity: labelOp,
              }}>
                <span style={{
                  display: "inline-block",
                  backgroundColor: "rgba(59,111,232,0.1)",
                  border: "1.5px solid rgba(59,111,232,0.2)",
                  borderRadius: 20,
                  padding: "8px 24px",
                  fontSize: 22, fontWeight: 600,
                  color: "#3B6FE8",
                  whiteSpace: "nowrap",
                }}>{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* 스텝 인디케이터 */}
      <StepIndicator
        totalSteps={steps.length}
        currentStep={currentStepIndex}
        opacity={indicatorOpacity}
      />

      {/* 커서 */}
      <Cursor clicks={cursorClicks} show={frame > SVG_START} />

      {/* 전환 시 플래시 */}
      {steps.slice(1).map((_, i) => {
        const flashFrame = SVG_START + STEP_DURATION * (i + 1);
        const flashOp = interpolate(
          frame,
          [flashFrame - 2, flashFrame, flashFrame + 8],
          [0, 0.15, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        return (
          <div key={`flash-${i}`} style={{
            position: "absolute", inset: 0,
            backgroundColor: "white",
            opacity: flashOp,
            pointerEvents: "none",
            zIndex: 30,
          }} />
        );
      })}
    </div>
  );
};
