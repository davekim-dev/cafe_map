import { STATUS_COLORS, STATUS_LABELS } from '../../services/displayStatus.js'

export default function StatusBadge({ level }) {
  const status = Object.hasOwn(STATUS_LABELS, level) ? level : 'unknown'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      border: `1px solid ${STATUS_COLORS[status]}`,
      borderRadius: '999px',
      color: '#1F1A17',
      fontSize: '14px',
      fontWeight: 600,
    }}>
      <span
        aria-hidden="true"
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: STATUS_COLORS[status],
        }}
      />
      {STATUS_LABELS[status]}
    </span>
  )
}