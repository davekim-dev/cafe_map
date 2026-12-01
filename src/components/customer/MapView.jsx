// 고객 지도 화면 — 담당: 프런트 A
// 카카오 지도를 띄우고 카페의 위치와 혼잡도를 표시해요.

import { useEffect, useRef, useState } from 'react'
import { loadKakaoMap, CAU_CENTER } from '../../services/kakaoLoader.js'
import { getDisplayStatus } from '../../services/displayStatus.js'

export default function MapView({ cafes = [], onSelectCafe }) {
  const mapDivRef = useRef(null)
  const mapRef = useRef(null)
  const kakaoRef = useRef(null)

  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  // 1. 카카오 지도를 처음 한 번 불러와요.
  useEffect(() => {
    let cancelled = false

    loadKakaoMap()
      .then((kakao) => {
        if (cancelled || !mapDivRef.current) return

        kakaoRef.current = kakao

        // 중앙대학교를 중심으로 지도를 표시해요.
        mapRef.current = new kakao.maps.Map(mapDivRef.current, {
          center: new kakao.maps.LatLng(
            CAU_CENTER.lat,
            CAU_CENTER.lng,
          ),
          level: 5,
        })

        setReady(true)
      })
      .catch(() => {
        if (!cancelled) {
          setError('지도를 불러오지 못했어요.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // 2. 카페 목록이 바뀌면 지도 위의 마커도 갱신해요.
  useEffect(() => {
    const kakao = kakaoRef.current
    const map = mapRef.current

    if (!ready || !kakao || !map) return

    const overlays = []

    cafes.forEach((cafe) => {
      // 위치 정보가 없는 카페는 건너뛰어요.
      if (!Number.isFinite(cafe.lat) ||
          !Number.isFinite(cafe.lng)) return

      const status = getDisplayStatus(cafe)
      const isPartner = cafe.isPartner === true
      const size = isPartner ? 30 : 12

      const marker = document.createElement('button')

      marker.type = 'button'
      marker.title = cafe.name
      marker.setAttribute('aria-label', cafe.name)
      marker.textContent = isPartner ? '☕' : ''

      // 가입 카페는 혼잡도 색상, 미가입 카페는 회색으로 표시해요.
      Object.assign(marker.style, {
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: isPartner ? status.color : '#9AA0A6',
        border: '2px solid white',
        boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px',
        padding: '0',
        cursor: 'pointer',
      })

      // 나중에 마커를 누르면 카페 요약 화면을 열어요.
      marker.addEventListener('click', () => {
        onSelectCafe?.(cafe.id)
      })

      const overlay = new kakao.maps.CustomOverlay({
        map,
        position: new kakao.maps.LatLng(cafe.lat, cafe.lng),
        content: marker,
        zIndex: isPartner ? 10 : 1,
        clickable: true,
      })

      overlays.push(overlay)
            // 가입 카페에만 이름표를 추가해요.
      if (isPartner) {
        const label = document.createElement('button')

        label.type = 'button'
        label.textContent = cafe.name

        Object.assign(label.style, {
          padding: '4px 9px',
          borderRadius: '999px',
          background: '#FFFFFF',
          color: 'var(--color-text)',
          border: 'none',
          fontSize: '12px',
          fontWeight: '700',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
        })

        // 이름표를 눌러도 카페 정보창이 열려요.
        label.addEventListener('click', () => {
          onSelectCafe?.(cafe.id)
        })

        const labelOverlay = new kakao.maps.CustomOverlay({
          map,
          position: new kakao.maps.LatLng(cafe.lat, cafe.lng),
          content: label,
          yAnchor: -0.85,
          zIndex: 11,
          clickable: true,
        })

        overlays.push(labelOverlay)
      }
    })

    // 이전 마커를 제거해서 중복 표시를 방지해요.
    return () => {
      overlays.forEach((overlay) => overlay.setMap(null))
    }
  }, [cafes, ready, onSelectCafe])

  // 3. 실제 지도가 나타날 공간이에요.
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '300px',
        background: '#EAE6DD',
      }}
    >
      <div
        ref={mapDivRef}
        aria-label="카페 위치 지도"
        style={{
          position: 'absolute',
          inset: 0,
        }}
      />

      {!ready && (
        <div
          role="status"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'white',
            padding: '12px',
            borderRadius: '12px',
            zIndex: 20,
          }}
        >
          {error || '지도를 불러오는 중이에요…'}
        </div>
      )}
    </div>
  )
}