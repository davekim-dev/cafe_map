// 리뷰 관리 `/owner/reviews` — 담당: 프런트 B
// 손님 리뷰를 읽고 사장님 답글을 작성하거나 수정해요.
import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { useReviews } from '../../services/reviews.js'
import { replyToReview } from '../../services/owner.js'
import { topKeywords } from '../../constants/keywords.js'
import BackHeader from '../../components/common/BackHeader.jsx'
import Button from '../../components/common/Button.jsx'

function Review({ review, cafeId }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  async function save(event) {
    event.preventDefault()
    if (!draft.trim() || saving) return
    setSaving(true)
    try {
      await replyToReview(cafeId, review.id, draft.trim())
      setEditing(false)
      setMessage('답글을 저장했어요.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  function startEditing() {
    setDraft(review.ownerReply || '')
    setMessage('')
    setEditing(true)
  }

  return (
    <article className="owner-card">
      <strong>{review.nickname || '손님'}</strong>
      <small>{review.createdAt?.toLocaleDateString('ko-KR')}</small>
      <div className="owner-tags">
        {review.keywords?.map(k => <span key={k}>{k}</span>)}
      </div>
      {review.text && <p>{review.text}</p>}
      {review.ownerReply && <blockquote>사장님 답글 · {review.ownerReply}</blockquote>}
      {editing ? (
        <form className="owner-fields" onSubmit={save}>
          <label>
            사장님 답글
            <textarea
              maxLength={300}
              required
              value={draft}
              onChange={e => setDraft(e.target.value)}
            />
          </label>
          <div className="owner-actions">
            <Button type="submit" disabled={saving || !draft.trim()}>답글 저장</Button>
            <Button variant="outline" disabled={saving} onClick={() => setEditing(false)}>취소</Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" onClick={startEditing}>
          {review.ownerReply ? '답글 수정' : '답글 쓰기'}
        </Button>
      )}
      <small role="status">{message}</small>
    </article>
  )
}

export default function OwnerReviewsPage() {
  const cafe = useOutletContext()
  const navigate = useNavigate()
  const { reviews, loading, error } = useReviews(cafe.id)
  const keywords = topKeywords(cafe)

  let list
  if (loading) list = <p>리뷰를 불러오는 중…</p>
  else if (error) list = <p role="alert">{error.message}</p>
  else if (!reviews.length) list = <p>아직 등록된 리뷰가 없어요.</p>
  else list = reviews.map(review => (
    <Review key={review.id} cafeId={cafe.id} review={review} />
  ))

  return (
    <main className="owner-page">
      <BackHeader title="리뷰 관리" onBack={() => navigate('/owner')} />
      <section className="owner-card">
        <h2>손님이 많이 고른 키워드</h2>
        <div className="owner-tags">
          {keywords.length ? keywords.map(k => (
            <span key={k.keyword}>{k.keyword} · {k.count}</span>
          )) : '아직 키워드가 없어요.'}
        </div>
      </section>
      <h2>최근 리뷰</h2>
      {list}
    </main>
  )
}
