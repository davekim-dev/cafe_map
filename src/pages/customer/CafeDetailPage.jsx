// 고객 카페 상세 화면 — 담당: 프런트 A
// Figma C3, C3-B, C6 구현

import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import BackHeader from '../../components/common/BackHeader.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Button from '../../components/common/Button.jsx'
import Toast from '../../components/common/Toast.jsx'
import { useCafe } from '../../services/cafes.js'
import {
  getDisplayStatus,
  formatTimeAgo,
} from '../../services/displayStatus.js'
import { topKeywords } from '../../constants/keywords.js'
import { useReviews } from '../../services/reviews.js'
import {
  subscribeCafe,
  unsubscribeCafe,
  useIsSubscribed,
} from '../../services/alerts.js'
import { getPlaceInfo } from '../../services/kakaoPlaces.js'

// 화면에서 공통으로 사용할 디자인
const styles = {
  page: {
    minHeight: '100dvh',
    background: '#FFFFFF',
    color: 'var(--color-text)',
  },
  content: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  muted: {
    color: 'var(--color-text-muted)',
    fontSize: '12px',
    lineHeight: 1.7,
  },
  card: {
    padding: '16px',
    background: '#F4F1ED',
    borderRadius: '14px',
  },
  heading: {
    fontSize: '15px',
    fontWeight: 700,
    margin: '0 0 12px',
  },
  fullButton: {
    width: '100%',
    minHeight: '46px',
    fontSize: '13px',
    cursor: 'pointer',
  },
}

