// 지도 미리보기 `/owner/preview` — 담당: 프런트 B
// 내 카페 위치와 현재 상태를 손님에게 보이는 색으로 표시해요.
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { loadKakaoMap } from '../../services/kakaoLoader.js'
import { getDisplayStatus } from '../../services/displayStatus.js'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import BackHeader from '../../components/common/BackHeader.jsx'

export default function OwnerPreviewPage() {
  const cafe = useOutletContext()
  const navigate = useNavigate()
  const node = useRef(null)
  const [error, setError] = useState('')
  const status = getDisplayStatus(cafe)
  useEffect(() => {
    let active = true
    let marker
    const container = node.current
    loadKakaoMap().then(kakao => {
      if (!active) return
      const center = new kakao.maps.LatLng(cafe.lat, cafe.lng)
      const map = new kakao.maps.Map(container, { center, level: 3 })
      const dot = document.createElement('span')
      dot.className = 'owner-map-dot'
      dot.style.backgroundColor = status.color
      dot.textContent = '☕'
      dot.title = cafe.name
      marker = new kakao.maps.CustomOverlay({ map, position: center, content: dot })
    }).catch(() => { if (active) setError('지도를 불러오지 못했어요. 카카오맵 설정과 연결을 확인해 주세요.') })
    return () => {
      active = false
      marker?.setMap(null)
      container.replaceChildren()
    }
  }, [cafe.lat, cafe.lng, cafe.name, status.color])

  return (
    <main className="owner-page">
      <BackHeader title="손님 화면 미리보기" onBack={() => navigate('/owner')} />
      <div className="owner-preview-map" ref={node} aria-label="내 카페 지도" />
      {error && <p role="alert">{error}</p>}
      <section className="owner-card">
        <h2>{cafe.name}</h2>
        <p>{cafe.address}</p>
        <StatusBadge level={status.key} />
        <p>남은 좌석 {cafe.seats?.available ?? 0} / {cafe.seats?.total ?? 0}석</p>
        <p>{cafe.intro?.description}</p>
      </section>
    </main>
  )
}
