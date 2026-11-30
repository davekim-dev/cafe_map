// 사장 기능 — 담당: 백엔드 계정 (좌석↔상태 연동은 PM·공통이 추가)
// 화면(pages·components)은 Firestore를 직접 부르지 말고 이 파일의 함수만 써요.
//
// ─ 쓰는 법 (사장 화면에서) ─────────────────────────────────
//   import { setCafeStatus, changeSeats, updateCafeIntro, setVisibility,
//            getSubscriberCount, replyToReview } from '../../services/owner.js'
//   const { ownedCafeId } = useAuth()          // 내 카페 ID (예: 'demo_ongi')
//
//   await setCafeStatus(ownedCafeId, 'free')    // 'free' 여유 | 'normal' 보통 | 'busy' 혼잡 (좌석도 범위에 맞춰짐)
//   await changeSeats(ownedCafeId, +1)          // 남은 좌석 +1 (빼려면 -1, 단계가 바뀌면 상태도 바뀜)
//   await updateCafeIntro(ownedCafeId, { beans, machine, description, hours, totalSeats })
//   await setVisibility(ownedCafeId, false)     // 홍보 노출 끄기 (켜려면 true)
//   const n = await getSubscriberCount(ownedCafeId)
//   await replyToReview(ownedCafeId, reviewId, '감사합니다!')
//
// ※ 실패하면 한국어 메시지가 담긴 Error를 던져요. 화면에서 error.message를 토스트로 보여주면 돼요.
// ※ "자기 카페만 바꿀 수 있다"는 규칙은 firestore.rules에서 막아요.
import {
  collection,
  doc,
  getCountFromServer,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { auth, db } from '../firebase.js'
import { LEVELS, levelFromSeats, seatsForLevel } from './displayStatus.js'

// ── 공통 도우미 ───────────────────────────────────────────

/** 로그인했는지, 카페 ID가 있는지 먼저 확인해요. */
function checkReady(cafeId) {
  if (!auth.currentUser) throw new Error('로그인이 필요해요.')
  if (!cafeId) throw new Error('카페 정보가 없어요. 다시 로그인해 주세요.')
}

/** Firebase 에러를 화면에 보여줄 한국어 메시지로 바꿔요. */
function toKoreanError(error, action) {
  // 이미 우리가 만든 한국어 에러면 그대로
  if (!error?.code) return error
  console.error(`[owner.js] ${action} 실패:`, error.code)
  const messages = {
    'permission-denied': '내 카페만 바꿀 수 있어요.',
    'not-found': '카페 정보를 찾을 수 없어요.',
    unavailable: '인터넷 연결을 확인하고 다시 시도해 주세요.',
  }
  return new Error(messages[error.code] ?? `${action}에 실패했어요. 다시 시도해 주세요.`, {
    cause: error,
  })
}

const cafeRef = (cafeId) => doc(db, 'cafes', cafeId)

// 안내 칸별 글자 수 제한
// ⚠️ firestore.rules의 validIntro()·hours 검사와 같은 숫자예요. 규칙을 바꾸면 여기도 같이 바꿔야 해요.
//    (여기서 먼저 막아야 "내 카페만 바꿀 수 있어요" 같은 엉뚱한 안내 대신 정확한 이유가 떠요)
const INTRO_LIMITS = {
  beans: { label: '대표 원두', max: 100, path: 'intro.beans' },
  machine: { label: '커피 머신', max: 100, path: 'intro.machine' },
  description: { label: '사장님 한마디', max: 500, path: 'intro.description' },
  hours: { label: '영업시간', max: 100, path: 'hours' },
}

// ── 사장 기능 6개 ─────────────────────────────────────────

/**
 * 혼잡도를 바꿔요. 바꾼 시각도 같이 저장돼서 "방금 업데이트한 평가입니다"가 떠요.
 * 남은 좌석이 그 상태 범위 밖이면 범위에서 가장 가까운 숫자로 같이 맞춰요. (displayStatus.js의 seatsForLevel)
 *   예) 25석: 여유 20석에서 '보통' → 남은 좌석 12석
 * @param {string} cafeId
 * @param {'free'|'normal'|'busy'} level
 * @returns {Promise<number|null>} 바뀐 뒤 남은 좌석 수 (좌석 정보가 없으면 null)
 */
export async function setCafeStatus(cafeId, level) {
  checkReady(cafeId)
  if (!LEVELS.includes(level)) {
    throw new Error('상태는 여유·보통·혼잡 중에서만 고를 수 있어요.')
  }
  try {
    // 상태와 좌석을 한 번에 저장해요. (하나만 저장되고 하나는 실패하는 일이 없게)
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(cafeRef(cafeId))
      if (!snap.exists()) throw new Error('카페 정보를 찾을 수 없어요.')

      const seats = snap.data().seats ?? {}
      const changes = { status: { level, updatedAt: serverTimestamp() } }
      let available = seats.available ?? null

      if (Number.isInteger(seats.total) && Number.isInteger(available)) {
        const next = seatsForLevel(level, available, seats.total)
        if (next !== available) {
          changes['seats.available'] = next
          changes['seats.updatedAt'] = serverTimestamp()
          available = next
        }
      }

      tx.update(cafeRef(cafeId), changes)
      return available
    })
  } catch (error) {
    throw toKoreanError(error, '상태 변경')
  }
}

