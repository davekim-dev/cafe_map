// 사장 홈 `/owner` — 담당: 프런트 B
// 내 카페의 상태, 좌석, 홍보 노출을 바꾸고 저장 결과를 안내해요.
import { useEffect, useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { logout } from '../../services/auth.js'
import { changeSeats, getSubscriberCount, setCafeStatus, setVisibility } from '../../services/owner.js'
import { getDisplayStatus, LEVELS, STATUS_COLORS, STATUS_LABELS } from '../../services/displayStatus.js'
import Stepper from '../../components/common/Stepper.jsx'
import Switch from '../../components/common/Switch.jsx'
import Button from '../../components/common/Button.jsx'
import Toast from '../../components/common/Toast.jsx'

export default function OwnerHomePage() {
  const cafe = useOutletContext()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [error, setError] = useState('')
  const [count, setCount] = useState(null)
  const visible = cafe.visibility !== 'paused'
  const seats = cafe.seats?.available ?? 0
  const total = cafe.seats?.total ?? 0
  const status = getDisplayStatus(cafe)
  useEffect(() => {
    let active = true
    getSubscriberCount(cafe.id).then(n => { if (active) setCount(n) })
      .catch(() => { if (active) setCount(null) })
    return () => { active = false }
  }, [cafe.id])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  // 실제 저장이 끝난 뒤에만 성공 문구를 표시해요.
  async function update(action, message) {
    if (busy) return
    setBusy(true)
    setNotice('')
    setError('')
    try {
      await action()
      setNotice(message)
    } catch (err) {
      setError(err.message || '저장하지 못했어요. 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  // 상태와 좌석의 동기화는 팀 저장 함수가 처리하고 화면은 구독 결과만 표시해요.
  return (
    <main className="owner-page">
      <header className="owner-row">
        <h1>내 카페 관리</h1>
        <Button variant="outline" disabled={busy} onClick={() => update(logout, '')}>
          로그아웃
        </Button>
      </header>
      <p className="owner-sub">{cafe.name} · {cafe.address}</p>
      {error && <p role="alert">{error}</p>}

      <fieldset className="owner-card" disabled={busy || !visible}>
        <h2>지금 매장 상태를 알려주세요</h2>
        <p>
          {visible
            ? '여유로 바꾸면 구독 손님에게 알림이 표시돼요.'
            : '홍보가 중단됐어요. 아래 스위치를 켜면 다시 표시돼요.'}
        </p>
        <small>남은 좌석에 따라 상태가 자동으로 바뀌어요 (절반 이상 차면 보통, 3/4 이상 차면 혼잡)</small>
        <div className="owner-levels">
          {LEVELS.map(level => {
            const selected = cafe.status?.level === level
            const color = STATUS_COLORS[level]
            return (
              <button
                key={level}
                aria-pressed={selected}
                style={{
                  borderColor: color,
                  color: selected ? 'white' : color,
                  background: selected ? color : 'white',
                }}
                onClick={() => !selected && update(
                  () => setCafeStatus(cafe.id, level),
                  '매장 상태를 ‘' + STATUS_LABELS[level] + '’로 바꿨어요.'
                )}
              >
                {STATUS_LABELS[level]}
              </button>
            )
          })}
        </div>
        <small>{status.updatedText}</small>
      </fieldset>

      <fieldset className="owner-card owner-row" disabled={busy}>
        <div>
          <h2>남은 좌석</h2>
          <p>손님 화면에 그대로 보여요</p>
        </div>
        <div>
          <Stepper
            label="남은 좌석"
            value={seats}
            min={0}
            max={total}
            onChange={next => update(() => changeSeats(cafe.id, next - seats), '')}
          />
          <small>/ {total}석</small>
        </div>
      </fieldset>

      <fieldset className="owner-card" disabled={busy}>
        <label className="owner-row">
          <span>
            <strong>지도에 홍보 노출</strong>
            <small>워크인 손님이 많을 땐 잠시 꺼 두세요</small>
          </span>
          <Switch
            label="지도에 홍보 노출"
            checked={visible}
            onChange={next => update(
              () => setVisibility(cafe.id, next),
              next ? '홍보를 시작했어요.' : '홍보를 중단했어요.'
            )}
          />
        </label>
      </fieldset>

      <nav className="owner-card owner-links">
        {[
          ['/owner/edit', '카페 안내 수정', '대표 원두 · 머신 · 매장 특징'],
          ['/owner/reviews', '리뷰 관리', '손님 리뷰 확인 · 답글 작성'],
          ['/owner/preview', '손님 화면으로 보기', '지도에서 내 카페 확인'],
        ].map(([to, title, detail]) => (
          <Link key={to} to={to}>
            <strong>{title}</strong>
            <small>{detail}</small>
          </Link>
        ))}
      </nav>
      <p className="owner-count">
        🔔 여유 알림 구독 손님 {count === null ? '· 확인 중 또는 집계 불가' : count + '명'}
      </p>
      <Toast message={notice} />
    </main>
  )
}
