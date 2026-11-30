// Button 공통 부품 — 담당: 프런트 B
// 사용 예: <Button onClick={save}>저장하기</Button>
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
