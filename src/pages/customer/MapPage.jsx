// 고객 지도 홈 — 담당: 프런트 A
// 실제 카페 지도, 검색창, MY 버튼, 키워드 필터를 표시해요.

import { useState, useMemo } from 'react'
import MapView from '../../components/customer/MapView.jsx'
import CafeSheet from '../../components/customer/CafeSheet.jsx'

import Chip from '../../components/common/Chip.jsx'
import { useCafes } from '../../services/cafes.js'
import { logout } from '../../services/auth.js'

import { STATUS_COLORS, getDisplayStatus } from '../../services/displayStatus.js'
import {
  KEYWORD_GROUPS,
  hasKeyword,
} from '../../constants/keywords.js'

export default function MapPage() {
  // 1. 실제 카페 정보를 불러와요.
  const { cafes, loading, error } = useCafes()

  // 2. 검색어와 선택한 필터를 기억해요.
  const [search, setSearch] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [openGroup, setOpenGroup] = useState(null)
  const [selectedKeywords, setSelectedKeywords] = useState([])
  // 지금 여유 필터의 선택 상태를 기억해요.
  const [onlyFree, setOnlyFree] = useState(false)

  // 손님이 선택한 카페를 기억해요.
  const [selectedCafeId, setSelectedCafeId] = useState(null)

  // 선택한 카페의 최신 정보를 찾아요.
  const selectedCafe = cafes.find(
    (cafe) => cafe.id === selectedCafeId,
  )

  // 3. 키워드를 누르면 선택하고, 다시 누르면 해제해요.
  function toggleKeyword(keyword) {
    setSelectedKeywords((previous) =>
      previous.includes(keyword)
        ? previous.filter((item) => item !== keyword)
        : [...previous, keyword],
    )
  }

  // 4. 검색어와 선택한 키워드에 맞는 카페만 골라요.
  // Firebase를 다시 조회하지 않고 이미 받아 온 목록을 사용해요.
  const visibleCafes = useMemo(() => {
    return cafes.filter((cafe) => {
      const matchesSearch = (cafe.name ?? '')
        .toLowerCase()
        .includes(search.trim().toLowerCase())

      const matchesKeywords = selectedKeywords.every(
        (keyword) => hasKeyword(cafe, keyword),
      )

      // 여유 상태인 가입 카페만 골라요.
      const matchesFree = !onlyFree || (
        cafe.isPartner === true &&
        getDisplayStatus(cafe).key === 'free'
      )

      return matchesSearch && matchesKeywords && matchesFree
    })
  }, [cafes, search, selectedKeywords, onlyFree])

  // 현재 펼쳐진 필터 분류를 찾아요.
  const activeGroup = KEYWORD_GROUPS.find(
    (group) => group.id === openGroup,
  )

  const hasFilters =
    onlyFree || selectedKeywords.length > 0 || search.trim() !== ''

  // 5. MY 버튼을 누르면 시작 화면으로 돌아가요.
  async function handleMy() {
    const confirmed = window.confirm(
      '로그아웃하고 시작 화면으로 돌아갈까요?',
    )

    if (!confirmed) return

    try {
      setLogoutError('')
      await logout()
    } catch {
      setLogoutError('로그아웃하지 못했어요.')
    }
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100dvh',
        background: 'var(--color-background)',
      }}
    >
      {/* 검색과 필터를 적용한 실제 카카오 지도 */}
      <MapView
        cafes={visibleCafes}
        onSelectCafe={setSelectedCafeId}
      />

      {/* 선택한 카페의 요약 정보창을 보여줘요. */}
      {selectedCafe && (
        <CafeSheet
          cafe={selectedCafe}
          onClose={() => setSelectedCafeId(null)}
        />
      )}

      {/* 지도 위쪽 검색창과 필터 영역 */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          right: '16px',
          zIndex: 30,
        }}
      >

        {/* 검색창과 MY 버튼 */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flex: 1,
              minWidth: 0,
              height: '48px',
              padding: '0 14px',
              gap: '10px',
              background: '#FFFFFF',
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            {/* 돋보기 아이콘 */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-text-muted)"
              strokeWidth="2"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <circle cx="10" cy="10" r="6" />
              <path d="M15 15L21 21" />
            </svg>

            <input
              type="search"
              aria-label="카페 검색"
              placeholder="흑석동 카페 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                minWidth: 0,
                border: 'none',
                background: 'transparent',
                fontSize: '14px',
                color: 'var(--color-text)',
                fontFamily: 'inherit',
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleMy}
            style={{
              width: '48px',
              height: '48px',
              flexShrink: 0,
              border: 'none',
              borderRadius: '14px',
              background: '#FFFFFF',
              color: 'var(--color-primary)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            MY
          </button>
        </div>

        {/* 음식, 분위기, 편의성 필터 분류 */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            marginTop: '10px',
            fontSize: '12px',
          }}
        >
          {/* 지금 여유 상태인 카페만 보여주는 필터 */}
          <Chip
            selected={onlyFree}
            onClick={() => setOnlyFree((previous) => !previous)}
          >
            지금 여유
          </Chip>

          {KEYWORD_GROUPS.map((group) => {
            const isSelected =
              openGroup === group.id ||
              group.keywords.some((keyword) =>
                selectedKeywords.includes(keyword),
              )

            return (
              <Chip
                key={group.id}
                selected={isSelected}
                onClick={() =>
                  setOpenGroup((previous) =>
                    previous === group.id
                      ? null
                      : group.id,
                  )
                }
              >
                {group.label}{' '}
                {openGroup === group.id ? '▴' : '▾'}
              </Chip>
            )
          })}
        </div>

        {/* 선택한 분류의 세부 키워드 */}
        {activeGroup && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '8px',
              padding: '12px',
              background: '#FFFFFF',
              borderRadius: '14px',
              fontSize: '13px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            {activeGroup.keywords.map((keyword) => (
              <Chip
                key={keyword}
                selected={selectedKeywords.includes(
                  keyword,
                )}
                onClick={() => toggleKeyword(keyword)}
              >
                {keyword}
              </Chip>
            ))}
          </div>
        )}

        {/* 현재 선택된 키워드와 초기화 버튼 */}
        {(onlyFree || selectedKeywords.length > 0) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
              padding: '10px',
              marginTop: '8px',
              background: '#FFFFFF',
              borderRadius: '14px',
              fontSize: '12px',
            }}
          >
            {selectedKeywords.map((keyword) => (
              <Chip
                key={keyword}
                selected={true}
                onClick={() => toggleKeyword(keyword)}
              >
                {keyword} ×
              </Chip>
            ))}

            <button
              type="button"
              onClick={() => {
                setSelectedKeywords([])
                setOnlyFree(false)
                setOpenGroup(null)
              }}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              초기화
            </button>
          </div>
        )}

        {/* 카페 정보 불러오기 및 오류 안내 */}
        {(loading || error || logoutError) && (
          <div
            role="status"
            style={{
              marginTop: '8px',
              padding: '8px 12px',
              borderRadius: '12px',
              background: '#FFFFFF',
              color: 'var(--color-text-muted)',
              fontSize: '12px',
            }}
          >
            {logoutError ||
              (error
                ? '카페 정보를 불러오지 못했어요.'
                : '카페 정보를 불러오는 중이에요…')}
          </div>
        )}
      </div>
      {/* 지도 왼쪽 아래 혼잡도 범례 */}
      <div
        style={{
          position: 'absolute',
          bottom: '85px',
          left: '16px',
          maxWidth: 'calc(100% - 32px)',
          padding: '12px 14px',
          background: '#FFFFFF',
          borderRadius: '14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          zIndex: 30,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: 'var(--color-text)',
            marginBottom: '8px',
          }}
        >
          지금 혼잡도
        </div>

        {/* 각 색깔이 어떤 상태를 뜻하는지 알려줘요. */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          {[
            { color: STATUS_COLORS.free, label: '여유' },
            { color: STATUS_COLORS.normal, label: '보통' },
            { color: STATUS_COLORS.busy, label: '혼잡' },
            {
              color: STATUS_COLORS.none,
              label: '홍보 중단·정보 없음',
            },
          ].map((item) => (
            <span
              key={item.label}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                color: 'var(--color-text-muted)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: item.color,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>
      {/* 지도 아래쪽 검색 및 필터 결과 안내 */}
      {!loading && !error && (
        <div
          role="status"
          style={{
            position: 'absolute',
            bottom: '40px',
            left: '16px',
            right: '16px',
            zIndex: 30,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '7px 12px',
              background: '#FFFFFF',
              borderRadius: '999px',
              color: 'var(--color-text-muted)',
              fontSize: '12px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
            }}
          >
            {hasFilters
              ? visibleCafes.length === 0
                ? '조건에 맞는 카페가 없어요'
                : `조건에 맞는 카페 ${visibleCafes.length}곳`
              : '핀을 눌러 카페 정보를 확인하세요'}
          </span>
        </div>
      )}
    </div>
  )
}