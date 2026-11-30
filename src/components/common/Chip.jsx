// Chip 공통 부품 — 담당: 프런트 B
// 사용 예: <Chip selected={selected} onClick={toggle}>콘센트</Chip>
export default function Chip({ children, selected = false, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      style={{
        padding: '6px 12px',
        borderRadius: '999px',
        border: `1px solid ${selected ? '#5B3A29' : '#d8d0c8'}`,
        backgroundColor: selected ? '#5B3A29' : 'white',
        color: selected ? 'white' : '#5B3A29',
        font: 'inherit',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}