/**
 * 남은 좌석을 늘리거나 줄여요. 0보다 작거나 전체 좌석보다 커지지 않아요.
 * 좌석 때문에 혼잡도 단계가 바뀌면 상태도 같이 바꿔요. (displayStatus.js의 levelFromSeats)
 *   예) 25석: 13 → 12석이면 '보통', 7 → 6석이면 '혼잡'
 *   단계가 그대로면 상태(와 "n분 지난 평가" 시각)는 건드리지 않아요.
 * @param {string} cafeId
 * @param {number} delta +1 또는 -1
 * @returns {Promise<number>} 바뀐 뒤 남은 좌석 수
 */
export async function changeSeats(cafeId, delta) {
  checkReady(cafeId)
  if (!Number.isInteger(delta) || delta === 0) {
    throw new Error('좌석은 1씩 늘리거나 줄일 수 있어요.')
  }
  try {
    // 트랜잭션: 지금 값을 읽고 → 계산하고 → 저장하는 걸 한 번에 해요.
    // (사장님이 버튼을 빠르게 여러 번 눌러도 숫자가 꼬이지 않게)
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(cafeRef(cafeId))
      if (!snap.exists()) throw new Error('카페 정보를 찾을 수 없어요.')

      const data = snap.data()
      const seats = data.seats ?? {}
      const total = seats.total ?? 0
      const next = (seats.available ?? 0) + delta

      if (next < 0) throw new Error('남은 좌석은 0보다 작을 수 없어요.')
      if (next > total) throw new Error(`남은 좌석은 전체 좌석(${total}석)보다 많을 수 없어요.`)

      tx.update(cafeRef(cafeId), {
        'seats.available': next,
        'seats.updatedAt': serverTimestamp(),
        ...statusChangeFor(data.status?.level, next, total),
      })
      return next
    })
  } catch (error) {
    throw toKoreanError(error, '좌석 변경')
  }
}

/** 좌석으로 계산한 단계가 지금 상태와 다를 때만 status 저장 내용을 만들어요. */
function statusChangeFor(currentLevel, available, total) {
  const level = levelFromSeats(available, total)
  if (!level || level === currentLevel) return {}
  return { status: { level, updatedAt: serverTimestamp() } }
}

/**
 * 카페 안내를 고쳐요. 바꿀 항목만 넣으면 돼요. (안 넣은 항목은 그대로)
 * 전체 좌석을 줄였는데 남은 좌석이 더 많으면, 남은 좌석을 전체 좌석에 맞춰요.
 * 전체 좌석이 바뀌어 혼잡도 단계가 달라지면 상태도 같이 바꿔요.
 * @param {string} cafeId
 * @param {{ beans?: string, machine?: string, description?: string, hours?: string, totalSeats?: number }} intro
 */
