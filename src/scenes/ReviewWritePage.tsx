import React from 'react';
import { useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';

const COLORS = {
  bg: '#F9FAFB',
  white: '#FFFFFF',
  border: '#F3F4F5',
  borderDark: '#DEE0E4',
  text: '#191F28',
  textSub: '#333D4B',
  textMuted: '#6B7583',
  textLight: '#8B95A1',
  textPlaceholder: '#BEBFC6',
  blue: '#3182F6',
  blueLight: '#E8F3FF',
  chipBg: '#F3F4F5',
  gradientStart: '#3182F6',
  gradientEnd: '#A855F7',
};

// Right panel review entry
const ReviewEntry: React.FC<{
  date: string; title: string; method: string; badge?: string; badgeColor?: string; delay: number;
}> = ({ date, title, method, badge, badgeColor, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 15 } });
  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const x = interpolate(progress, [0, 1], [20, 0]);

  return (
    <div style={{
      padding: '16px 20px', borderBottom: `1px solid ${COLORS.border}`,
      opacity, transform: `translateX(${x}px)`,
    }}>
      <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 6 }}>{date}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>{title}</span>
        {badge && (
          <span style={{
            fontSize: 10, fontWeight: 700, color: COLORS.white,
            background: badgeColor, borderRadius: 3, padding: '2px 6px',
          }}>{badge}</span>
        )}
      </div>
      <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>{method}</div>
    </div>
  );
};

// Calendar day cell
const DayCell: React.FC<{ day: number; isToday?: boolean; hasReview?: boolean }> = ({ day, isToday, hasReview }) => (
  <div style={{
    width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: 8, fontSize: 13, fontWeight: isToday ? 700 : 400,
    color: isToday ? COLORS.white : hasReview ? COLORS.text : COLORS.textMuted,
    background: isToday ? COLORS.blue : 'transparent',
    position: 'relative',
  }}>
    {day}
    {hasReview && !isToday && (
      <div style={{
        position: 'absolute', bottom: 4, width: 4, height: 4,
        borderRadius: '50%', background: COLORS.blue,
      }} />
    )}
  </div>
);

