import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
} from "remotion";
import { MoaLogo } from "./MoaLogo";

// ─── Scene8: CTA ────────────────────────────────────────────────
export const Scene8 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 배경 그래디언트 회전 + 펄스 ──
  const bgAngle = interpolate(frame, [0, 480], [135, 200], {
    extrapolateRight: "clamp",
  });
  const bgPulse = interpolate(frame % 120, [0, 60, 120], [0, 0.15, 0], {
    easing: Easing.inOut(Easing.sin),
  });

  // ── 초반 플래시 ──
  const flashOp = interpolate(frame, [0, 8, 20], [0.3, 0.15, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── 배경 라인 그리드 ──
  const gridOffset = interpolate(frame, [0, 480], [0, -600], {
    extrapolateRight: "clamp",
  });
  const gridOp = interpolate(frame, [10, 40], [0, 0.04], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── 1줄: 스케일 업 + 살짝 회전 ──
  const line1Scale = spring({
    frame: Math.max(0, frame - 10), fps, from: 0.2, to: 1,
    config: { damping: 7, stiffness: 80, mass: 0.8 },
  });
  const line1Op = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const line1Rotate = spring({
    frame: Math.max(0, frame - 10), fps, from: -4, to: 0,
    config: { damping: 9, stiffness: 100, mass: 0.6 },
  });

  // ── 2줄: 오른쪽에서 슬라이드 + 바운스 ──
  const line2X = spring({
    frame: Math.max(0, frame - 30), fps, from: 400, to: 0,
    config: { damping: 8, stiffness: 70, mass: 0.9 },
  });
  const line2Op = interpolate(frame, [30, 50], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const line2Scale = spring({
    frame: Math.max(0, frame - 30), fps, from: 0.7, to: 1,
    config: { damping: 8, stiffness: 90, mass: 0.6 },
  });

  // ── 2줄 텍스트 글로우 ──
  const textGlow = frame > 55
    ? interpolate((frame - 55) % 80, [0, 40, 80], [0, 0.8, 0], {
        easing: Easing.inOut(Easing.sin),
      })
    : 0;

  // ── 언더라인 ──
  const underlineW = interpolate(frame, [50, 75], [0, 1100], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const underlineGlow = interpolate(frame, [50, 65, 90], [0, 1, 0.3], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const underlineH = interpolate(frame, [50, 65, 80], [8, 6, 4], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── 서브 카피 ──
  const subOp = interpolate(frame, [80, 100], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const subY = spring({
    frame: Math.max(0, frame - 80), fps, from: 50, to: 0,
    config: { damping: 9, stiffness: 90, mass: 0.7 },
  });
  const subScale = spring({
    frame: Math.max(0, frame - 80), fps, from: 0.85, to: 1,
    config: { damping: 12, stiffness: 130, mass: 0.5 },
  });

  // ── URL: 타이핑 효과 ──
  const urlText = "moaofficial.kr";
  const urlCharCount = Math.min(
    urlText.length,
    Math.floor(interpolate(frame, [110, 145], [0, urlText.length], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }))
  );
  const urlOp = interpolate(frame, [110, 115], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const cursorBlink = frame > 110
    ? interpolate((frame - 110) % 40, [0, 15, 20, 35, 40], [1, 1, 0, 0, 1])
    : 0;
  const urlGlow = frame > 150
    ? interpolate((frame - 150) % 100, [0, 50, 100], [0, 0.6, 0], {
        easing: Easing.inOut(Easing.sin),
      })
    : 0;

  // ── 파티클 ──
  const particles = [
    { x: 120, y: 150, size: 6, delay: 5, speed: 140, dx: 20, dy: -25 },
    { x: 1800, y: 200, size: 10, delay: 8, speed: 110, dx: -25, dy: -15 },
    { x: 300, y: 850, size: 5, delay: 12, speed: 170, dx: 15, dy: -20 },
    { x: 1600, y: 750, size: 8, delay: 15, speed: 130, dx: -18, dy: -22 },
    { x: 960, y: 100, size: 4, delay: 18, speed: 160, dx: 10, dy: -12 },
    { x: 180, y: 500, size: 7, delay: 10, speed: 150, dx: 22, dy: -18 },
    { x: 1700, y: 500, size: 5, delay: 20, speed: 120, dx: -12, dy: -25 },
    { x: 700, y: 900, size: 9, delay: 6, speed: 100, dx: 8, dy: -30 },
    { x: 1200, y: 80, size: 6, delay: 22, speed: 135, dx: -14, dy: -10 },
    { x: 500, y: 300, size: 4, delay: 25, speed: 180, dx: 18, dy: -15 },
    { x: 1400, y: 400, size: 7, delay: 14, speed: 145, dx: -20, dy: -20 },
    { x: 850, y: 700, size: 5, delay: 28, speed: 155, dx: 12, dy: -18 },
  ];

  // ── 임팩트 링 ──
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

  // ── 하단 장식 바 ──
  const barW = interpolate(frame, [160, 200], [0, 400], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const barOp = interpolate(frame, [160, 180], [0, 0.3], {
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

      {/* 대각선 그리드 */}
      {Array.from({ length: 15 }).map((_, i) => (
        <div key={`grid-${i}`} style={{
          position: "absolute",
          top: gridOffset + i * 120, left: -200,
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
        position: "absolute", top: -200, right: -300,
        width: 900, height: 900, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(59,111,232,${0.04 + bgPulse * 0.02}) 0%, transparent 60%)`,
        pointerEvents: "none",
      }}/>
      <div style={{
        position: "absolute", bottom: -250, left: -200,
        width: 700, height: 700, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,111,232,0.03) 0%, transparent 70%)",
        pointerEvents: "none",
      }}/>

      {/* 파티클 */}
      {particles.map((p, i) => {
        const pOp = interpolate(frame, [p.delay, p.delay + 25], [0, 0.4], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const pY = interpolate(frame % p.speed, [0, p.speed / 2, p.speed], [0, p.dy, 0], {
          easing: Easing.inOut(Easing.sin),
        });
        const pX = interpolate(frame % (p.speed * 1.5), [0, p.speed * 0.75, p.speed * 1.5], [0, p.dx, 0], {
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

      {/* 메인 콘텐츠 */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>

        {/* 1줄 */}
        <div style={{
          transform: `scale(${line1Scale}) rotate(${line1Rotate}deg)`,
          opacity: line1Op, textAlign: "center",
        }}>
          <p style={{
            margin: 0, fontSize: 96, fontWeight: 800,
            color: "#1B2D5B", lineHeight: 1.3,
          }}>팀의 솔직한 회고를 기반으로</p>
        </div>

        {/* 2줄 */}
        <div style={{
          transform: `translateX(${line2X}px) scale(${line2Scale})`,
          opacity: line2Op, textAlign: "center",
        }}>
          <p style={{
            margin: 0, fontSize: 96, fontWeight: 800,
            color: "#3B6FE8", lineHeight: 1.3,
            textShadow: `0 0 ${textGlow * 40}px rgba(59,111,232,${textGlow * 0.5})`,
          }}>조직문화 개선과 성장까지.</p>
        </div>

        {/* 언더라인 */}
        <div style={{
          height: underlineH, width: underlineW,
          background: "linear-gradient(90deg, transparent, #3B6FE8, transparent)",
          borderRadius: 3, marginTop: 16,
          boxShadow: `0 0 ${underlineGlow * 20}px rgba(59,111,232,${underlineGlow * 0.6}), 0 0 ${underlineGlow * 40}px rgba(59,111,232,${underlineGlow * 0.2})`,
        }} />

        {/* 서브 카피 */}
        <div style={{
          transform: `translateY(${subY}px) scale(${subScale})`,
          opacity: subOp, marginTop: 28,
        }}>
          <p style={{
            margin: 0, fontSize: 44, fontWeight: 500,
            color: "#5A6B8A", textAlign: "center",
            letterSpacing: "0.02em",
          }}>회고 생성부터 AI 인사이트 분석까지, 하나의 플랫폼에서</p>
        </div>

        {/* URL — 타이핑 + 커서 */}
        <div style={{
          opacity: urlOp, marginTop: 28,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <p style={{
            margin: 0, fontSize: 52, fontWeight: 500,
            color: "#1B2D5B",
            letterSpacing: "0.05em",
            textShadow: `0 0 ${urlGlow * 20}px rgba(59,111,232,${urlGlow * 0.3})`,
          }}>
            {urlText.slice(0, urlCharCount)}
          </p>
          {frame > 110 && urlCharCount < urlText.length && (
            <div style={{
              width: 3, height: 52, marginLeft: 2,
              backgroundColor: "#1B2D5B",
              opacity: cursorBlink,
            }}/>
          )}
          {urlCharCount >= urlText.length && (
            <div style={{
              width: 3, height: 52, marginLeft: 2,
              backgroundColor: "#1B2D5B",
              opacity: interpolate((frame - 145) % 50, [0, 20, 25, 45, 50], [1, 1, 0, 0, 1]),
            }}/>
          )}
        </div>
      </div>

      {/* 하단 장식 바 */}
      <div style={{
        position: "absolute", bottom: 60, left: "50%",
        transform: "translateX(-50%)",
        width: barW, height: 2,
        background: "linear-gradient(90deg, transparent, rgba(59,111,232,0.3), transparent)",
        opacity: barOp, pointerEvents: "none",
      }}/>
      <MoaLogo />
    </div>
  );
};
