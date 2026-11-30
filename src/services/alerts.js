// 여유 알림 구독 + 화면 안 배너 판단 — 담당: 백엔드 계정
// 화면(pages·components)은 Firestore를 직접 부르지 말고 이 파일의 함수만 써요.
// 푸시 알림이 아니라 "고객 화면 위에 뜨는 배너"용 데이터만 만들어요. 배너 모양은 프런트가 만들어요.
//
// ─ 쓰는 법 ───────────────────────────────────────────────
//   import { subscribeCafe, unsubscribeCafe, isSubscribed, useIsSubscribed, useFreeAlerts }
//     from '../../services/alerts.js'
//
//   // 카페 상세의 "여유로 바뀌면 알림 받기" 버튼
//   await subscribeCafe(cafeId)
//   await unsubscribeCafe(cafeId)
//   const yes = await isSubscribed(cafeId)                 // 한 번만 확인
//   const { subscribed, loading } = useIsSubscribed(cafeId) // 화면용 (실시간)
//
//   // 고객 화면 맨 위 배너
//   const { cafes } = useCafes()
//   const { alerts, dismiss } = useFreeAlerts(cafes)
//   alerts → [{ cafeId, cafeName, minutesAgo, isMissed }]
//     isMissed=false: "☕ 카페 온기에 자리가 생겼어요"          (켜져 있는 동안 여유로 바뀜)
//     isMissed=true : "카페 온기가 3분 전에 여유로 바뀌었어요"   (닫아 둔 사이 바뀐 것)
//   dismiss(cafeId) → 배너 닫기 (닫은 시각을 저장해서 다음 접속 때 다시 안 뜸)
//
// ─ 알림 규칙 ─────────────────────────────────────────────
//   1) 접속했을 때: 구독한 카페가 지금 "여유"이고, 마지막으로 닫은 뒤(lastSeenAt)에 바뀌었으면 → 못 본 알림
//   2) 켜져 있는 동안: 구독한 카페가 여유가 아닌 상태 → 여유로 바뀌면 → 알림
//   3) 홍보 중단(paused) 카페는 제외, 같은 카페는 1시간에 1번만
//   4) 여유가 아니게 되거나 구독을 끊으면 그 알림은 사라져요
//
// ─ 데이터 ────────────────────────────────────────────────
//   cafes/{cafeId}/subscribers/{내 uid} = { createdAt, lastSeenAt }
//   읽기 비용: 가입 카페(isPartner=true, 지금은 카페 온기 1곳)마다 내 구독 문서 1개만 지켜봐요.
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { deleteDoc, doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { auth, db } from '../firebase.js'
import { useAuth } from './auth.js'
import { toDate } from './cafes.js'
import { getDisplayStatus } from './displayStatus.js'

const HOUR_MS = 60 * 60 * 1000 // 같은 카페 알림 간격 (1시간)
const EMPTY = {} // 구독 정보를 아직 모를 때 쓰는 빈 객체 (늘 같은 것 하나만)

const subRef = (cafeId, uid) => doc(db, 'cafes', cafeId, 'subscribers', uid)

/** 로그인한 사람의 uid (안 했으면 에러) */
function requireUid() {
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('로그인이 필요해요.')
  return uid
}

/** Firebase 에러를 화면에 보여줄 한국어 메시지로 바꿔요. */
function toKoreanError(error, action) {
  if (!error?.code) return error // 이미 우리가 만든 한국어 에러
  console.error(`[alerts.js] ${action} 실패:`, error.code)
  const messages = {
    'permission-denied': '알림을 설정할 수 있는 계정이 아니에요.',
    unavailable: '인터넷 연결을 확인하고 다시 시도해 주세요.',
  }
  return new Error(messages[error.code] ?? `${action}에 실패했어요. 다시 시도해 주세요.`, {
    cause: error,
  })
}

// ── 구독 ──────────────────────────────────────────────────

/** "여유로 바뀌면 알림 받기" 켜기 */
export async function subscribeCafe(cafeId) {
  const uid = requireUid()
  if (!cafeId) throw new Error('카페 정보가 없어요.')
  try {
    // lastSeenAt = 지금 → 구독하기 전에 이미 여유였던 건 "못 본 알림"으로 안 띄워요.
    await setDoc(subRef(cafeId, uid), { createdAt: serverTimestamp(), lastSeenAt: serverTimestamp() })
  } catch (error) {
    throw toKoreanError(error, '알림 받기')
  }
}

/** 알림 받기 끄기 */
export async function unsubscribeCafe(cafeId) {
  const uid = requireUid()
  if (!cafeId) throw new Error('카페 정보가 없어요.')
  try {
    await deleteDoc(subRef(cafeId, uid))
  } catch (error) {
    throw toKoreanError(error, '알림 끄기')
  }
}

/**
 * 내가 이 카페 알림을 받고 있는지 한 번 확인해요.
 * @returns {Promise<boolean>}
 */
export async function isSubscribed(cafeId) {
  const uid = auth.currentUser?.uid
  if (!uid || !cafeId) return false
  try {
    const snap = await getDoc(subRef(cafeId, uid))
    return snap.exists()
  } catch (error) {
    throw toKoreanError(error, '알림 상태 확인')
  }
}

/**
 * React 훅: 내가 이 카페 알림을 받고 있는지 (버튼을 누르면 바로 바뀜)
 * @returns {{ subscribed: boolean, loading: boolean }}
 */
export function useIsSubscribed(cafeId) {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  // "어느 사람·카페에 대한 답인지" 표시 (로그인 안 했거나 카페가 없으면 null)
  const key = uid && cafeId ? `${uid}/${cafeId}` : null

  // 받은 답을 key와 함께 저장해요. (effect 안에서 상태를 초기화하지 않으려고)
  const [result, setResult] = useState({ key: null, subscribed: false })

  useEffect(() => {
    if (!key) return undefined
    return onSnapshot(
      subRef(cafeId, uid),
      (snap) => setResult({ key, subscribed: snap.exists() }),
      (error) => {
        console.error('[alerts.js] 알림 상태를 못 읽었어요:', error.code)
        setResult({ key, subscribed: false })
      },
    )
  }, [key, uid, cafeId])

  // 화면을 그릴 때 계산해서 돌려줘요.
  if (!key) return { subscribed: false, loading: false } // 확인할 대상이 없음
  if (result.key !== key) return { subscribed: false, loading: true } // 아직 이 카페 답이 안 옴
  return { subscribed: result.subscribed, loading: false }
}

// ── 배너 판단 ─────────────────────────────────────────────

/**
 * 알림 판단기 (Firestore와 상관없는 순수 계산). useFreeAlerts가 안에서 써요.
 * 콘솔에서 가짜 데이터로 규칙을 시험할 때도 쓸 수 있어요.
 *
 *   const t = createAlertTracker()
 *   t.update(cafes, subs, uid)  // subs = { [cafeId]: { lastSeenAt: Date } | null(구독 안 함) }
 *   t.list()                    // → [{ cafeId, cafeName, minutesAgo, isMissed }]
 *   t.dismiss(cafeId)
 */
export function createAlertTracker() {
  let uid = null
  let prevLevels = {} // 카페별 직전 혼잡도 (여유로 "바뀌었는지" 알려고)
  let seen = new Set() // 이번 접속에서 이미 한 번 본 카페
  let lastAlertAt = {} // 카페별 마지막 알림 시각 (1시간에 1번)
  let alerts = {} // 지금 떠 있는 알림

  return {
    /** 새 데이터로 다시 판단. 알림 목록이 바뀌었으면 true */
    update(cafes, subs, currentUid, now = Date.now()) {
      let changed = false

      // 로그인한 사람이 바뀌면 처음부터
      if (currentUid !== uid) {
        uid = currentUid
        prevLevels = {}
        seen = new Set()
        lastAlertAt = {}
        if (Object.keys(alerts).length > 0) changed = true
        alerts = {}
      }
      if (!uid) return changed

      for (const cafe of cafes ?? []) {
        if (cafe.isPartner !== true) continue // 미가입 카페는 혼잡도가 없어요
        const sub = subs?.[cafe.id]
        if (sub === undefined) continue // 내 구독 정보를 아직 확인 중

        const isFirst = !seen.has(cafe.id)
        seen.add(cafe.id)
        const before = prevLevels[cafe.id]
        prevLevels[cafe.id] = cafe.status?.level

        // 알림 대상: 구독 중 + 지금 여유 + 홍보 중 (getDisplayStatus가 판단)
        const canAlert = sub !== null && getDisplayStatus(cafe, new Date(now)).canAlert
        if (!canAlert) {
          if (alerts[cafe.id]) {
            delete alerts[cafe.id] // 여유가 끝났거나 구독을 끊었으면 알림도 내려요
            changed = true
          }
          continue
        }
        if (alerts[cafe.id]) continue // 이미 떠 있음

        const last = lastAlertAt[cafe.id]
        if (last && now - last < HOUR_MS) continue // 1시간에 1번만

        const updatedAt = cafe.status?.updatedAt ?? null
        let isMissed
        if (isFirst) {
          // 규칙 1) 접속했을 때: 마지막으로 닫은 뒤에 여유가 됐으면 "못 본 알림"
          if (!(updatedAt && sub.lastSeenAt && updatedAt > sub.lastSeenAt)) continue
          isMissed = true
        } else {
          // 규칙 2) 켜져 있는 동안: 여유가 아니었다가 여유가 됐으면 알림
          if (before === 'free') continue
          isMissed = false
        }

        alerts[cafe.id] = { cafeId: cafe.id, cafeName: cafe.name, updatedAt, isMissed }
        lastAlertAt[cafe.id] = now
        changed = true
      }
      return changed
    },

    /** 알림 하나 닫기. 닫았으면 true */
    dismiss(cafeId) {
      if (!alerts[cafeId]) return false
      delete alerts[cafeId]
      return true
    },

    /** 지금 떠 있는 알림 목록 (최근에 바뀐 것부터) */
    list(now = Date.now()) {
      return Object.values(alerts)
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
        .map(({ updatedAt, ...alert }) => ({
          ...alert,
          minutesAgo: updatedAt ? Math.max(0, Math.floor((now - updatedAt) / 60000)) : 0,
        }))
    },
  }
}

/**
 * React 훅: 고객 화면 위에 띄울 여유 알림
 * @param {object[]} cafes 전체 카페 목록 (useCafes()의 cafes, 실시간)
 * @returns {{ alerts: { cafeId, cafeName, minutesAgo, isMissed }[], dismiss: (cafeId) => Promise<void> }}
 */
export function useFreeAlerts(cafes) {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  // 가입 카페 ID들 (바뀔 때만 구독을 다시 열려고 문자열로)
  const partnerKey = useMemo(
    () =>
      (cafes ?? [])
        .filter((c) => c.isPartner === true)
        .map((c) => c.id)
        .sort()
        .join(','),
    [cafes],
  )

  // 가입 카페마다 "내 구독 문서"를 지켜봐요. { [cafeId]: { lastSeenAt } | null }
  // 어느 사람·카페 목록에 대한 정보인지 key와 같이 저장해요.
  const subsKey = uid && partnerKey ? `${uid}|${partnerKey}` : null
  const [subsState, setSubsState] = useState({ key: null, subs: EMPTY })

  useEffect(() => {
    if (!subsKey) return undefined
    const stops = partnerKey.split(',').map((cafeId) =>
      onSnapshot(
        subRef(cafeId, uid),
        (snap) => {
          // estimate: 방금 저장해서 서버 시각이 아직 없으면 내 컴퓨터 시각으로 대신
          const data = snap.exists() ? snap.data({ serverTimestamps: 'estimate' }) : null
          setSubsState((s) => ({
            key: subsKey,
            subs: {
              ...(s.key === subsKey ? s.subs : EMPTY), // 다른 key의 정보는 버려요
              [cafeId]: data ? { lastSeenAt: toDate(data.lastSeenAt) } : null,
            },
          }))
        },
        (error) => console.error('[alerts.js] 구독 정보를 못 읽었어요:', error.code),
      ),
    )
    return () => stops.forEach((stop) => stop())
  }, [subsKey, uid, partnerKey])

  // 지금 key와 다른 정보면 아직 모르는 것(빈 객체)으로 봐요.
  const subs = subsState.key === subsKey ? subsState.subs : EMPTY

  // 판단기는 화면이 살아 있는 동안 하나만 만들어 써요.
  const [tracker] = useState(createAlertTracker)
  const [, rerender] = useReducer((x) => x + 1, 0)

  // 카페 목록·구독 정보가 바뀔 때마다 다시 판단
  useEffect(() => {
    if (tracker.update(cafes, subs, uid)) rerender()
  }, [tracker, cafes, subs, uid])

  // 배너 닫기: 화면에서 바로 지우고, 닫은 시각(lastSeenAt)을 저장
  const dismiss = useCallback(
    async (cafeId) => {
      if (tracker.dismiss(cafeId)) rerender()
      const me = auth.currentUser?.uid
      if (!me) return
      try {
        await updateDoc(subRef(cafeId, me), { lastSeenAt: serverTimestamp() })
      } catch (error) {
        // 구독을 이미 끊었으면 문서가 없어서 실패할 수 있어요. 화면에는 영향 없음.
        console.error('[alerts.js] 닫은 시각 저장 실패:', error.code)
      }
    },
    [tracker],
  )

  return { alerts: tracker.list(), dismiss }
}
