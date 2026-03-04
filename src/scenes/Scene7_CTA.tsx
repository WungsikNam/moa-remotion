import React from 'react';
// ...existing code for imports...

export const Scene7_CTA: React.FC = () => {
  // Placeholder for CTA closing scene
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #E8F1FD 0%, #1E2A4A 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Pretendard',
      }}
    >
      <div style={{color: '#fff', fontWeight: 800, fontSize: 80, marginBottom: 32, textAlign: 'center', wordBreak: 'keep-all', opacity: 1, transform: 'scale(1)'}}>
        moa
      </div>
      <div style={{color: '#fff', fontWeight: 700, fontSize: 32, marginBottom: 24, textAlign: 'center', wordBreak: 'keep-all'}}>
        모아를 통해 팀원들과 함께 성장하고,<br />새로운 경험을 만들어보세요.
      </div>
      <button style={{background: '#3B6FE8', color: '#fff', border: 'none', borderRadius: 9999, padding: '16px 48px', fontWeight: 700, fontSize: 24, cursor: 'pointer', animation: 'pulse 1s infinite'}}>
        지금 시작하기
      </button>
    </div>
  );
};
