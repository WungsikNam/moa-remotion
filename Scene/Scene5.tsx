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

// ─── Scene5 메인 (회고 어시스턴트 + 회고 리뷰 통합) ──────────
export const Scene5 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 타임라인 (총 9초 = 540f) ──
  // Phase 1 (0~90f): FEATURE 02 텍스트 중앙 등장
  // Phase 2 (90f~): 텍스트 좌상단 이동, retro-write1.svg 등장
  // Phase 3 (130f): input 클릭 → 타이핑
  // Phase 4 (~195f): 버튼 클릭 → retro-write2.svg 전환
  // Phase 5 (~290f): retro-done1.svg 전환 (리뷰 화면)
  // Phase 6 (~370f): 클릭 → retro-done2.svg 전환 (리뷰 완료)
  const PHASE2_START = 90;
  const INPUT_CLICK = PHASE2_START + 40;     // 130f
  const TYPING_START = INPUT_CLICK + 8;      // 138f
  const TYPING_TEXT = "확실하게 공유된 일정이 없었던 것이 문제였던 것 같다.";
  const TYPING_DURATION = Math.ceil(TYPING_TEXT.length / 1.5);
  const TYPING_END = TYPING_START + TYPING_DURATION;
  const BTN_CLICK = TYPING_END + 25;
  const WRITE_RESULT = BTN_CLICK + 12;       // retro-write2 전환
  const REVIEW_START = WRITE_RESULT + 90;    // retro-done1 등장 (잠시 결과 보여준 후)
  const REVIEW_CLICK = REVIEW_START + 60;    // retro-done1에서 클릭
  const REVIEW_RESULT = REVIEW_CLICK + 12;   // retro-done2 전환

  // 텍스트 위치 전환
  const textX = interpolate(frame, [PHASE2_START, PHASE2_START + 35], [0, -600], {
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
  const underlineW = interpolate(frame, [60, 85], [0, 700], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // SVG 등장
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
    [0, -8, 0, -8, 0],
    { easing: Easing.inOut(Easing.sin) }
  );
  const floatRotate = interpolate(
    frame % 240,
    [0, 60, 120, 180, 240],
    [0, -0.5, 0, 0.5, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // ── 4개 SVG 불투명도 관리 ──
  // write1: 처음 ~ WRITE_RESULT
  // write2: WRITE_RESULT ~ REVIEW_START
  // done1:  REVIEW_START ~ REVIEW_RESULT
  // done2:  REVIEW_RESULT ~
  const write1Op = frame < WRITE_RESULT
    ? 1
    : interpolate(frame, [WRITE_RESULT, WRITE_RESULT + 20], [1, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
  const write2Op = frame < WRITE_RESULT
    ? 0
    : frame < REVIEW_START
      ? interpolate(frame, [WRITE_RESULT, WRITE_RESULT + 20], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })
      : interpolate(frame, [REVIEW_START, REVIEW_START + 20], [1, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
  const write2Scale = spring({
    frame: Math.max(0, frame - WRITE_RESULT), fps,
    from: 1.08, to: 1,
    config: { damping: 10, stiffness: 120 },
  });
  const done1Op = frame < REVIEW_START
    ? 0
    : frame < REVIEW_RESULT
      ? interpolate(frame, [REVIEW_START, REVIEW_START + 20], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })
      : interpolate(frame, [REVIEW_RESULT, REVIEW_RESULT + 20], [1, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
  const done1Scale = spring({
    frame: Math.max(0, frame - REVIEW_START), fps,
    from: 1.06, to: 1,
    config: { damping: 10, stiffness: 120 },
  });
  const done2Op = frame < REVIEW_RESULT
    ? 0
    : interpolate(frame, [REVIEW_RESULT, REVIEW_RESULT + 20], [0, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
  const done2Scale = spring({
    frame: Math.max(0, frame - REVIEW_RESULT), fps,
    from: 1.08, to: 1,
    config: { damping: 10, stiffness: 120 },
  });

  // 전환 플래시 (write→write2, review→done2)
  const flash1Op = interpolate(frame, [WRITE_RESULT, WRITE_RESULT + 6, WRITE_RESULT + 18], [0, 0.7, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const flash2Op = interpolate(frame, [REVIEW_START, REVIEW_START + 6, REVIEW_START + 18], [0, 0.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const flash3Op = interpolate(frame, [REVIEW_RESULT, REVIEW_RESULT + 6, REVIEW_RESULT + 18], [0, 0.7, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const flashOpacity = Math.max(flash1Op, flash2Op, flash3Op);

  // 버튼 글로우
  const glowStart = TYPING_END + 10;
  const glowPulse = interpolate(
    (frame - glowStart) % 40,
    [0, 20, 40],
    [0.3, 1, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const glowOpacity = frame >= glowStart && frame < BTN_CLICK + 10
    ? interpolate(frame, [glowStart, glowStart + 15], [0, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      }) * glowPulse
    : 0;

  // 타이핑 애니메이션
  const typingElapsed = Math.max(0, frame - TYPING_START);
  const charCount = Math.min(TYPING_TEXT.length, Math.floor(typingElapsed * 1.2));
  const displayText = TYPING_TEXT.slice(0, charCount);
  const typingOpacity = interpolate(frame, [TYPING_START, TYPING_START + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const typingVisible = frame >= TYPING_START && frame < WRITE_RESULT;

  // 커서: input 클릭 → 버튼 클릭 → review 클릭
  const clickSequence = [
    { frame: INPUT_CLICK, x: 950, y: 310 },
    { frame: BTN_CLICK, x: 825, y: 380 },
    { frame: REVIEW_CLICK, x: 1450, y: 815 },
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
        {/* FEATURE 02 */}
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
          }}>FEATURE 02 — 회고 어시스턴트</span>
        </div>

        {/* 텍스트 라인들 */}
        <div style={{ transform: `translateY(${line1}px)`, opacity: line1Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>회고 어시스턴트가</p>
        </div>
        <div style={{ transform: `translateY(${line2}px)`, opacity: line2Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#1B2D5B",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>회고 작성을 도와</p>
        </div>
        <div style={{ transform: `translateY(${line3}px)`, opacity: line3Op, marginBottom: 8 }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 700, color: "#3B6FE8",
            lineHeight: 1.4, whiteSpace: "nowrap",
          }}>솔직한 의견을 이끌어냅니다.</p>
        </div>

        {/* 언더라인 */}
        <div style={{
          height: 5, width: underlineW,
          backgroundColor: "#3B6FE8", borderRadius: 3, marginTop: 12,
        }} />
      </div>

      {/* ── SVG 일러스트 (4단계 전환) ──────────────────────── */}
      <div style={{
        position: "absolute",
        right: 120,
        top: "50%",
        transform: `translateY(calc(-50% + ${floatY}px)) translateX(${svgSlideX}px) scale(${svgScale}) rotate(${svgRotate + floatRotate}deg)`,
        opacity: svgOpacity,
        width: 1100,
        transformOrigin: "right center",
      }}>
        {/* retro-write1.svg — 작성 전 */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: write1Op,
        }}>
          <Img
            src={staticFile("retro-write1.svg")}
            style={{ width: "100%", height: "auto" }}
          />
        </div>

        {/* 회고 어시스턴트 버튼 글로우 */}
        <div style={{
          position: "absolute",
          left: `${(140 / 1440) * 100}%`,
          top: `${(272 / 900) * 100}%`,
          width: `${(131 / 1440) * 100}%`,
          height: `${(35 / 900) * 100}%`,
          borderRadius: 20,
          boxShadow: `0 0 12px 4px rgba(59,111,232,${glowOpacity * 0.8}), 0 0 24px 8px rgba(59,111,232,${glowOpacity * 0.4})`,
          border: `2px solid rgba(59,111,232,${glowOpacity})`,
          opacity: glowOpacity > 0 ? 1 : 0,
          zIndex: 12,
          pointerEvents: "none",
        }} />

        {/* retro-write2.svg — AI 작성 결과 */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: write2Op,
          transform: `scale(${write2Scale})`,
          transformOrigin: "center center",
        }}>
          <Img
            src={staticFile("retro-write2.svg")}
            style={{ width: "100%", height: "auto" }}
          />
        </div>

        {/* retro-done1.svg — 리뷰 화면 */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: done1Op,
          transform: `scale(${done1Scale})`,
          transformOrigin: "center center",
        }}>
          <Img
            src={staticFile("retro-done1.svg")}
            style={{ width: "100%", height: "auto" }}
          />
        </div>

        {/* retro-done2.svg — 리뷰 완료 */}
        <div style={{
          position: "absolute", inset: 0,
          opacity: done2Op,
          transform: `scale(${done2Scale})`,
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
          src={staticFile("retro-write1.svg")}
          style={{ width: "100%", height: "auto", visibility: "hidden" }}
        />

        {/* ── 타이핑 오버레이 ────────────────────────── */}
        {frame >= TYPING_START && frame < WRITE_RESULT && (
          <div style={{
            position: "absolute",
            left: `${(145 / 1440) * 100}%`,
            top: `${(200 / 900) * 100}%`,
            width: `${(840 / 1440) * 100}%`,
            height: `${(38 / 900) * 100}%`,
            backgroundColor: "white",
            zIndex: 14,
            pointerEvents: "none",
            borderRadius: 4,
          }} />
        )}
        {typingVisible && (
          <div style={{
            position: "absolute",
            left: `${(155 / 1440) * 100}%`,
            top: `${(205 / 900) * 100}%`,
            width: `${(820 / 1440) * 100}%`,
            height: `${(30 / 900) * 100}%`,
            opacity: typingOpacity,
            zIndex: 15,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
          }}>
            <p style={{
              margin: 0,
              fontSize: `${(14 / 900) * 100}%`,
              fontFamily: "Pretendard, -apple-system, sans-serif",
              fontWeight: 500,
              color: "#1B2D5B",
              lineHeight: 1,
              whiteSpace: "nowrap",
            }}>
              {displayText}
              {charCount < TYPING_TEXT.length && (
                <span style={{
                  display: "inline-block",
                  width: 1.5, height: `${(14 / 900) * 100}%`,
                  backgroundColor: "#3B6FE8",
                  marginLeft: 1,
                  verticalAlign: "middle",
                  opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0,
                }} />
              )}
            </p>
          </div>
        )}
      </div>

      {/* ── 커서 ────────────────────────────────────── */}
      <Cursor clicks={clickSequence} show={frame > PHASE2_START + 20} />
      <MoaLogo />
    </div>
  );
};
