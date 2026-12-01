// 고객 여유 알림 배너(C5) — 담당: 프런트 A
// 구독한 카페에 자리가 생기면 화면 위에 알림을 보여줘요.

import { useNavigate } from 'react-router-dom'
import { withParticle } from './particle.js'
export default function AlertBanner({
  alerts = [],
  dismiss,
}) {
  const navigate = useNavigate()

  // 알림이 없으면 아무것도 표시하지 않아요.
  const alert = alerts[0]

  if (!alert) return null

  // 실시간 알림과 못 본 알림의 문구를 구분해요.
 const message = alert.isMissed
  ? alert.minutesAgo === 0
    ? `${withParticle(alert.cafeName, '이/가')} 방금 여유로 바뀌었어요`
    : `${withParticle(alert.cafeName, '이/가')} ${alert.minutesAgo}분 전에 여유로 바뀌었어요`
  : `☕ ${alert.cafeName}에 자리가 생겼어요`

  // 알림을 확인하면 읽은 것으로 처리하고 상세로 이동해요.
  function handleOpen() {
    dismiss(alert.cafeId)
    navigate(`/cafe/${alert.cafeId}`)
  }

  return (
    <>
      {/* 위에서 부드럽게 내려오는 애니메이션 */}
      <style>{`
        @keyframes cafeAlertSlideDown {
          from {
            transform: translateY(-20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .customer-alert-banner {
          animation: cafeAlertSlideDown 0.3s ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .customer-alert-banner {
            animation: none;
          }
        }
      `}</style>

      <div
        key={alert.cafeId}
        className="customer-alert-banner"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px',
          marginBottom: '10px',
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid var(--color-border)',
          boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
        }}
      >
        {/* 알림을 누르면 해당 카페 상세 화면으로 이동 */}
        <button
          type="button"
          onClick={handleOpen}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flex: 1,
            minWidth: 0,
            padding: 0,
            border: 'none',
            background: 'transparent',
            textAlign: 'left',
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          {/* 카페 여유지도 로고 */}
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              flexShrink: 0,
              background: 'var(--color-primary)',
              color: '#FFFFFF',
              borderRadius: '10px',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            여
          </span>

          {/* 알림 내용 */}
          <span
            role="status"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <span
              style={{
                color: 'var(--color-text-muted)',
                fontSize: '11px',
              }}
            >
              카페 여유지도 ·{' '}
              {alert.isMissed ? '못 본 알림' : '지금'}
            </span>

            <strong
              style={{
                color: 'var(--color-text)',
                fontSize: '13px',
                lineHeight: 1.5,
              }}
            >
              {message}
            </strong>

            <span
              style={{
                color: 'var(--color-text-muted)',
                fontSize: '11px',
              }}
            >
              눌러서 카페 정보를 확인해 보세요.
            </span>
          </span>
        </button>

        {/* X 버튼을 누르면 알림만 닫아요. */}
        <button
          type="button"
          aria-label="알림 닫기"
          onClick={() => dismiss(alert.cafeId)}
          style={{
            width: '30px',
            height: '30px',
            flexShrink: 0,
            border: 'none',
            borderRadius: '50%',
            background: '#F4F1ED',
            color: 'var(--color-text-muted)',
            fontSize: '16px',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>
    </>
  )
}