export async function updateCafeIntro(cafeId, { beans, machine, description, hours, totalSeats } = {}) {
  checkReady(cafeId)
  if (totalSeats !== undefined && (!Number.isInteger(totalSeats) || totalSeats < 1 || totalSeats > 500)) {
    throw new Error('전체 좌석은 1~500 사이의 숫자로 넣어 주세요.')
  }

  // 넣은 항목만 골라서 글자 수를 검사하고 저장 목록에 담아요.
  const changes = {}
  for (const [field, value] of Object.entries({ beans, machine, description, hours })) {
    if (value === undefined) continue // 넣지 않은 항목은 그대로
    const text = String(value).trim()
    const { label, max, path } = INTRO_LIMITS[field]
    if (text.length > max) {
      throw new Error(`${label}은(는) ${max}자까지 쓸 수 있어요. (지금 ${text.length}자)`)
    }
    changes[path] = text
  }

  try {
    if (totalSeats === undefined) {
      if (Object.keys(changes).length === 0) return // 바꿀 게 없음
      await updateDoc(cafeRef(cafeId), changes)
      return
    }

    // 전체 좌석이 바뀌면 남은 좌석·상태와 맞춰야 해서 트랜잭션으로 처리해요.
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(cafeRef(cafeId))
      if (!snap.exists()) throw new Error('카페 정보를 찾을 수 없어요.')

      const data = snap.data()
      const available = Math.min(data.seats?.available ?? 0, totalSeats)
      tx.update(cafeRef(cafeId), {
        ...changes,
        'seats.total': totalSeats,
        'seats.available': available,
        'seats.updatedAt': serverTimestamp(),
        ...statusChangeFor(data.status?.level, available, totalSeats),
      })
    })
  } catch (error) {
    throw toKoreanError(error, '안내 저장')
  }
}

/**
 * 홍보 노출을 켜거나 꺼요. 끄면 지도에 회색 "홍보 중단"으로 보이고 여유 알림도 안 가요.
 * @param {string} cafeId
 * @param {boolean} isVisible true = 노출, false = 중단
 */
export async function setVisibility(cafeId, isVisible) {
  checkReady(cafeId)
  try {
    await updateDoc(cafeRef(cafeId), { visibility: isVisible ? 'visible' : 'paused' })
  } catch (error) {
    throw toKoreanError(error, '노출 설정')
  }
}

/**
 * 내 카페의 여유 알림을 구독한 손님 수를 알려줘요.
 * (문서를 하나하나 읽지 않고 개수만 세서 읽기 비용이 거의 안 들어요.)
 * @param {string} cafeId
 * @returns {Promise<number>}
 */
export async function getSubscriberCount(cafeId) {
  checkReady(cafeId)
  try {
    const result = await getCountFromServer(collection(db, 'cafes', cafeId, 'subscribers'))
    return result.data().count
  } catch (error) {
    throw toKoreanError(error, '구독 손님 수 확인')
  }
}

/**
 * 리뷰에 사장님 답글을 달거나 고쳐요. 리뷰의 다른 내용은 건드리지 않아요.
 * 화면에서는 review.ownerReply(글)와 review.ownerReplyAt(시각)을 보여주면 돼요.
 * @param {string} cafeId
 * @param {string} reviewId
 * @param {string} text
 */
export async function replyToReview(cafeId, reviewId, text) {
  checkReady(cafeId)
  const reply = String(text ?? '').trim()
  if (!reviewId) throw new Error('답글을 달 리뷰를 찾을 수 없어요.')
  if (!reply) throw new Error('답글 내용을 입력해 주세요.')
  if (reply.length > 300) throw new Error('답글은 300자까지 쓸 수 있어요.')

  try {
    await updateDoc(doc(db, 'cafes', cafeId, 'reviews', reviewId), {
      ownerReply: reply,
      ownerReplyAt: serverTimestamp(),
    })
  } catch (error) {
    throw toKoreanError(error, '답글 저장')
  }
}
