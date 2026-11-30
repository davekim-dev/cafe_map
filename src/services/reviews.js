// 리뷰 쓰기·목록 — 담당: 백엔드 계정
// 화면(pages·components)은 Firestore를 직접 부르지 말고 이 파일의 함수만 써요.
//
// ─ 쓰는 법 ───────────────────────────────────────────────
//   import { postReview, watchReviews, useReviews } from '../../services/reviews.js'
//
//   // 리뷰 쓰기 (손님). keywords는 src/constants/keywords.js 목록에서만, 1개 이상
//   await postReview(cafeId, ['카공', '조용'], '창가 자리가 좋아요')
//
//   // 리뷰 목록 (React 화면에서 가장 쉬움) — 최신순 20개, 실시간
//   const { reviews, loading, error } = useReviews(cafeId)
//
//   // 함수로 직접 구독
//   const stop = watchReviews(cafeId, (reviews) => console.log(reviews))
//   stop() // 그만 받기
//
// ─ 돌려주는 리뷰 모양 ─────────────────────────────────────
//   { id, uid, nickname, keywords: string[], text, createdAt: Date,
//     ownerReply: string|null, ownerReplyAt: Date|null }
//
// ※ 같은 손님은 같은 카페에 24시간에 리뷰 1개만 쓸 수 있어요. (reviewLocks)
// ※ 실패하면 한국어 메시지가 담긴 Error를 던져요. 화면에서 error.message를 토스트로 보여주면 돼요.
import { useEffect, useState } from 'react'
import {
  collection,
  doc,
  FieldPath,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'
import { auth, db } from '../firebase.js'
import { KEYWORDS } from '../constants/keywords.js'
import { toDate } from './cafes.js'

const LOCK_HOURS = 24 // 같은 카페에 다시 쓰려면 기다려야 하는 시간
const MAX_TEXT = 500 // 리뷰 글자 수 제한
const LIST_SIZE = 20 // 목록에 보여줄 리뷰 개수

/** Firebase 에러를 화면에 보여줄 한국어 메시지로 바꿔요. */
function toKoreanError(error, action) {
  if (!error?.code) return error // 이미 우리가 만든 한국어 에러
  console.error(`[reviews.js] ${action} 실패:`, error.code)
  const messages = {
    'permission-denied': '리뷰를 쓸 수 있는 계정이 아니거나, 아직 다시 쓸 수 없어요.',
    unavailable: '인터넷 연결을 확인하고 다시 시도해 주세요.',
  }
  return new Error(messages[error.code] ?? `${action}에 실패했어요. 다시 시도해 주세요.`, {
    cause: error,
  })
}

/**
 * 리뷰를 써요. 한 번에 3가지를 같이 저장해요(하나라도 실패하면 모두 취소).
 *   1) cafes/{cafeId}/reviews 에 리뷰 추가
 *   2) 카페의 keywordCounts에서 고른 키워드마다 +1 (지도 필터·파워 키워드에 쓰임)
 *   3) cafes/{cafeId}/reviewLocks/{내 uid} 에 쓴 시각 저장 (24시간 제한용)
 * @param {string} cafeId
 * @param {string[]} keywords 1개 이상, KEYWORDS 목록 안에서
 * @param {string} [text] 글 (비워도 돼요)
 * @returns {Promise<string>} 새 리뷰 ID
 */
export async function postReview(cafeId, keywords, text = '') {
  const user = auth.currentUser
  if (!user) throw new Error('로그인이 필요해요.')
  if (!cafeId) throw new Error('카페 정보가 없어요.')

  // 키워드 확인: 겹친 건 하나로, 목록에 없는 건 거절
  const picked = [...new Set(keywords ?? [])]
  if (picked.length === 0) throw new Error('키워드를 1개 이상 골라 주세요.')
  const unknown = picked.filter((k) => !KEYWORDS.includes(k))
  if (unknown.length > 0) throw new Error(`없는 키워드예요: ${unknown.join(', ')}`)

  const body = String(text ?? '').trim()
  if (body.length > MAX_TEXT) throw new Error(`리뷰는 ${MAX_TEXT}자까지 쓸 수 있어요.`)

  const cafeRef = doc(db, 'cafes', cafeId)
  const lockRef = doc(db, 'cafes', cafeId, 'reviewLocks', user.uid)

  try {
    // 24시간 제한 확인
    const lockSnap = await getDoc(lockRef)
    const last = toDate(lockSnap.data()?.lastReviewAt)
    if (last) {
      const hoursPassed = (Date.now() - last.getTime()) / 3600000
      if (hoursPassed < LOCK_HOURS) {
        const left = Math.ceil(LOCK_HOURS - hoursPassed)
        throw new Error(`이 카페는 내일 다시 리뷰를 쓸 수 있어요. (약 ${left}시간 남음)`)
      }
    }

    // 리뷰에 보여줄 닉네임 (users/{uid}.nickname, 없으면 '손님')
    const userSnap = await getDoc(doc(db, 'users', user.uid))
    const nickname = userSnap.data()?.nickname || '손님'

    // 3가지를 한 번에 저장
    const reviewRef = doc(collection(db, 'cafes', cafeId, 'reviews')) // 새 리뷰 ID 미리 받기
    const batch = writeBatch(db)

    batch.set(reviewRef, {
      uid: user.uid,
      nickname,
      keywords: picked,
      text: body,
      createdAt: serverTimestamp(),
      ownerReply: null,
    })

    // keywordCounts.{키워드} += 1
    // ('콘센트 유무'처럼 띄어쓰기가 있는 키워드도 안전하게 FieldPath로 지정)
    const [first, ...rest] = picked
    batch.update(
      cafeRef,
      new FieldPath('keywordCounts', first),
      increment(1),
      ...rest.flatMap((k) => [new FieldPath('keywordCounts', k), increment(1)]),
    )

    batch.set(lockRef, { lastReviewAt: serverTimestamp() })

    await batch.commit()
    return reviewRef.id
  } catch (error) {
    throw toKoreanError(error, '리뷰 등록')
  }
}

/** Firestore 리뷰 문서 → 화면에서 쓰기 좋은 모양 */
function toReview(snap) {
  const data = snap.data()
  return {
    id: snap.id,
    ...data,
    keywords: data.keywords ?? [],
    ownerReply: data.ownerReply ?? null,
    createdAt: toDate(data.createdAt),
    ownerReplyAt: toDate(data.ownerReplyAt),
  }
}

/**
 * 카페 리뷰를 최신순 20개까지 실시간으로 받아요.
 * @param {string} cafeId
 * @param {(reviews: object[]) => void} callback
 * @param {(error: Error) => void} [onError]
 * @returns {() => void} 그만 받기 함수 (화면이 사라질 때 꼭 부르기)
 */
export function watchReviews(cafeId, callback, onError) {
  const q = query(
    collection(db, 'cafes', cafeId, 'reviews'),
    orderBy('createdAt', 'desc'),
    limit(LIST_SIZE),
  )
  return onSnapshot(
    q,
    (snapshot) => callback(snapshot.docs.map(toReview)),
    (error) => {
      console.error('[reviews.js] 리뷰 목록을 못 받았어요:', error.code)
      onError?.(toKoreanError(error, '리뷰 목록 불러오기'))
    },
  )
}

// 카페 ID 없이 불렀을 때 돌려줄 에러 (매번 새로 만들지 않게 하나만)
const NO_CAFE_ERROR = new Error('카페 정보가 없어요.')

/**
 * React 훅: 카페 리뷰 목록 (최신순 20개, 실시간)
 * @param {string} cafeId
 * @returns {{ reviews: object[], loading: boolean, error: Error|null }}
 */
export function useReviews(cafeId) {
  // 받은 결과를 "어느 카페 것인지(cafeId)"와 함께 저장해요. (effect 안에서 상태를 초기화하지 않으려고)
  const [result, setResult] = useState({ cafeId: null, reviews: [], error: null })

  useEffect(() => {
    if (!cafeId) return undefined
    return watchReviews(
      cafeId,
      (reviews) => setResult({ cafeId, reviews, error: null }),
      (error) =>
        setResult((s) => ({ cafeId, reviews: s.cafeId === cafeId ? s.reviews : [], error })),
    )
  }, [cafeId])

  // 화면을 그릴 때 계산해서 돌려줘요.
  if (!cafeId) return { reviews: [], loading: false, error: NO_CAFE_ERROR } // 카페 ID가 없음
  if (result.cafeId !== cafeId) return { reviews: [], loading: true, error: null } // 아직 이 카페 결과가 안 옴
  return { reviews: result.reviews, loading: false, error: result.error }
}