export const ReviewWritePage: React.FC<{ startFrame?: number }> = ({ startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  // Popup card animation
  const popupDelay = 30;
  const popupProgress = spring({ frame: frame - popupDelay, fps, config: { damping: 14 } });
  const popupY = interpolate(popupProgress, [0, 1], [60, 0]);
  const popupOpacity = interpolate(popupProgress, [0, 1], [0, 1]);

  // AI button glow animation
  const glowPhase = Math.sin((frame - 60) * 0.05) * 0.5 + 0.5;

  // Calendar days
  const daysInMonth = 31;
  const firstDayOffset = 2; // 1월 starts on Wednesday (0=Sun)
  const reviewDays = [6, 10, 14, 16, 20, 22, 24];
  const today = 24;

  const calendarRows: number[][] = [];
  let currentRow: number[] = [];
  for (let i = 0; i < firstDayOffset; i++) currentRow.push(0);
  for (let d = 1; d <= daysInMonth; d++) {
    currentRow.push(d);
    if (currentRow.length === 7) {
      calendarRows.push(currentRow);
      currentRow = [];
    }
  }
  if (currentRow.length > 0) {
    while (currentRow.length < 7) currentRow.push(0);
    calendarRows.push(currentRow);
  }

  return (
    <div style={{
      width: 1920, height: 1080, background: COLORS.bg, fontFamily: 'Pretendard, -apple-system, sans-serif',
      position: 'relative', overflow: 'hidden', opacity: fadeIn,
    }}>
      {/* Top Nav Bar */}
      <div style={{
        width: 1920, height: 64, background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`,
        display: 'flex', alignItems: 'center', padding: '0 48px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1C8AFF, #055FFE)', borderRadius: '50%' }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: COLORS.text }}>moa</span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <span style={{ fontSize: 14, color: COLORS.textSub }}>회고 모아보기</span>
          <span style={{ fontSize: 14, color: COLORS.textSub }}>›</span>
          <span style={{ fontSize: 14, color: COLORS.text, fontWeight: 600 }}>오늘의 회고</span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ width: 36, height: 36, borderRadius: 8, background: '#E5E5E5' }} />
      </div>

      {/* Main Content - No sidebar */}
      <div style={{ display: 'flex', height: 920 }}>
        {/* Left content area */}
        <div style={{ flex: 1, padding: '44px 60px', overflow: 'hidden' }}>
          {/* Month selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>‹</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>1월</span>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>›</span>
          </div>

          {/* Calendar */}
          <div style={{ marginBottom: 36, maxWidth: 320 }}>
            <div style={{ display: 'flex', marginBottom: 8 }}>
              {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
                <div key={d} style={{
                  width: 40, textAlign: 'center', fontSize: 11, color: COLORS.textMuted, fontWeight: 500,
                }}>{d}</div>
              ))}
            </div>
            {calendarRows.map((row, ri) => (
              <div key={ri} style={{ display: 'flex' }}>
                {row.map((day, ci) => (
                  <div key={ci} style={{ width: 40, height: 40 }}>
                    {day > 0 && (
                      <DayCell day={day} isToday={day === today} hasReview={reviewDays.includes(day)} />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Search/input area */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 20px', background: COLORS.white, borderRadius: 10,
            border: `1px solid ${COLORS.border}`, marginBottom: 32, maxWidth: 480,
          }}>
            <span style={{ fontSize: 14, color: COLORS.textPlaceholder }}>🔍</span>
            <span style={{ fontSize: 14, color: COLORS.textPlaceholder }}>회고 검색...</span>
          </div>

          {/* AI 회고 작성 도우미 Button */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            padding: '16px 32px', borderRadius: 12,
            background: COLORS.white,
            border: '2px solid transparent',
            backgroundClip: 'padding-box',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: `0 0 0 2px ${COLORS.gradientStart}${Math.round(40 + glowPhase * 30).toString(16)}`,
          }}>
            <div style={{
              position: 'absolute', top: -2, left: -2, right: -2, bottom: -2,
              background: `linear-gradient(135deg, ${COLORS.gradientStart}, ${COLORS.gradientEnd})`,
              borderRadius: 14, zIndex: 0, opacity: 0.15 + glowPhase * 0.1,
            }} />
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              background: COLORS.white, borderRadius: 10, zIndex: 1,
            }} />
            <span style={{ position: 'relative', zIndex: 2, fontSize: 15, fontWeight: 600, color: COLORS.blue }}>
              ✦ AI 회고 작성 도우미로 작성하기
            </span>
          </div>
        </div>

        {/* Right panel - Review entries by date */}
        <div style={{
          width: 420, background: COLORS.white, borderLeft: `1px solid ${COLORS.border}`,
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{
            padding: '20px 24px', borderBottom: `1px solid ${COLORS.border}`,
            fontSize: 15, fontWeight: 700, color: COLORS.text,
          }}>
            회고 기록
          </div>
          <ReviewEntry
            date="2026.01.24" title="오늘의 회고" method="자유회고"
            badge="오늘" badgeColor={COLORS.blue} delay={15}
          />
          <ReviewEntry
            date="2026.01.22" title="디자인 회고" method="자유회고"
            badge="D-2" badgeColor="#E5484D" delay={22}
          />
          <ReviewEntry
            date="2026.01.20" title="2차 스프린트 회고" method="KPT"
            badge="D+3" badgeColor="#3182F6" delay={28}
          />
          <ReviewEntry
            date="2026.01.16" title="1차 스프린트 회고" method="PMI"
            badge="D+4" badgeColor="#30A46C" delay={34}
          />
          <ReviewEntry
            date="2026.01.14" title="킥오프 미팅 회고" method="4L"
            delay={40}
          />
          <ReviewEntry
            date="2026.01.10" title="프로젝트 기획 회고" method="KPT"
            delay={46}
          />
          <ReviewEntry
            date="2026.01.06" title="온보딩 회고" method="자유회고"
            delay={52}
          />
        </div>
      </div>

      {/* Popup card - project detail */}
      <div style={{
        position: 'absolute', bottom: 110, left: 60,
        width: 380, background: COLORS.white, borderRadius: 14,
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        transform: `translateY(${popupY}px)`, opacity: popupOpacity,
        overflow: 'hidden',
      }}>
        <div style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{
              fontSize: 11, fontWeight: 700, color: COLORS.white, background: COLORS.blue,
              borderRadius: 4, padding: '3px 8px',
            }}>오늘</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>오늘의 회고</span>
          </div>
          <div style={{ fontSize: 13, color: COLORS.textMuted, marginBottom: 8 }}>자유회고 · 2026.01.24</div>
          <div style={{ fontSize: 13, color: COLORS.textSub, lineHeight: 1.6 }}>
            오늘 진행한 작업과 느낀점을 자유롭게 작성해보세요.
          </div>
        </div>
        <div style={{
          padding: '14px 24px', borderTop: `1px solid ${COLORS.border}`,
          display: 'flex', justifyContent: 'flex-end',
        }}>
          <div style={{
            padding: '8px 20px', background: COLORS.blue, borderRadius: 8,
            fontSize: 13, fontWeight: 600, color: COLORS.white,
          }}>작성하기</div>
        </div>
      </div>

      {/* Bottom Nav */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 96,
        background: COLORS.white, borderTop: `1px solid ${COLORS.border}`,
        display: 'flex', alignItems: 'center', padding: '0 44px',
      }}>
        <div style={{
          padding: '14px 24px', background: COLORS.blueLight, borderRadius: 10,
          fontSize: 14, fontWeight: 600, color: COLORS.blue,
          border: `1px solid ${COLORS.blue}`,
        }}>홈 / 오늘회고</div>
        <div style={{ flex: 1 }} />
        <div style={{
          padding: '14px 28px', background: COLORS.blue, borderRadius: 10,
          fontSize: 14, fontWeight: 600, color: COLORS.white,
        }}>회고 작성하기</div>
      </div>
    </div>
  );
};
