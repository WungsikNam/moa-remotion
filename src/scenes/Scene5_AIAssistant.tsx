import React from 'react';
// ...existing code for imports...

export const Scene5_AIAssistant: React.FC = () => {
  // Placeholder for AI Assistant scene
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
        회고 에이전트를 활용한 회고 작성
      </div>
      {/* TODO: Add detailed UI, typing animation, hint cards, etc. */}
      <div style={{background: '#E8F1FD', borderRadius: 16, padding: 32, minWidth: 600, minHeight: 300, boxShadow: '0 2px 8px rgba(30,42,74,0.08)'}}>
        <div style={{fontWeight: 600, fontSize: 20, color: '#1B2D5B', marginBottom: 16}}>
          프로젝트 진행 중 문제라고 판단한 점이 있나요?
        </div>
        <div style={{border: '2px solid #3B6FE8', borderRadius: 8, padding: 16, fontSize: 18, color: '#1B2D5B', marginBottom: 16}}>
          확실하게 공유된 일정이 없었던 것이 문제였던 것 같다.
        </div>
        <div style={{fontSize: 14, color: '#3B6FE8', fontWeight: 700, marginBottom: 8}}>
          ✦ 회고 어시스턴트
        </div>
        <div style={{display: 'flex', gap: 16}}>
          <div style={{background: '#fff', borderLeft: '4px solid #3B6FE8', borderRadius: 8, padding: 16, minWidth: 180, fontWeight: 500}}>
            시작 배경 구체화하기<br />마감 기한에 맞추기 위해 어떤 방식으로 준비했고 중간에 무엇을 조정했는지 덧붙이면 좋아요.
          </div>
          <div style={{background: '#fff', borderLeft: '4px solid #3B6FE8', borderRadius: 8, padding: 16, minWidth: 180, fontWeight: 500}}>
            과정에서의 변화 담기<br />오래전부터 시작했지만 끝까지 참여하는 과정에서 힘들었던 순간과 그때 선택한 대응을 함께 적으면 좋아요.
          </div>
          <div style={{background: '#fff', borderLeft: '4px solid #3B6FE8', borderRadius: 8, padding: 16, minWidth: 180, fontWeight: 500}}>
            결과의 의미 연결하기<br />끝까지 잘 참여했다는 결과가 스스로에게 어떤 의미였는지 한 문장으로 정리해 보면 좋아요.
          </div>
        </div>
        <button style={{marginTop: 24, background: '#3B6FE8', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 24px', fontWeight: 700, fontSize: 16, cursor: 'pointer', opacity: 0.8}}>
          다시 생성
        </button>
      </div>
    </div>
  );
};
