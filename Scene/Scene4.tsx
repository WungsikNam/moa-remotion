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


// ─── Scene4 메인: FEATURE 01 (아카이빙 + 회고 생성 통합) ─────
export const Scene4 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 8개 SVG: home + 7개 retro 생성 과정 ──
  const steps = [
    { src: staticFile("home.svg"),                   label: "아카이빙 라운지" },
    { src: staticFile("retro-name.svg"),              label: "회고 이름 입력" },
    { src: staticFile("retro-date.svg"),              label: "회고 날짜 설정" },
    { src: staticFile("retro-template-before.svg"),   label: "템플릿 선택" },
    { src: staticFile("retro-template-after.svg"),    label: "템플릿 선택 완료" },
    { src: staticFile("retro-reference.svg"),         label: "참고자료 추가" },
    { src: staticFile("retro-embed-done.svg"),        label: "임베드 완료" },
    { src: staticFile("retro-created.svg"),           label: "회고 생성 완료" },
  ];

  // ── 타임라인 (총 10초 = 600f) ──
  // Phase 1 (0~90f): 텍스트 중앙 등장
  // Phase 2 (90f~): 텍스트 좌상단, home.svg 등장 → 7개 retro SVG 순차 전환
  const PHASE2_START = 90;
  const SVG_START = PHASE2_START + 40;  // 130f — SVG 영역 등장
  const STEP_DURATION = 103;            // 각 스텝 지속 (103f ≈ 1.72s)
  const FADE_DURATION = 12;

  // 텍스트 위치 전환
  const textX = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -600], {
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

  // FEATURE 01 배지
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
  const underlineW = interpolate(frame, [60, 85], [0, 700], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // SVG 컨테이너 등장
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

  // 커서 클릭 — SVG viewBox 1440x900 → 화면 좌표 변환
  // 컨테이너: right=-30, width=1100, top=50% translateY(-50%)
  // scale = 1100/1440 ≈ 0.764, SVG left ≈ 850, SVG top ≈ 196
  const SX = 700;  // SVG 컨테이너 화면 left (right=120 → 1920-1100-120=700)
  const SY = 196;  // SVG 컨테이너 화면 top
  const SC = 1100 / 1440; // scale
  const svgToScreen = (sx: number, sy: number) => ({
    x: SX + sx * SC,
    y: SY + sy * SC,
  });

  const cursorClicks = [
    // 0→1: home → retro-name (회고 추가하기 버튼: x=360 y=158 w=105 h=32)
    { frame: SVG_START + STEP_DURATION - 5, ...svgToScreen(412, 174) },
    // 1→2: retro-name → retro-date (모달 다음 버튼: x=849 y=700 w=60 h=32)
    { frame: SVG_START + STEP_DURATION * 2 - 5, ...svgToScreen(879, 716) },
    // 2→3: retro-date → retro-template-before (모달 다음 버튼: x=849 y=700 w=60 h=32)
    { frame: SVG_START + STEP_DURATION * 3 - 5, ...svgToScreen(879, 716) },
    // 3→4: retro-template-before → retro-template-after (템플릿 카드 선택: 중앙)
    { frame: SVG_START + STEP_DURATION * 4 - 5, ...svgToScreen(720, 392) },
    // 4→5: retro-template-after → retro-reference (하단 다음: x=849 y=700 w=60 h=32)
    { frame: SVG_START + STEP_DURATION * 5 - 5, ...svgToScreen(879, 716) },
    // 5→6: retro-reference → retro-embed-done (하단 다음: x=849 y=700 w=60 h=32)
    { frame: SVG_START + STEP_DURATION * 6 - 5, ...svgToScreen(879, 716) },
    // 6→7: retro-embed-done → retro-created (하단 다음: x=849 y=700 w=60 h=32)
    { frame: SVG_START + STEP_DURATION * 7 - 5, ...svgToScreen(879, 716) },
  ];

  // 배경 그라데이션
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
        {/* FEATURE 01 */}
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
          }}>FEATURE 01 — 회고 아카이빙 라운지</span>
        </div>

        {/* 텍스트 라인들 */}
        <div style={{ transform: `translateY(${line1}px)`, opacity: line1Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>작업물에 뒤섞여 휘발되던 회고를</p>
        </div>
        <div style={{ transform: `translateY(${line2}px)`, opacity: line2Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>전용 아카이빙 공간에서 체계적으로 관리하여</p>
        </div>
        <div style={{ transform: `translateY(${line3}px)`, opacity: line3Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#3B6FE8",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>팀의 성장 이력으로 남깁니다.</p>
        </div>

        {/* 언더라인 */}
        <div style={{
          height: 5, width: underlineW,
          backgroundColor: "#3B6FE8", borderRadius: 3, marginTop: 12,
        }} />
      </div>

      {/* ── SVG 영역: home.svg → 7개 retro SVG 순차 전환 ─── */}
      <div style={{
        position: "absolute",
        right: 120,
        top: "50%",
        transform: `translateY(calc(-50% + ${floatY}px)) translateX(${svgSlideX}px) scale(${svgScale}) rotate(${svgRotate + floatRotate}deg)`,
        opacity: svgOpacity,
        width: 1100,
        transformOrigin: "right center",
      }}>
        {/* SVG 스텝 크로스페이드 */}
        {steps.map((step, i) => {
          const stepStart = SVG_START + i * STEP_DURATION;
          const stepEnd = stepStart + STEP_DURATION;

          let stepOpacity = 0;
          if (frame >= stepStart && frame < stepEnd + FADE_DURATION) {
            stepOpacity = interpolate(
              frame,
              [stepStart, stepStart + FADE_DURATION],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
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
          if (i === steps.length - 1 && frame >= stepStart) {
            stepOpacity = interpolate(
              frame,
              [stepStart, stepStart + FADE_DURATION],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
          }
          // 첫 스텝(home)은 SVG_START 전에도 보임
          if (i === 0 && frame < SVG_START) {
            stepOpacity = 1;
          }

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


        {/* 높이 확보용 hidden img */}
        <Img
          src={staticFile("home.svg")}
          style={{ width: "100%", height: "auto", visibility: "hidden" }}
        />
      </div>


      {/* 커서 */}
      <Cursor clicks={cursorClicks} show={frame > SVG_START} />

      {/* 전환 플래시 */}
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
      <MoaLogo />
    </div>
  );
};
