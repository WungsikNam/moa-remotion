import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
} from "remotion";
import { MoaLogo } from "./MoaLogo";

// ─── Scene3: 가치 제안 전환 ─────────────────────────────────────
export const Scene3 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 배경 펄스 ──
  const bgPulse = interpolate(frame % 120, [0, 60, 120], [0, 0.15, 0], {
    easing: Easing.inOut(Easing.sin),
  });
  const bgAngle = interpolate(frame, [0, 240], [135, 180], {
    extrapolateRight: "clamp",
  });

  // ── 배경 라인 스윕 ──
  const lineSweep = interpolate(frame, [0, 35], [-200, 2200], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const lineSweepOp = interpolate(frame, [0, 10, 25, 35], [0, 0.25, 0.25, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── 초반 플래시 ──
  const flashOp = interpolate(frame, [0, 8, 20], [0.3, 0.15, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── 1번째 줄: 스케일+회전 등장 ──
  const val1Scale = spring({
    frame: Math.max(0, frame - 15), fps, from: 0.3, to: 1,
    config: { damping: 8, stiffness: 100, mass: 0.7 },
  });
  const val1Op = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const val1Rotate = spring({
    frame: Math.max(0, frame - 15), fps, from: -3, to: 0,
    config: { damping: 10, stiffness: 120, mass: 0.6 },
  });

  // ── 2번째 줄: 왼쪽에서 슬라이드+바운스 ──
  const val2X = spring({
    frame: Math.max(0, frame - 35), fps, from: -300, to: 0,
    config: { damping: 9, stiffness: 80, mass: 0.8 },
  });
  const val2Op = interpolate(frame, [35, 50], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const val2Scale = spring({
    frame: Math.max(0, frame - 35), fps, from: 0.8, to: 1,
    config: { damping: 8, stiffness: 100, mass: 0.6 },
  });

  // ── 텍스트 글로우 ──
  const textGlow = frame > 55
    ? interpolate((frame - 55) % 80, [0, 40, 80], [0, 0.8, 0], {
        easing: Easing.inOut(Easing.sin),
      })
    : 0;

  // ── 언더라인 ──
  const underlineW = interpolate(frame, [55, 80], [0, 900], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const underlineGlow = interpolate(frame, [55, 70, 90], [0, 1, 0.3], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── 서브텍스트 ──
  const subOp = interpolate(frame, [85, 100], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const subY = spring({
    frame: Math.max(0, frame - 85), fps, from: 50, to: 0,
    config: { damping: 10, stiffness: 100, mass: 0.6 },
  });
  const subScale = spring({
    frame: Math.max(0, frame - 85), fps, from: 0.9, to: 1,
    config: { damping: 12, stiffness: 140, mass: 0.5 },
  });

  // ── 칩 ──
  const chips = [
    { label: "회고 아카이빙", delay: 105, color: "#3B6FE8" },
    { label: "회고 생성", delay: 118, color: "#2E7D32" },
    { label: "AI 어시스턴트", delay: 131, color: "#E65100" },
    { label: "인사이트 분석", delay: 144, color: "#7B1FA2" },
  ];

  // ── 아웃 전환 ──
  const DURATION = 240;
  const outStart = DURATION - 40;
  const outOpacity = interpolate(frame, [outStart, DURATION - 5], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const outScale = interpolate(frame, [outStart, DURATION - 5], [1, 1.08], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // ── 배경 장식 ──
  const circle1X = interpolate(frame % 300, [0, 150, 300], [0, 40, 0], {
    easing: Easing.inOut(Easing.sin),
  });
  const circle2Y = interpolate(frame % 240, [0, 120, 240], [0, -30, 0], {
    easing: Easing.inOut(Easing.sin),
  });

  // 파티클
  const particles = [
    { x: 150, y: 180, size: 8, delay: 20, speed: 140, dx: 15 },
    { x: 1750, y: 250, size: 10, delay: 30, speed: 110, dx: -20 },
    { x: 350, y: 750, size: 6, delay: 40, speed: 170, dx: 10 },
    { x: 1550, y: 650, size: 9, delay: 50, speed: 130, dx: -15 },
    { x: 960, y: 120, size: 5, delay: 25, speed: 160, dx: 8 },
    { x: 250, y: 450, size: 7, delay: 35, speed: 150, dx: 12 },
    { x: 1650, y: 450, size: 6, delay: 45, speed: 120, dx: -10 },
    { x: 800, y: 850, size: 8, delay: 55, speed: 100, dx: 18 },
  ];

  // 대각선 그리드
  const gridOffset = interpolate(frame, [0, 240], [0, -300], {
    extrapolateRight: "clamp",
  });
  const gridOp = interpolate(frame, [10, 40], [0, 0.04], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // 임팩트 링
  const ringScale1 = interpolate(frame, [5, 50], [0, 3], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const ringOp1 = interpolate(frame, [5, 50], [0.2, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ringScale2 = interpolate(frame, [15, 60], [0, 2.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const ringOp2 = interpolate(frame, [15, 60], [0.15, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      width: "100%", height: "100%",
      background: `linear-gradient(${bgAngle}deg, #FFFFFF ${0 + bgPulse * 3}%, #F8FAFF 35%, #F0F4FF 65%, #EDF2FF 100%)`,
      position: "relative", overflow: "hidden",
      fontFamily: "Pretendard, -apple-system, sans-serif",
    }}>

      {/* 플래시 */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundColor: "rgba(59,111,232,0.15)",
        opacity: flashOp, pointerEvents: "none",
      }}/>

      {/* 임팩트 링 */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 400, height: 400, borderRadius: "50%",
        border: "2px solid rgba(59,111,232,0.3)",
        transform: `translate(-50%, -50%) scale(${ringScale1})`,
        opacity: ringOp1, pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 300, height: 300, borderRadius: "50%",
        border: "1.5px solid rgba(59,111,232,0.2)",
        transform: `translate(-50%, -50%) scale(${ringScale2})`,
        opacity: ringOp2, pointerEvents: "none",
      }}/>

      {/* 대각선 라인 스윕 */}
      {[0, 1, 2].map((i) => (
        <div key={`line-${i}`} style={{
          position: "absolute",
          top: 0, left: lineSweep + i * 80 - 100,
          width: 3, height: "150%",
          backgroundColor: `rgba(59,111,232,${0.15 - i * 0.03})`,
          transform: "rotate(-25deg)",
          transformOrigin: "top left",
          opacity: lineSweepOp, pointerEvents: "none",
        }}/>
      ))}

      {/* 대각선 그리드 */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={`grid-${i}`} style={{
          position: "absolute",
          top: gridOffset + i * 130, left: -200,
          width: 2600, height: 1,
          backgroundColor: "rgba(59,111,232,1)",
          transform: "rotate(-30deg)", transformOrigin: "center",
          opacity: gridOp, pointerEvents: "none",
        }}/>
      ))}

      {/* 배경 글로우 원 */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: 1400, height: 1400, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(59,111,232,${0.06 + bgPulse * 0.04}) 0%, transparent 55%)`,
        pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", top: -150 + circle2Y, right: -100 + circle1X,
        width: 900, height: 900, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(59,111,232,${0.04 + bgPulse * 0.02}) 0%, transparent 60%)`,
        pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", bottom: -200, left: -50 + circle1X,
        width: 700, height: 700, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.03) 0%, transparent 70%)",
        pointerEvents: "none",
      }}/>

      {/* 파티클 */}
      {particles.map((p, i) => {
        const pOp = interpolate(frame, [p.delay, p.delay + 20], [0, 0.4], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const pY = interpolate(frame % p.speed, [0, p.speed / 2, p.speed], [0, -20, 0], {
          easing: Easing.inOut(Easing.sin),
        });
        const pX = interpolate(frame % (p.speed * 2), [0, p.speed, p.speed * 2], [0, p.dx, 0], {
          easing: Easing.inOut(Easing.sin),
        });
        const pScale = i % 3 === 0
          ? interpolate(frame % 90, [0, 45, 90], [1, 1.5, 1], { easing: Easing.inOut(Easing.sin) })
          : 1;
        return (
          <div key={i} style={{
            position: "absolute", left: p.x + pX, top: p.y + pY,
            width: p.size * pScale, height: p.size * pScale, borderRadius: "50%",
            backgroundColor: i % 2 === 0 ? "rgba(59,111,232,0.2)" : "rgba(59,111,232,0.15)",
            opacity: pOp, pointerEvents: "none",
          }}/>
        );
      })}

      {/* 전체 아웃 전환 래퍼 */}
      <div style={{
        position: "absolute", inset: 0,
        opacity: outOpacity,
        transform: `scale(${outScale})`,
        transformOrigin: "center center",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>

        {/* 1줄 */}
        <div style={{
          transform: `scale(${val1Scale}) rotate(${val1Rotate}deg)`,
          opacity: val1Op,
        }}>
          <p style={{
            margin: 0, fontSize: 96, fontWeight: 800, color: "#1B2D5B",
            lineHeight: 1.3, textAlign: "center",
          }}>팀의 솔직한 회고를 기반으로</p>
        </div>

        {/* 2줄 */}
        <div style={{
          transform: `translateX(${val2X}px) scale(${val2Scale})`,
          opacity: val2Op,
        }}>
          <p style={{
            margin: 0, fontSize: 96, fontWeight: 800, color: "#3B6FE8",
            lineHeight: 1.3, textAlign: "center",
            textShadow: `0 0 ${textGlow * 40}px rgba(59,111,232,${textGlow * 0.5})`,
          }}>조직문화 개선과 성장까지.</p>
        </div>

        {/* 언더라인 */}
        <div style={{
          height: 5, width: underlineW,
          background: "linear-gradient(90deg, transparent, #3B6FE8, transparent)",
          borderRadius: 3, marginTop: 16,
          boxShadow: `0 0 ${underlineGlow * 20}px rgba(59,111,232,${underlineGlow * 0.6}), 0 0 ${underlineGlow * 40}px rgba(59,111,232,${underlineGlow * 0.2})`,
        }} />

        {/* 서브텍스트 */}
        <div style={{
          opacity: subOp,
          transform: `translateY(${subY}px) scale(${subScale})`,
          marginTop: 40,
        }}>
          <p style={{
            margin: 0, fontSize: 44, fontWeight: 500,
            color: "#5A6B8A", textAlign: "center",
            letterSpacing: "0.02em",
          }}>회고 생성부터 AI 인사이트 분석까지, 하나의 플랫폼에서</p>
        </div>

        {/* 기능 키워드 칩 */}
        <div style={{
          display: "flex", gap: 20, marginTop: 36,
          justifyContent: "center",
        }}>
          {chips.map((chip, i) => {
            const chipScale = spring({
              frame: Math.max(0, frame - chip.delay), fps,
              from: 0, to: 1,
              config: { damping: 7, stiffness: 120, mass: 0.6 },
            });
            const chipOp = interpolate(frame, [chip.delay, chip.delay + 10], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            const chipY = spring({
              frame: Math.max(0, frame - chip.delay), fps,
              from: 40, to: 0,
              config: { damping: 7, stiffness: 120, mass: 0.6 },
            });
            const floatY = frame > chip.delay + 30
              ? interpolate((frame - chip.delay) % 80, [0, 40, 80], [0, -6, 0], { easing: Easing.inOut(Easing.sin) })
              : 0;
            return (
              <div key={i} style={{
                opacity: chipOp,
                transform: `translateY(${chipY + floatY}px) scale(${chipScale})`,
              }}>
                <span style={{
                  display: "inline-block", padding: "18px 44px",
                  fontSize: 36, fontWeight: 600,
                  color: chip.color,
                  backgroundColor: `${chip.color}10`,
                  border: `2px solid ${chip.color}30`,
                  borderRadius: 32, whiteSpace: "nowrap",
                }}>{chip.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 하단 장식 바 */}
      <div style={{
        position: "absolute", bottom: 60, left: "50%",
        transform: "translateX(-50%)",
        width: interpolate(frame, [160, 200], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }),
        height: 2,
        background: "linear-gradient(90deg, transparent, rgba(59,111,232,0.3), transparent)",
        opacity: interpolate(frame, [160, 180], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        pointerEvents: "none",
      }}/>
      <MoaLogo />
    </div>
  );
};
