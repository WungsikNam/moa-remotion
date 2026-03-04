import React from 'react';
// ...existing code for imports...

export const Scene6_Analysis: React.FC = () => {
  // Placeholder for AI Analysis scene
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#F8F9FA',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Pretendard',
      }}
    >
      <div style={{fontWeight: 700, fontSize: 36, color: '#1B2D5B', marginBottom: 32, textAlign: 'center', wordBreak: 'keep-all'}}>
        회고가 끝나면, 진짜 인사이트가 시작됩니다
      </div>
      {/* TODO: Add tab UI, AI insight box, keyword and mission cards, etc. */}
      <div style={{background: '#fff', borderRadius: 16, padding: 32, minWidth: 600, minHeight: 300, boxShadow: '0 2px 8px rgba(30,42,74,0.08)', borderTop: '4px solid #3B6FE8'}}>
        <div style={{fontWeight: 700, fontSize: 22, color: '#3B6FE8', marginBottom: 16}}>
          ✦ YAPP WEB 3팀을 위한 AI 인사이트
        </div>
        <div style={{fontWeight: 700, fontSize: 22, color: '#3B6FE8', marginBottom: 16}}>
          이번 회고에서 팀은 목표 의식은 분명했지만, 에너지 관리 측면에서 공통적인 아쉬움이 드러났어요.
        </div>
        {/* TODO: Add keyword and mission cards with animations */}
      </div>
    </div>
  );
};