// 1. 가입 카페의 상세 정보
function PartnerDetail({ cafe }) {
  const navigate = useNavigate()
  const { reviews, loading, error } = useReviews(cafe.id)

  const {
    subscribed,
    loading: subscriptionLoading,
  } = useIsSubscribed(cafe.id)

  const [saving, setSaving] = useState(false)
  const [alertError, setAlertError] = useState('')
  const [now, setNow] = useState(() => new Date())

  // 화면을 열어 둔 동안 경과 시간도 갱신해요.
  useEffect(() => {
    const timer = setInterval(
      () => setNow(new Date()),
      60000,
    )
    return () => clearInterval(timer)
  }, [])

  // 혼잡도는 공통 함수를 통해 가져와요.
  const status = getDisplayStatus(cafe, now)
  const keywords = topKeywords(cafe, 3)

  const available = cafe.seats?.available
  const total = cafe.seats?.total

  // 좌석 막대에 표시할 사용 중인 좌석 비율
  const hasSeats =
    Number.isFinite(total) &&
    total > 0 &&
    Number.isFinite(available) &&
    available >= 0 &&
    available <= total

  const occupiedPercent = hasSeats
    ? ((total - available) / total) * 100
    : 0

  const maxKeywordCount = Math.max(
    1,
    ...keywords.map((item) => item.count),
  )

  // 실제 여유 알림 신청 및 취소
  async function toggleSubscription() {
    if (saving || subscriptionLoading) return

    setSaving(true)
    setAlertError('')

    try {
      if (subscribed) {
        await unsubscribeCafe(cafe.id)
      } else {
        await subscribeCafe(cafe.id)
      }
    } catch (err) {
      setAlertError(
        err.message || '알림 설정에 실패했어요.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {/* 현재 혼잡도와 남은 좌석 */}
      <section style={styles.card}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
          }}
        >
          <div>
            <div style={styles.muted}>지금 혼잡도</div>
            <strong
              style={{
                fontSize: '26px',
                color: status.color,
              }}
            >
              {status.label}
            </strong>
          </div>

          <div>
            <div style={styles.muted}>남은 좌석</div>
            <strong style={{ fontSize: '24px' }}>
              {hasSeats
                ? `${available} / ${total}석`
                : '정보 없음'}
            </strong>
          </div>
        </div>

        {/* 현재 사용 중인 좌석을 막대로 표현해요. */}
        {hasSeats && (
          <div
            role="progressbar"
            aria-label="사용 중인 좌석 비율"
            aria-valuenow={Math.round(occupiedPercent)}
            style={{
              height: '8px',
              borderRadius: '999px',
              background: '#E4DED7',
              overflow: 'hidden',
              margin: '14px 0 8px',
            }}
          >
            <div
              style={{
                width: `${occupiedPercent}%`,
                height: '100%',
                background: status.color,
                borderRadius: '999px',
                transition: 'width 0.3s',
              }}
            />
          </div>
        )}

        <div style={styles.muted}>
          {status.updatedText || '업데이트 정보 없음'}
        </div>
      </section>

      {/* 실제 여유 알림 구독 버튼 */}
      <div>
        <Button
          variant={subscribed ? 'primary' : 'outline'}
          onClick={toggleSubscription}
          disabled={saving || subscriptionLoading}
          aria-pressed={subscribed}
          style={styles.fullButton}
        >
          {saving || subscriptionLoading
            ? '확인 중…'
            : subscribed
              ? '✓ 알림 받는 중 · 여유가 되면 알려드려요'
              : '🔔 여유로 바뀌면 알림 받기'}
        </Button>

        {subscribed && (
          <div
            style={{
              ...styles.muted,
              textAlign: 'center',
              marginTop: '6px',
            }}
          >
            다시 누르면 알림을 취소할 수 있어요.
          </div>
        )}

        {alertError && (
          <p role="alert" style={{ color: '#D64545' }}>
            {alertError}
          </p>
        )}
      </div>

      {/* 사장님이 등록한 매장 안내 */}
      <section>
        <h2 style={styles.heading}>
          사장님의 카페 안내
        </h2>

        <div
          style={{
            padding: '14px',
            border: '1px solid var(--color-border)',
            borderRadius: '14px',
            fontSize: '13px',
            lineHeight: 1.8,
          }}
        >
          {[
            ['대표 원두', cafe.intro?.beans],
            ['커피 머신', cafe.intro?.machine],
            ['한마디', cafe.intro?.description],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                display: 'grid',
                gridTemplateColumns: '70px 1fr',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <span style={{ color: 'var(--color-text-muted)' }}>
                {label}
              </span>
              <span>
                {value || '아직 등록된 정보가 없어요.'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 리뷰와 파워 키워드 */}
      <section>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ fontSize: '15px', margin: 0 }}>
            방문자 리뷰
          </h2>

          <Button
            variant="outline"
            onClick={() =>
              navigate(`/cafe/${cafe.id}/review`)
            }
            style={{
              fontSize: '12px',
              borderRadius: '999px',
              padding: '6px 12px',
              cursor: 'pointer',
            }}
          >
            리뷰 쓰기 ›
          </Button>
        </div>

        {/* 많이 선택된 키워드 상위 3개 */}
        <div style={{ marginBottom: '20px' }}>
          {keywords.map(({ keyword, count }) => (
            <div
              key={keyword}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '10px',
                fontSize: '12px',
              }}
            >
              <span style={{ width: '80px' }}>
                {keyword}
              </span>

              <div
                style={{
                  flex: 1,
                  height: '7px',
                  background: '#F4F1ED',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${(count / maxKeywordCount) * 100}%`,
                    background: 'var(--color-primary)',
                    borderRadius: '999px',
                  }}
                />
              </div>

              <span style={{ color: 'var(--color-text-muted)' }}>
                {count}
              </span>
            </div>
          ))}

          {keywords.length === 0 && (
            <p style={styles.muted}>
              아직 등록된 키워드가 없어요.
            </p>
          )}
        </div>

        {/* 실제 방문자 리뷰 목록 */}
        {loading ? (
          <p style={styles.muted}>
            리뷰를 불러오는 중이에요…
          </p>
        ) : error ? (
          <p role="alert" style={styles.muted}>
            {error.message}
          </p>
        ) : reviews.length === 0 ? (
          <p style={styles.muted}>
            아직 작성된 리뷰가 없어요.
          </p>
        ) : (
          <>
            <div style={styles.muted}>
              최근 리뷰 {reviews.length}개
            </div>

            {reviews.map((review) => (
              <article
                key={review.id}
                style={{
                  padding: '14px 0',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <strong style={{ fontSize: '13px' }}>
                    {review.nickname || '손님'}
                  </strong>

                  <span style={styles.muted}>
                    {formatTimeAgo(review.createdAt, now)}
                  </span>
                </div>

                <div
                  style={{
                    color: 'var(--color-primary)',
                    fontSize: '12px',
                    marginTop: '6px',
                    fontWeight: 600,
                  }}
                >
                  {review.keywords
                    .map((keyword) => `#${keyword}`)
                    .join(' ')}
                </div>

                <p
                  style={{
                    fontSize: '13px',
                    lineHeight: 1.7,
                    overflowWrap: 'anywhere',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {review.text}
                </p>

                {/* 사장님이 답글을 작성한 경우 */}
                {review.ownerReply && (
                  <div
                    style={{
                      ...styles.card,
                      fontSize: '12px',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <strong>사장님 답글</strong>
                    <p>{review.ownerReply}</p>
                  </div>
                )}
              </article>
            ))}
          </>
        )}
      </section>
    </>
  )
}

// 2. 아직 가입하지 않은 카페의 상세 화면
function NonPartnerDetail({ cafe }) {
  const [place, setPlace] = useState(undefined)

  // 카카오에서 전화번호와 장소 정보를 찾아요.
  useEffect(() => {
    let cancelled = false

    getPlaceInfo(cafe)
      .then((info) => {
        if (!cancelled) setPlace(info)
      })
      .catch(() => {
        if (!cancelled) setPlace(null)
      })

    return () => {
      cancelled = true
    }
  }, [cafe])

  return (
    <>
      <section style={styles.card}>
        <strong>
          사장님이 아직 가입하지 않은 카페예요.
        </strong>

        <p style={styles.muted}>
          실시간 혼잡도와 좌석 정보는
          아직 제공되지 않아요.
        </p>
      </section>

      <section>
        <h2 style={styles.heading}>카페 기본 정보</h2>

        <p style={styles.muted}>
          주소: {place?.address || cafe.address || '정보 없음'}
        </p>

        <p style={styles.muted}>
          전화번호: {place?.phone || '정보 없음'}
        </p>

        {place === undefined && (
          <p style={styles.muted}>
            카카오맵에서 정보를 찾는 중이에요…
          </p>
        )}

        {place === null && (
          <p style={styles.muted}>
            추가 장소 정보를 찾지 못했어요.
          </p>
        )}

        {place?.placeUrl && (
          <a
            href={place.placeUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'block',
              textAlign: 'center',
              background: '#FEE500',
              color: 'var(--color-text)',
              padding: '14px',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            카카오맵에서 보기
          </a>
        )}
      </section>
    </>
  )
}
// 매장 사진을 보여주고, 사진이 없거나 오류가 나면
// 기존 임시 영역을 표시해요.
function CafePhoto({ cafe }) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      style={{
        height: '180px',
        background: '#D5C5B3',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#897766',
        fontSize: '13px',
        overflow: 'hidden',
      }}
    >
      {cafe.photoUrl && !failed ? (
        <img
          src={cafe.photoUrl}
          alt={`${cafe.name} 매장 사진`}
          onError={() => setFailed(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        '매장 사진'
      )}
    </div>
  )
}
// 3. 카페 상세 화면의 전체 구성
export default function CafeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
    const location = useLocation()

  // 리뷰 등록 후 전달받은 성공 안내를 기억해요.
  const [notice, setNotice] = useState(
    () => location.state?.notice || '',
  )

  // 새로고침해도 같은 안내가 다시 뜨지 않도록
  // 전달받은 화면 이동 정보를 비워요.
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      })
    }
  }, [location.pathname, location.state, navigate])

  // 성공 안내는 3초 후 자동으로 사라져요.
  useEffect(() => {
    if (!notice) return

    const timer = setTimeout(() => {
      setNotice('')
    }, 3000)

    return () => clearTimeout(timer)
  }, [notice])

  // 전체 카페가 아닌 선택한 카페 하나만 불러와요.
  const { cafe, loading, error } = useCafe(id)

  return (
    <main style={styles.page}>
      {/* 상단 뒤로가기 버튼 */}
      <div
        style={{
          padding: '10px 16px',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <BackHeader
          title={cafe?.name || '카페 상세'}
          onBack={() => navigate('/map')}
        />
      </div>

      {loading ? (
        <p role="status" style={{ padding: '20px' }}>
          카페 정보를 불러오는 중이에요…
        </p>
      ) : error ? (
        <p role="alert" style={{ padding: '20px' }}>
          카페 정보를 불러오지 못했어요.
        </p>
      ) : !cafe ? (
        <p style={{ padding: '20px' }}>
          카페 정보를 찾지 못했어요.
        </p>
      ) : (
        <>
                  {/* 실제 매장 사진 또는 임시 사진 영역 */}
        <CafePhoto
          key={`${cafe.id}:${cafe.photoUrl ?? ''}`}
          cafe={cafe}
        />

          <div style={styles.content}>
            {/* 카페 이름 및 기본 정보 */}
            <section>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '6px',
                }}
              >
                <h2
                  style={{
                    fontSize: '23px',
                    margin: 0,
                  }}
                >
                  {cafe.name}
                </h2>

                <StatusBadge
                  level={getDisplayStatus(cafe).key}
                />
              </div>

              <div style={styles.muted}>
                {cafe.hours
                  ? `영업시간 · ${cafe.hours}`
                  : '영업시간 정보 없음'}
              </div>

              <div style={styles.muted}>
                {cafe.address || '주소 정보 없음'}
              </div>
            </section>

            {/* 가입 여부에 따라 다른 화면을 보여줘요. */}
            {cafe.isPartner === true ? (
              <PartnerDetail key={cafe.id} cafe={cafe} />
            ) : (
              <NonPartnerDetail key={cafe.id} cafe={cafe} />
            )}
                    </div>
        </>
      )}

      {/* 리뷰 등록 성공 안내 */}
      <Toast message={notice} />
    </main>
  )
}