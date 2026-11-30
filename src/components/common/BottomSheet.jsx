// BottomSheet 공통 부품 — 담당: 프런트 B
// 사용 예: <BottomSheet open={open} onClose={() => setOpen(false)} title="카페 정보">{content}</BottomSheet>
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
      className="bottom-sheet"
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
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
        padding: 0,
        border: 'none',
        borderRadius: '20px 20px 0 0',
        color: '#1F1A17',
        backgroundColor: 'white',
      }}
    >
      <div style={{ padding: '20px' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h2 style={{ flex: 1, margin: 0, fontSize: '18px' }}>{title}</h2>
          <button type="button" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
