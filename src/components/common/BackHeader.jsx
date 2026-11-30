// BackHeader 공통 부품 — 담당: 프런트 B
// 사용 예: <BackHeader title="리뷰 관리" onBack={() => navigate("/owner")} />
export default function BackHeader({ title, onBack }) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <button
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
        style={{
          width: '44px',
          height: '44px',
          border: 'none',
          borderRadius: '50%',
          backgroundColor: '#f5f3ef',
          color: '#231f1b',
          fontSize: '26px',
          cursor: 'pointer',
        }}
      >
        ‹
      </button>
      <h1 style={{ margin: 0, fontSize: '22px' }}>{title}</h1>
    </header>
  )
}
