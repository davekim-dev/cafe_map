import { useEffect, useRef } from 'react'

export default function BottomSheet({ open, onClose, title, children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      style={{
        position: 'fixed',
        inset: 'auto 0 0',
        margin: '0 auto',
        width: '100%',
        maxWidth: '430px',
        maxHeight: '75vh',
        boxSizing: 'border-box',
        padding: '20px',
        border: 'none',
        borderRadius: '20px 20px 0 0',
        color: '#1F1A17',
        backgroundColor: 'white',
      }}
    >
      <header style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <h2 style={{ flex: 1, margin: 0, fontSize: '18px' }}>{title}</h2>
        <button type="button" onClick={onClose}>닫기</button>
      </header>
      {children}
    </dialog>
  )
}