// 고객 카페 요약 화면(C2) — 담당: 프런트 A
// 지도에서 카페 마커를 누르면 나타나는 정보창이에요.

import { useNavigate } from 'react-router-dom'
import BottomSheet from '../common/BottomSheet.jsx'
import StatusBadge from '../common/StatusBadge.jsx'
import Button from '../common/Button.jsx'
import { getDisplayStatus } from '../../services/displayStatus.js'
import { topKeywords } from '../../constants/keywords.js'

export default function CafeSheet({ cafe, onClose }) {
  const navigate = useNavigate()

  // 선택한 카페가 없으면 정보창을 표시하지 않아요.
  if (!cafe) return null

  // 팀장님이 만든 공통 함수로 혼잡도와 키워드를 가져와요.
  const status = getDisplayStatus(cafe)
  const keywords = topKeywords(cafe, 3)
  const isPartner = cafe.isPartner === true

  // 자세히 보기 버튼을 누르면 상세 화면으로 이동해요.
  function handleDetail() {
    onClose()
    navigate(`/cafe/${cafe.id}`)
  }

  return (
    <BottomSheet
      open={true}
      onClose={onClose}
      title={cafe.name}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          paddingTop: '12px',
          paddingBottom: '8px',
        }}
      >
        {/* 현재 혼잡도 */}
        <div>
          <StatusBadge level={status.key} />
        </div>

        {/* 카페 기본 정보 */}
        <div
          style={{
            fontSize: '13px',
            lineHeight: 1.8,
          }}
        >
          <div
            style={{
              fontWeight: 600,
              color: 'var(--color-text)',
            }}
          >
            {cafe.hours
              ? `영업시간 · ${cafe.hours}`
              : '영업시간 정보 없음'}
          </div>

          <div style={{ color: 'var(--color-text-muted)' }}>
            {cafe.category || '카페'}
          </div>

          <div style={{ color: 'var(--color-text-muted)' }}>
            {cafe.address || '주소 정보 없음'}
          </div>

          {/* 가입 카페만 좌석 정보를 보여줘요. */}
          {isPartner && (
            <div
              style={{
                marginTop: '6px',
                color: 'var(--color-primary)',
                fontWeight: 600,
              }}
            >
              남은 좌석 {cafe.seats?.available ?? '-'}석
              {' / '}
              전체 {cafe.seats?.total ?? '-'}석
            </div>
          )}
        </div>

        {isPartner ? (
          <>
            {/* 손님들이 가장 많이 선택한 키워드 3개 */}
            <div>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  marginBottom: '8px',
                }}
              >
                손님들이 꼽은 파워 키워드
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}
              >
                {keywords.length > 0 ? (
                  keywords.map(({ keyword, count }) => (
                    <span
                      key={keyword}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '999px',
                        background: 'var(--color-primary-light)',
                        color: 'var(--color-primary)',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      {keyword} {count}
                    </span>
                  ))
                ) : (
                  <span
                    style={{
                      fontSize: '12px',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    아직 등록된 키워드가 없어요.
                  </span>
                )}
              </div>
            </div>

            {/* 마지막 혼잡도 업데이트 시간 */}
            {status.updatedText && (
              <div
                style={{
                  color: 'var(--color-text-muted)',
                  fontSize: '12px',
                }}
              >
                {status.updatedText}
              </div>
            )}
          </>
        ) : (
          // 미가입 카페에는 없는 정보를 임의로 표시하지 않아요.
          <div
            style={{
              background: 'var(--color-background)',
              borderRadius: '12px',
              padding: '12px',
              fontSize: '13px',
              color: 'var(--color-text-muted)',
            }}
          >
            사장님이 아직 가입하지 않은 카페예요.
            <br />
            혼잡도와 좌석 정보는 제공되지 않아요.
          </div>
        )}

        {/* 카페 상세 화면으로 이동하는 버튼 */}
        <Button
          onClick={handleDetail}
          style={{
            width: '100%',
            minHeight: '48px',
            cursor: 'pointer',
          }}
        >
          자세히 보기
        </Button>
      </div>
    </BottomSheet>
  )
}