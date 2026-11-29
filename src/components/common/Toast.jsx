export default function Toast({ message }) {
  if (!message) return null

  return (
    <p
      role="status"
      style={{
        margin: '12px 0 0',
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