// 고객 화면 공통 레이아웃 — 담당: 프런트 A
// 지도, 상세, 리뷰 화면 어디서든 여유 알림을 받을 수 있어요.

import { Outlet } from 'react-router-dom'
import AlertBanner from './AlertBanner.jsx'
import { useCafes } from '../../services/cafes.js'
import { useFreeAlerts } from '../../services/alerts.js'

export default function CustomerLayout() {
  // 고객 화면을 이동해도 카페 목록 구독을 유지해요.
  const { cafes } = useCafes()

  // 실제 카페 상태와 고객의 알림 구독 정보를 확인해요.
  const { alerts, dismiss } = useFreeAlerts(cafes)

  return (
    <>
      {/* 모든 고객 화면 위에 공통 알림을 표시해요. */}
      {alerts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            top: 'calc(16px + env(safe-area-inset-top, 0px))',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(min(100%, 430px) - 32px)',
            boxSizing: 'border-box',
            zIndex: 1100,
          }}
        >
          <AlertBanner
            alerts={alerts}
            dismiss={dismiss}
          />
        </div>
      )}

      {/* 현재 주소에 해당하는 고객 화면을 보여줘요. */}
      <Outlet />
    </>
  )
}