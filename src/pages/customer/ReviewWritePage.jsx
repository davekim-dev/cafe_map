// 고객 리뷰 작성 화면(C4) — 담당: 프런트 A
// 손님이 키워드와 후기를 작성하고 실제 리뷰를 등록해요.

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import BackHeader from '../../components/common/BackHeader.jsx'
import Chip from '../../components/common/Chip.jsx'
import Button from '../../components/common/Button.jsx'
import { withParticle } from '../../components/customer/particle.js'
import { KEYWORD_GROUPS } from '../../constants/keywords.js'
import { useCafe } from '../../services/cafes.js'
import { postReview } from '../../services/reviews.js'

export default function ReviewWritePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  // 리뷰를 작성할 카페의 정보를 불러와요.
  const { cafe, loading, error } = useCafe(id)

  // 손님이 선택한 키워드와 작성한 글을 기억해요.
  const [selectedKeywords, setSelectedKeywords] = useState([])
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // 키워드를 다시 누르면 선택이 해제돼요.
  function toggleKeyword(keyword) {
    setSelectedKeywords((previous) =>
      previous.includes(keyword)
        ? previous.filter((item) => item !== keyword)
        : [...previous, keyword],
    )
  }

  // 카페 상세 화면으로 돌아가요.
  function goBack() {
    navigate(`/cafe/${id}`)
  }

  // 실제 리뷰를 등록해요.
  async function handleSubmit(event) {
    event.preventDefault()

    if (
      saving ||
      selectedKeywords.length === 0 ||
      cafe?.isPartner !== true
    ) return

    setSaving(true)
    setSubmitError('')

    try {
      // 팀원이 만든 리뷰 저장 기능을 사용해요.
      // 키워드 집계와 24시간 제한도 함께 처리돼요.
      await postReview(
        id,
        selectedKeywords,
        text.trim(),
      )

      // 등록에 성공하면 상세 화면으로 돌아가요.
          // 등록에 성공하면 감사 메시지와 함께 상세 화면으로 돌아가요.
    navigate(`/cafe/${id}`, {
      replace: true,
      state: {
        notice: '리뷰를 등록했어요. 감사합니다!',
      },
    })
    } catch (err) {
      // 24시간 제한 등의 오류를 화면에 표시해요.
      setSubmitError(
        err.message || '리뷰 등록에 실패했어요.',
      )
    } finally {
      setSaving(false)
    }
  }

  const canSubmit =
    selectedKeywords.length > 0 && !saving

  return (
    <main
      style={{
        minHeight: '100dvh',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        background: '#FFFFFF',
        color: 'var(--color-text)',
      }}
    >
      {/* 상단 제목과 뒤로가기 버튼 */}
      <div
        style={{
          padding: '12px 16px',
        }}
      >
        <BackHeader
          title="리뷰 쓰기"
          onBack={goBack}
        />
      </div>

      {loading ? (
        <p role="status" style={{ padding: '20px' }}>
          카페 정보를 불러오는 중이에요…
        </p>
      ) : error || !cafe ? (
        <p role="alert" style={{ padding: '20px' }}>
          카페 정보를 불러오지 못했어요.
        </p>
      ) : cafe.isPartner !== true ? (
        <p style={{ padding: '20px' }}>
          아직 가입하지 않은 카페는 리뷰를
          작성할 수 없어요.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '20px',
            gap: '24px',
          }}
        >
          {/* 카페 이름과 리뷰 작성 안내 */}
          <section>
            <h2
              style={{
                fontSize: '22px',
                margin: '0 0 8px',
              }}
            >
              {withParticle(cafe.name, '은/는')} 어땠나요?
            </h2>

            <p
              style={{
                color: 'var(--color-text-muted)',
                fontSize: '13px',
                margin: 0,
              }}
            >
              좋았던 점을 골라주세요
              (여러 개 선택)
            </p>
          </section>

          {/* 팀 공통 키워드 10개를 표시해요. */}
          <section
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            {KEYWORD_GROUPS.map((group) => (
              <div key={group.id}>
                <h3
                  style={{
                    fontSize: '13px',
                    color: 'var(--color-text-muted)',
                    margin: '0 0 10px',
                  }}
                >
                  {group.label}
                </h3>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    fontSize: '13px',
                  }}
                >
                  {group.keywords.map((keyword) => (
                    <Chip
                      key={keyword}
                      selected={selectedKeywords.includes(
                        keyword,
                      )}
                      onClick={() =>
                        toggleKeyword(keyword)
                      }
                    >
                      {keyword}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}

            <div
              style={{
                color: 'var(--color-text-muted)',
                fontSize: '12px',
              }}
            >
              선택한 키워드 {selectedKeywords.length}개
            </div>
          </section>

          {/* 선택 사항인 자유로운 후기 입력창 */}
          <section>
            <textarea
              aria-label="자세한 방문 후기"
              placeholder="자세한 후기를 남겨주세요 (선택)"
              value={text}
              onChange={(event) =>
                setText(event.target.value)
              }
              maxLength={500}
              rows={6}
              style={{
                width: '100%',
                minHeight: '160px',
                boxSizing: 'border-box',
                padding: '16px',
                border: 'none',
                borderRadius: '14px',
                background: '#F4F1ED',
                color: 'var(--color-text)',
                fontSize: '14px',
                fontFamily: 'inherit',
                lineHeight: 1.7,
                resize: 'vertical',
              }}
            />

            {/* 현재 작성한 글자 수 */}
            <div
              style={{
                textAlign: 'right',
                fontSize: '12px',
                color: 'var(--color-text-muted)',
                marginTop: '6px',
              }}
            >
              {text.length} / 500자
            </div>

            <p
              style={{
                fontSize: '12px',
                color: 'var(--color-text-muted)',
                lineHeight: 1.7,
              }}
            >
              파워 키워드는 선택한 키워드로 집계돼요.
              <br />
              같은 카페에는 24시간에 리뷰 1개만
              작성할 수 있어요.
            </p>
          </section>

          {/* 화면 아래쪽 리뷰 등록 버튼 */}
          <div style={{ marginTop: 'auto' }}>
                        {/* 등록 버튼을 가리지 않도록 오류를 위에 표시해요. */}
            {submitError && (
              <p
                role="alert"
                style={{
                  color: '#D64545',
                  fontSize: '13px',
                  textAlign: 'center',
                  lineHeight: 1.6,
                  margin: '0 0 12px',
                }}
              >
                {submitError}
              </p>
            )}<Button
              type="submit"
              disabled={!canSubmit}
              style={{
                width: '100%',
                minHeight: '48px',
                backgroundColor: canSubmit
                  ? 'var(--color-primary)'
                  : '#D8D0C8',
                border: 'none',
                color: '#FFFFFF',
                cursor: canSubmit
                  ? 'pointer'
                  : 'not-allowed',
              }}
            >
              {saving
                ? '리뷰 등록 중…'
                : '리뷰 등록하기'}
            </Button>
          </div>
        </form>
      )}
    </main>
  )
}