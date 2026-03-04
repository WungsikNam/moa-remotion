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
};

const SidebarItem: React.FC<{ label: string; active?: boolean; hasPlus?: boolean }> = ({ label, active, hasPlus }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 20px', borderRadius: 10,
    background: active ? COLORS.chipBg : 'transparent',
    marginBottom: 4,
  }}>
    <span style={{ fontSize: 15, fontWeight: active ? 700 : 500, color: active ? COLORS.text : COLORS.textSub }}>{label}</span>
    {hasPlus && <span style={{ fontSize: 18, color: COLORS.textMuted }}>+</span>}
  </div>
);

const ReviewCard: React.FC<{
  badge: string; badgeColor: string; title: string; method: string; date: string;
  items: { time: string; label: string; type: string; count: string }[];
  delay: number;
}> = ({ badge, badgeColor, title, method, date, items, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 15 } });
  const y = interpolate(progress, [0, 1], [40, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  return (
    <div style={{
      width: 340, background: COLORS.white, borderRadius: 12, overflow: 'hidden',
      transform: `translateY(${y}px)`, opacity,
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    }}>
      <div style={{ padding: '20px 20px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: COLORS.white, background: badgeColor,
            borderRadius: 4, padding: '3px 10px',
          }}>{badge}</span>
          <span style={{ fontSize: 12, color: COLORS.textMuted }}>•••</span>
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text, marginBottom: 6 }}>{title}</div>
        <div style={{ fontSize: 13, color: COLORS.textMuted }}>{method} · {date}</div>
      </div>
      {items.map((item, i) => (
        <div key={i} style={{
          padding: '12px 20px', borderTop: `1px solid ${COLORS.border}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <span style={{ fontSize: 13, color: COLORS.textMuted, marginRight: 8 }}>{item.time}</span>
            <span style={{ fontSize: 14, color: COLORS.textSub }}>{item.label}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>{item.type}</span>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>{item.count}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export const HomeScreen: React.FC<{ cursorProgress?: number }> = ({ cursorProgress = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  // Cursor targets the "홈 / 오늘회고" button at bottom-left
  const cursorX = interpolate(cursorProgress, [0, 1], [900, 200]);
  const cursorY = interpolate(cursorProgress, [0, 1], [600, 1020]);
  const cursorOpacity = cursorProgress > 0 ? 1 : 0;

  // Button highlight when cursor approaches
  const buttonHighlight = cursorProgress > 0.85 ? interpolate(cursorProgress, [0.85, 1], [0, 1], { extrapolateRight: 'clamp' }) : 0;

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
          <span style={{ fontSize: 14, color: COLORS.text, fontWeight: 600 }}>1월 2주차 디자인 스프린트 회고</span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ width: 36, height: 36, borderRadius: 8, background: '#E5E5E5' }} />
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', height: 920 }}>
        {/* Sidebar */}
        <div style={{
          width: 280, background: COLORS.white, borderRight: `1px solid ${COLORS.border}`,
          padding: '20px 14px', display: 'flex', flexDirection: 'column',
        }}>
          <SidebarItem label="홈" hasPlus />
          <div style={{ height: 16 }} />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '14px 20px', borderRadius: 10, background: COLORS.chipBg,
            marginBottom: 4,
          }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.textSub }}>YAPP WEB7</span>
            <span style={{ marginLeft: 'auto', fontSize: 18, color: COLORS.textMuted }}>•••</span>
          </div>
          <SidebarItem label="회고 목록" />
          <SidebarItem label="생성형AI 학습 앱 프로젝트" />
          <SidebarItem label="팀 설정" />
          <div style={{ height: 28 }} />
          <SidebarItem label="디자인 스터디" />
          <SidebarItem label="온보딩 개선 스쿼드" />
          <SidebarItem label="결제 플로우 개선" />
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, padding: '44px 48px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
            <span style={{ fontSize: 30, fontWeight: 700, color: COLORS.text }}>YAPP WEB3 회고를 작성해보세요?</span>
          </div>

          <div style={{ display: 'flex', gap: 14, marginBottom: 28 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 24px', borderRadius: 8, background: COLORS.blue, color: COLORS.white,
              fontSize: 14, fontWeight: 600,
            }}>
              <span style={{ fontSize: 18 }}>+</span>
              <span>새 회고 추가하기</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            <span style={{ fontSize: 13, color: COLORS.textSub, padding: '7px 14px', background: COLORS.chipBg, borderRadius: 6 }}>전체 진행중</span>
            <span style={{ fontSize: 13, color: COLORS.textMuted, padding: '7px 14px' }}>MVP 피드백</span>
            <span style={{ fontSize: 13, color: COLORS.textMuted, padding: '7px 14px' }}>디자인</span>
          </div>

          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <ReviewCard
              badge="D+3" badgeColor="#3182F6"
              title="2차 스프린트 회고" method="KPT" date="2026.02.20"
              items={[
                { time: '3시간', label: '기술 스택 결정', type: 'KPT', count: '0/100' },
                { time: '5시간', label: 'API 설계 회의', type: 'KPT', count: '0/100' },
              ]}
              delay={10}
            />
            <ReviewCard
              badge="D-2" badgeColor="#E5484D"
              title="디자인 회고" method="자유회고" date="2026.02.22"
              items={[
                { time: '2시간', label: 'UI 리뷰', type: '자유', count: '0/100' },
                { time: '4시간', label: '디자인 시스템', type: '자유', count: '0/100' },
              ]}
              delay={18}
            />
            <ReviewCard
              badge="D+4" badgeColor="#30A46C"
              title="1차 스프린트 회고" method="PMI" date="2026.02.16"
              items={[
                { time: '1시간', label: '스프린트 리뷰', type: 'PMI', count: '16시간' },
                { time: '2시간', label: '기획 회의', type: 'PMI', count: '16시간' },
              ]}
              delay={26}
            />
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 96,
        background: COLORS.white, borderTop: `1px solid ${COLORS.border}`,
        display: 'flex', alignItems: 'center', padding: '0 44px',
      }}>
        <div style={{
          padding: '14px 24px', border: `1px solid ${COLORS.borderDark}`, borderRadius: 10,
          fontSize: 14, color: COLORS.textSub,
          background: buttonHighlight > 0 ? interpolate(buttonHighlight, [0, 1], [0, 0.06]).toString().replace(/^/, 'rgba(49,130,246,') + ')' : 'transparent',
          boxShadow: buttonHighlight > 0 ? `0 0 0 2px rgba(49,130,246,${buttonHighlight * 0.4})` : 'none',
          transition: 'none',
        }}>홈 / 오늘회고</div>
        <div style={{ flex: 1 }} />
        <div style={{
          padding: '14px 28px', background: COLORS.blue, borderRadius: 10,
          fontSize: 14, fontWeight: 600, color: COLORS.white,
        }}>회고 작성하기</div>
      </div>

      {/* Cursor */}
      {cursorOpacity > 0 && (
        <div style={{
          position: 'absolute', left: cursorX, top: cursorY,
          width: 24, height: 24, opacity: cursorOpacity,
          pointerEvents: 'none', zIndex: 100,
        }}>
          <svg width="24" height="24" viewBox="0 0 20 20" fill="none">
            <path d="M4 2L4 16L8 12L12 18L14 17L10 11L16 10L4 2Z" fill="#191F28" stroke="white" strokeWidth="1"/>
          </svg>
        </div>
      )}
    </div>
  );
};
