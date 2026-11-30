// Switch 공통 부품 — 담당: 프런트 B
// 사용 예: <Switch label="홍보 노출" checked={visible} onChange={setVisible} />
export default function Switch({ checked, onChange, label }) {
  return (
    <input
      type="checkbox"
      role="switch"
      aria-label={label}
      checked={checked}
      onChange={event => onChange(event.target.checked)}
      style={{
        appearance: 'none',
        width: '54px',
        height: '32px',
        flexShrink: 0,
        border: 'none',
        borderRadius: '999px',
        backgroundColor: checked ? '#543d2d' : '#aaa49e',
        backgroundImage: 'radial-gradient(circle, white 0 11px, transparent 12px)',
        backgroundSize: '28px 28px',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: checked ? 'right 2px center' : 'left 2px center',
        cursor: 'pointer',
      }}
    />
  )
}
