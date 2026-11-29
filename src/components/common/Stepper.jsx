export default function Stepper({ value, min = 0, max, onChange, label = '수량' }) {
  const buttonStyle = {
    width: '44px',
    height: '44px',
    border: 'none',
    borderRadius: '50%',
    fontSize: '24px',
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <button
        type="button"
        aria-label={`${label} 줄이기`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        style={{ ...buttonStyle, backgroundColor: '#f5f3ef', color: '#231f1b' }}
      >
        −
      </button>

      <strong style={{ fontSize: '30px', minWidth: '2ch', textAlign: 'center' }}>
        {value}
      </strong>

      <button
        type="button"
        aria-label={`${label} 늘리기`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        style={{ ...buttonStyle, backgroundColor: '#543d2d', color: 'white' }}
      >
        +
      </button>
    </div>
  )
}