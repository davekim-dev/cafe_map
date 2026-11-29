// 사장 홈 `/owner` — 담당: 프런트 B (Figma O1~O3)
// 만들 내용: 여유/보통/혼잡 버튼, 좌석 +/−, 홍보 노출 스위치, 구독 손님 수, 메뉴
// 지금은 "준비 중" 임시 화면이에요. 담당자가 이 파일을 실제 화면으로 바꿔 주세요.
import { Link } from 'react-router-dom'

import { useEffect, useState } from 'react'

export default function OwnerHomePage() {
  const [status, setStatus] = useState('혼잡')
  const [statusChanged, setStatusChanged] = useState(false)
  const [showNotice, setShowNotice] = useState(false)
  const [seats, setSeats] = useState(2)
  const [promotionOn, setPromotionOn] = useState(true)
useEffect(() => {
  if (!showNotice) return

  const timer = setTimeout(() => setShowNotice(false), 3000)
  return () => clearTimeout(timer)
}, [showNotice])
  return (
    <div className="placeholder">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
  <h1 style={{ margin: 0, fontSize: '26px', lineHeight: 1.3 }}>내 카페 관리</h1>
  <button
  type="button"
  style={{
    backgroundColor: 'white',
    border: '1px solid #e5dfd8',
    borderRadius: '999px',
    padding: '6px 16px',
    color: '#625b55',
    fontSize: '14px',
  }}
>
  로그아웃
</button>
</header>
      <p className="meta" style={{ margin: '4px 0 20px', fontSize: '14px', color: '#716a63' }}>
  카페 온기 · 흑석동
</p>
      <section style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '20px' }}>
  <h2 style={{ margin: 0, fontSize: '18px', lineHeight: 1.4 }}>
  지금 매장 상태를 알려주세요
</h2>
  <p style={{ margin: '4px 0 16px', fontSize: '14px', color: '#716a63' }}>
  여유로 바꾸면 구독 손님에게 알림이 가요
</p>
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
  {[
    { name: '여유', color: '#509b60' },
    { name: '보통', color: '#dfa21b' },
    { name: '혼잡', color: '#b9504b' },
  ].map(({ name, color }) => (
    <button
      key={name}
      type="button"
      onClick={() => {
  if (name === status) return
  setStatus(name)
  setStatusChanged(true)
  setShowNotice(name === '여유')
}}
      aria-pressed={status === name}
      style={{
        backgroundColor: status === name ? color : 'white',
        color: status === name ? 'white' : color,
        border: `1px solid ${color}`,
        borderRadius: '14px',
        minHeight: '80px',
        fontSize: '18px',
        fontWeight: 'bold',
      }}
    >
      {name}
    </button>
  ))}
</div>
<p style={{ margin: '10px 0 0', fontSize: '13px', color: '#716a63' }}>
  마지막 업데이트 · {statusChanged ? '방금 전' : '1분 전'}
</p>
</section>

<section style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '20px', marginTop: '12px' }}>
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
  <div>
   <h2 style={{ margin: 0, fontSize: '18px', lineHeight: 1.4 }}>남은 좌석</h2>
    <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#716a63' }}>
  손님 화면에 그대로 보여요
</p>
  </div>

  <div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <button
        type="button"
        aria-label="남은 좌석 줄이기"
        style={{ width: '44px', height: '44px', borderRadius: '50%', border: 'none', backgroundColor: '#f5f3ef', color: '#231f1b', fontSize: '24px' }}
        disabled={seats === 0}
        onClick={() => setSeats(n => n - 1)}
      >
        −
      </button>
      <strong style={{ fontSize: '30px', minWidth: '2ch', textAlign: 'center' }}>
  {seats}
</strong>
      <button
        type="button"
        aria-label="남은 좌석 늘리기"
        style={{ width: '44px', height: '44px', borderRadius: '50%', border: 'none', backgroundColor: '#543d2d', color: 'white', fontSize: '24px' }}
        disabled={seats === 30}
        onClick={() => setSeats(n => n + 1)}
      >
        +
      </button>
    </div>
    <p style={{ margin: '4px 0 0', textAlign: 'right', fontSize: '13px', color: '#716a63' }}>
  / 30석
</p>
  </div>
</div>
</section>
<section style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '20px', marginTop: '12px' }}>
 <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
  <span>
    <strong style={{ fontSize: '18px', lineHeight: 1.4 }}>지도에 홍보 노출</strong>
    <span style={{ display: 'block', marginTop: '4px', fontSize: '14px', color: '#716a63' }}>
      워크인 손님이 많을 땐 잠시 꺼 두세요
    </span>
  </span>
  <input
  type="checkbox"
  role="switch"
  aria-label="지도에 홍보 노출"
  checked={promotionOn}
  onChange={event => setPromotionOn(event.target.checked)}
  style={{
    appearance: 'none',
    width: '54px',
    height: '32px',
    flexShrink: 0,
    border: 'none',
    borderRadius: '999px',
    backgroundColor: promotionOn ? '#543d2d' : '#aaa49e',
    backgroundImage: 'radial-gradient(circle, white 0 11px, transparent 12px)',
    backgroundSize: '28px 28px',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: promotionOn ? 'right 2px center' : 'left 2px center',
    cursor: 'pointer',
  }}
/>
</label>
</section>
      {/* 임시 이동 링크: 화면 확인용. 실제 화면을 만들 때 지워도 돼요 */}
      <nav
  aria-label="카페 관리 메뉴"
  style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '8px 20px',
    marginTop: '12px',
  }}
>
  <Link to="/owner/edit">
    <strong>카페 안내 수정</strong>
    <p>대표 원두 · 머신 · 매장 특징</p>
  </Link>
  <Link to="/owner/reviews">
    <strong>리뷰 관리</strong>
    <p>리뷰 32 · 새 리뷰 2</p>
  </Link>
  <Link to="/owner/preview">
    <strong>손님 화면으로 보기</strong>
    <p>지도에 내 카페가 어떻게 보이는지</p>
  </Link>
</nav>
<p style={{
  display: 'inline-block',
  width: 'fit-content',
  margin: '16px 0 0',
  padding: '6px 12px',
  borderRadius: '999px',
  backgroundColor: '#f1ece6',
  color: '#543d2d',
  fontSize: '14px',
  fontWeight: 'bold',
}}>
  🔔 여유 알림 구독 손님 12명
</p>
{showNotice && (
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
    ✓ 매장 상태를 ‘여유’로 바꿨어요
  </p>
)}
    </div>
  )
}
