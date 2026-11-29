export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  ...props
}) {
  const outlined = variant === 'outline'

  return (
    <button
      type={type}
      {...props}
      style={{
        padding: '10px 16px',
        border: '1px solid var(--color-primary)',
        borderRadius: '12px',
        backgroundColor: outlined ? 'white' : 'var(--color-primary)',
        color: outlined ? 'var(--color-primary)' : 'white',
        fontFamily: 'inherit',
        fontSize: '16px',
        fontWeight: 600,
        ...props.style,
      }}
    >
      {children}
    </button>
  )
}