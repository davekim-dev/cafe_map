import { useNavigate } from 'react-router-dom'
import BackHeader from '../../components/common/BackHeader.jsx'
import Chip from '../../components/common/Chip.jsx'
import Button from '../../components/common/Button.jsx'
import { useState } from 'react'

export default function OwnerEditPage() {
  const navigate = useNavigate()
  const [selectedFeatures, setSelectedFeatures] = useState([])
  const [saveMessage, setSaveMessage] = useState('')
  function handleSubmit(event) {
  event.preventDefault()
  const form = new FormData(event.currentTarget)

  const cafeIntro = {
    beans: form.get('beans').trim(),
    machine: form.get('machine').trim(),
    description: form.get('description').trim(),
    totalSeats: Number(form.get('totalSeats')),
    features: selectedFeatures,
  }

setSaveMessage(`전체 좌석 ${cafeIntro.totalSeats}석을 입력했어요. 아직 저장 전이에요.`)
}

  return (
    <main style={{
      minHeight: '100dvh',
      padding: '20px',
      boxSizing: 'border-box',
      backgroundColor: 'white',
    }}>
      <BackHeader title="카페 안내 수정" onBack={() => navigate('/owner')} />
<form onSubmit={handleSubmit}>
      <label style={{ display: 'grid', gap: '6px', marginTop: '24px' }}>
        <strong style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
          대표 원두
        </strong>
        <input
          type="text"
         name="beans"
          defaultValue="에티오피아 예가체프 블렌드"
          style={{
            padding: '14px 16px',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            font: 'inherit',
          }}
        />
      </label>
    <label style={{ display: 'grid', gap: '6px', marginTop: '20px' }}>
  <strong style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
    커피 머신
  </strong>
  <input
    type="text"
    name="machine"
    defaultValue="라마르조꼬 리네아 PB"
    style={{
      padding: '14px 16px',
      border: '1px solid var(--color-border)',
      borderRadius: '12px',
      font: 'inherit',
    }}
  />
</label>
<label style={{ display: 'grid', gap: '6px', marginTop: '20px' }}>
  <strong style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
    사장님 한마디
  </strong>
  <textarea
    rows={3}
    name="description"
    defaultValue="오래 공부하셔도 괜찮아요. 오후 2~5시가 가장 한가해요!"
    style={{
      padding: '14px 16px',
      border: '1px solid var(--color-border)',
      borderRadius: '12px',
      font: 'inherit',
      lineHeight: 1.5,
      resize: 'vertical',
    }}
  />
</label>
<label style={{ display: 'grid', gap: '6px', marginTop: '20px' }}>
  <strong style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
    전체 좌석 수
  </strong>
  <span style={{
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '14px 16px',
    border: '1px solid var(--color-border)',
    borderRadius: '12px',
  }}>
    <input
      type="number"
      min={1}
      max={500}
      required
      step={1}
      name="totalSeats"
      defaultValue={30}
      style={{ width: '5ch', border: 'none', font: 'inherit' }}
    />
    <span>석</span>
  </span>
</label>
<section style={{ marginTop: '20px' }}>
  <h2 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--color-text-muted)' }}>
    매장 특징 (손님 필터에 쓰여요)
  </h2>
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
    {['공부하기 좋음', '콘센트 있음', '와이파이 있음'].map(feature => (
      <Chip
        key={feature}
        selected={selectedFeatures.includes(feature)}
        onClick={() => setSelectedFeatures(current =>
          current.includes(feature)
            ? current.filter(item => item !== feature)
            : [...current, feature]
        )}
      >
        {feature}
      </Chip>
    ))}
  </div>
</section>
<Button
  type="submit"
  style={{ width: '100%', minHeight: '52px', marginTop: '32px' }}
>
  저장하기
</Button>
<p role="status">{saveMessage}</p>
</form>
    </main>
  )
}