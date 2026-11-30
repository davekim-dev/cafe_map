// Toast 공통 부품 — 담당: 프런트 B
// 사용 예: <Toast message={notice} />
export default function Toast({ message }) {
  if (!message) return null

  return (
    <p
      role="status"
      style={{
        position: 'fixed',
        bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(min(100%, 430px) - 32px)',
        boxSizing: 'border-box',
        zIndex: 1000,
        pointerEvents: 'none',
        margin: 0,
        padding: '10px 16px',
        borderRadius: '999px',
        backgroundColor: '#231f1b',
        color: 'white',
        textAlign: 'center',
      }}
    >
      {message}
    </p>
  )
}
