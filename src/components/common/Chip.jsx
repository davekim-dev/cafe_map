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