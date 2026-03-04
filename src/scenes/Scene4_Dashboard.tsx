import React from 'react';
// ...existing code for imports...

export const Scene4_Dashboard: React.FC = () => {
  // Placeholder for dashboard scene
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Pretendard',
      }}
    >
      <div style={{fontWeight: 700, fontSize: 36, color: '#1B2D5B', marginBottom: 32, textAlign: 'center', wordBreak: 'keep-all'}}>
        팀의 모든 회고를 한눈에
      </div>
      {/* TODO: Add BrowserMockup and KanbanCard components */}
      <div style={{width: 900, height: 500, background: '#F5F7FA', borderRadius: 24, boxShadow: '0 8px 32px rgba(30,42,74,0.08)', display: 'flex', overflow: 'hidden'}}>
        <div style={{width: 200, background: '#F5F7FA', padding: 24, borderRight: '1px solid #E8F1FD'}}>
          <div style={{marginBottom: 16, fontWeight: 600, color: '#1B2D5B'}}>디자인 스터디</div>
          <div style={{marginBottom: 16, fontWeight: 700, color: '#fff', background: '#3B6FE8', borderRadius: 8, padding: '8px 12px'}}>YAPP WEB 7</div>
          <div style={{marginBottom: 16, fontWeight: 600, color: '#1B2D5B'}}>온보딩 개선 스쿼드</div>
          <div style={{marginBottom: 16, fontWeight: 600, color: '#1B2D5B'}}>신규 유저 경험 개선</div>
          <div style={{fontWeight: 600, color: '#1B2D5B'}}>결제 플로우 개선</div>
        </div>
        <div style={{flex: 1, padding: 32}}>
          <div style={{fontWeight: 700, fontSize: 24, color: '#1B2D5B', marginBottom: 16}}>YAPP WEB 3팀</div>
          <button style={{background: '#3B6FE8', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 24px', fontWeight: 700, fontSize: 18, marginBottom: 24, cursor: 'pointer', animation: 'pulse 1s infinite'}}>
            + 회고 추가하기
          </button>
          <div style={{display: 'flex', gap: 24}}>
            <div style={{background: '#fff', borderRadius: 16, boxShadow: '0 2px 8px rgba(30,42,74,0.06)', padding: 16, minWidth: 180}}>
              진행중 3
            </div>
            <div style={{background: '#fff', borderRadius: 16, boxShadow: '0 2px 8px rgba(30,42,74,0.06)', padding: 16, minWidth: 180}}>
              임시저장 1
            </div>
            <div style={{background: '#fff', borderRadius: 16, boxShadow: '0 2px 8px rgba(30,42,74,0.06)', padding: 16, minWidth: 180}}>
              종료 1
            </div>
          </div>
          <div style={{display: 'flex', gap: 16, marginTop: 32}}>
            {/* TODO: Replace with KanbanCard components and staggered popup */}
            <div style={{background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(30,42,74,0.08)', padding: 16, minWidth: 220, fontWeight: 500}}>
              2차 스프린트 회고 / 오늘 배지 / KPT / 2026.02.20
            </div>
            <div style={{background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(30,42,74,0.08)', padding: 16, minWidth: 220, fontWeight: 500}}>
              디자인 회고 / D-2 배지 / 자유회고 / 2026.02.22
            </div>
            <div style={{background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(30,42,74,0.08)', padding: 16, minWidth: 220, fontWeight: 500}}>
              1차 스프린트 회고 / D+4 배지 / PMI / 2026.02.16
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
