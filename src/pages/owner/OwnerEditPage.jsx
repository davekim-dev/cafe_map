// 카페 안내 수정 `/owner/edit` — 담당: 프런트 B
// 안내와 좌석 수를 저장한 뒤 사장 홈으로 돌아가요.
import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import BackHeader from '../../components/common/BackHeader.jsx'
import Button from '../../components/common/Button.jsx'
import { updateCafeIntro } from '../../services/owner.js'
import { topKeywords } from '../../constants/keywords.js'

export default function OwnerEditPage() {
  const cafe = useOutletContext()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const keywords = topKeywords(cafe, 10)
  async function save(event) {
    event.preventDefault()
    if (saving) return
    const form = new FormData(event.currentTarget)
    const values = Object.fromEntries(['beans', 'machine', 'description', 'hours'].map(key => [key, form.get(key).trim()]))
    values.totalSeats = Number(form.get('totalSeats'))
    setSaving(true)
    setError('')
    try {
      await updateCafeIntro(cafe.id, values)
      navigate('/owner', { replace: true, state: { notice: '카페 안내를 저장했어요.' } })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <main className="owner-page owner-paper">
      <BackHeader title="카페 안내 수정" onBack={() => !saving && navigate('/owner')} />
      <form key={cafe.id} onSubmit={save}>
        <fieldset disabled={saving} className="owner-fields">
          <label>
            대표 원두
            <input name="beans" maxLength={100} defaultValue={cafe.intro?.beans ?? ''} />
          </label>
          <label>
            커피 머신
            <input name="machine" maxLength={100} defaultValue={cafe.intro?.machine ?? ''} />
          </label>
          <label>
            사장님 한마디
            <textarea name="description" maxLength={500} rows={3} defaultValue={cafe.intro?.description ?? ''} />
          </label>
          <label>
            영업시간
            <input name="hours" maxLength={100} defaultValue={cafe.hours ?? ''} />
          </label>
          <label>
            전체 좌석 수
            <input type="number" name="totalSeats" required min={1} max={500} step={1} defaultValue={cafe.seats?.total} />
          </label>
          <section>
            <h2>매장 특징</h2>
            <p>손님이 리뷰에서 고른 키워드가 지도 필터에 반영돼요.</p>
            <div className="owner-tags">
              {keywords.length ? keywords.map(k => (
                <span key={k.keyword}>{k.keyword} {k.count}</span>
              )) : '아직 선택된 키워드가 없어요.'}
            </div>
          </section>
          {error && <p role="alert">{error}</p>}
          <Button type="submit">{saving ? '저장 중…' : '저장하기'}</Button>
        </fieldset>
      </form>
    </main>
  )
}
