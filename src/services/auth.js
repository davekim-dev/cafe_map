// 데모 계정 로그인·로그아웃, 현재 사용자 role — 담당: 백엔드 계정
// 화면(pages·components)은 Firestore를 직접 부르지 말고 이 파일의 함수만 써요.
//
// ─ 쓰는 법 ───────────────────────────────────────────────
//   import { loginAsDemo, logout, useAuth } from '../services/auth.js'
//   // (pages/customer, pages/owner 안에서는 '../../services/auth.js')
//
//   await loginAsDemo('owner')     // 사장님으로 시작 ('customer'면 손님)
//   await logout()                 // 로그아웃
//   const { user, role, ownedCafeId, loading } = useAuth()
//
// ※ 실패하면 한국어 메시지가 담긴 Error를 던져요. 화면에서 error.message를 보여주면 돼요.
//
// ─ 읽기 비용 아끼기 ───────────────────────────────────────
//   로그인한 사람의 정보(users/{uid} 문서)는 앱 전체에서 딱 1번만 지켜보고 함께 나눠 써요.
//   여러 화면이 동시에 useAuth()를 불러도 Firestore 구독은 1개예요. (cafes.js와 같은 방식)
import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../firebase.js'

// 데모 계정 2개. 비밀번호는 코드에 쓰지 않고 .env에서 읽어요.
const DEMO_ACCOUNTS = {
  owner: {
    email: 'mock_owner@demo.com',
    password: import.meta.env.VITE_DEMO_OWNER_PASSWORD,
  },
  customer: {
    email: 'mock_customer@demo.com',
    password: import.meta.env.VITE_DEMO_CUSTOMER_PASSWORD,
  },
}

/**
 * 데모 계정으로 바로 로그인해요.
 * @param {'owner'|'customer'} role owner = 사장, customer = 손님
 * @returns {Promise<object>} 로그인한 사용자
 */
export async function loginAsDemo(role) {
  const account = DEMO_ACCOUNTS[role]
  if (!account) {
    throw new Error('role은 "owner" 또는 "customer"만 쓸 수 있어요.')
  }
  if (!account.password) {
    throw new Error('.env에 데모 계정 비밀번호가 없어요. .env를 확인하고 앱을 다시 켜 주세요.')
  }

  try {
    const result = await signInWithEmailAndPassword(auth, account.email, account.password)
    return result.user
  } catch (error) {
    console.error('[auth.js] 로그인 실패:', error.code)
    if (error.code === 'auth/network-request-failed') {
      throw new Error('인터넷 연결을 확인하고 다시 시도해 주세요.', { cause: error })
    }
    if (error.code === 'auth/too-many-requests') {
      throw new Error('로그인 시도가 너무 많아요. 잠시 후 다시 시도해 주세요.', { cause: error })
    }
    throw new Error('로그인에 실패했어요. 데모 계정 설정을 확인해 주세요.', { cause: error })
  }
}

/** 로그아웃해요. */
export async function logout() {
  try {
    await signOut(auth)
  } catch (error) {
    console.error('[auth.js] 로그아웃 실패:', error.code)
    throw new Error('로그아웃에 실패했어요. 다시 시도해 주세요.', { cause: error })
  }
}

// ── 앱 전체가 함께 쓰는 지켜보기 1개 ────────────────────────

// 로그인하지 않은 상태
const SIGNED_OUT = { user: null, role: null, ownedCafeId: null, loading: false }
// 아직 확인 중인 상태 (앱을 막 켰을 때)
const CHECKING = { user: null, role: null, ownedCafeId: null, loading: true }

const shared = {
  state: CHECKING, // 마지막으로 알게 된 로그인 정보
  listeners: new Set(), // 소식을 받고 싶은 화면들
  stopAuth: null, // 로그인/로그아웃 지켜보기를 끄는 함수
  stopProfile: null, // users 문서 지켜보기를 끄는 함수
}

/** 새 소식을 저장하고 등록된 모든 화면에 똑같이 알려요. */
function emit(next) {
  shared.state = next
  shared.listeners.forEach((listener) => listener(next))
}

function startSharedWatch() {
  // 로그인/로그아웃이 일어날 때마다 불려요.
  shared.stopAuth = onAuthStateChanged(auth, (user) => {
    // 이전 사용자의 문서는 그만 지켜봐요.
    shared.stopProfile?.()
    shared.stopProfile = null

    if (!user) {
      emit(SIGNED_OUT)
      return
    }

    emit({ user, role: null, ownedCafeId: null, loading: true })

    // role과 내 카페 ID는 Firestore users/{uid} 문서에 있어요.
    shared.stopProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        const profile = snap.data() // 문서가 없으면 undefined
        emit({
          user,
          role: profile?.role ?? null,
          ownedCafeId: profile?.ownedCafeId ?? null,
          loading: false,
        })
      },
      (error) => {
        console.error('[auth.js] 사용자 정보를 못 읽었어요:', error.code)
        emit({ user, role: null, ownedCafeId: null, loading: false })
      },
    )
  })
}

function stopSharedWatch() {
  shared.stopProfile?.()
  shared.stopAuth?.()
  shared.stopProfile = null
  shared.stopAuth = null
  shared.state = CHECKING // 다음에 다시 시작하면 처음부터 확인
}

/**
 * 로그인 정보를 실시간으로 받아요. 바뀔 때마다 callback(정보)이 불려요.
 * (React 화면에서는 아래 useAuth()를 쓰는 게 더 쉬워요.)
 * @param {(state: { user, role, ownedCafeId, loading }) => void} callback
 * @returns {() => void} 그만 받기 함수 (화면이 사라질 때 꼭 부르기)
 */
export function watchAuth(callback) {
  shared.listeners.add(callback)

  if (!shared.stopAuth) {
    startSharedWatch()
  } else {
    // 이미 알고 있는 정보가 있으면 기다리지 않고 바로 전달 (추가 읽기 없음)
    queueMicrotask(() => shared.listeners.has(callback) && callback(shared.state))
  }

  return () => {
    shared.listeners.delete(callback)
    // 아무도 안 보고 있으면 지켜보기를 꺼요.
    if (shared.listeners.size === 0) stopSharedWatch()
  }
}

/**
 * React 훅: 지금 로그인한 사람 정보 (바뀌면 화면도 자동으로 바뀜)
 * loading이 true인 동안은 아직 확인 중이니, 화면 이동은 false가 된 뒤에 하세요.
 * @returns {{ user: object|null, role: 'owner'|'customer'|null, ownedCafeId: string|null, loading: boolean }}
 */
export function useAuth() {
  const [state, setState] = useState(() => shared.state)
  useEffect(() => watchAuth(setState), [])
  return state
}
