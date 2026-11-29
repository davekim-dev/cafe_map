import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/common/Button.jsx'

export default function StartPage() {
  const [loadingRole, setLoadingRole] = useState(null)
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState('')
  async function handleLogin(role) {
  setLoginError('')
  setLoadingRole(role)

  try {
    const { loginAsDemo } = await import('../services/auth.js')

    if (typeof loginAsDemo !== 'function') {
      setLoginError('로그인 기능을 연결하는 중이에요.')
      return
    }

    await loginAsDemo(role)
    navigate(role === 'owner' ? '/owner' : '/map')
  } catch {
    setLoginError('로그인하지 못했어요. 잠시 후 다시 시도해 주세요.')
  } finally {
    setLoadingRole(null)
  }
}
  return (
    <main
      style={{
        minHeight: '100dvh',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 24px 48px',
        backgroundColor: 'var(--color-primary)',
        color: 'white',
        textAlign: 'center',
      }}
    >
      <div style={{
        flex: 1,
        display: 'grid',
        placeContent: 'center',
        justifyItems: 'center',
        padding: '32px 0',
      }}>
        <div aria-hidden="true" style={{
          width: '80px',
          height: '80px',
          display: 'grid',
          placeItems: 'center',
          borderRadius: '22px',
          backgroundColor: 'white',
          color: 'var(--color-primary)',
          fontSize: '36px',
          fontWeight: 700,
        }}>
          여
        </div>

        <h1 style={{ margin: '24px 0 8px', fontSize: '30px' }}>카페 여유지도</h1>
        <p style={{ margin: 0, color: '#eee4dc', lineHeight: 1.5 }}>
          지금 자리 있는 대학가 카페,<br />
          사장님이 직접 알려드려요
        </p>
      </div>

      <div style={{ display: 'grid', gap: '6px' }}>
        <Button
          variant="outline"
          onClick={() => handleLogin('customer')}
          disabled={loadingRole !== null}
          style={{ minHeight: '56px', border: 'none', borderRadius: '14px' }}
        >
          {loadingRole === 'customer' ? '로그인 중…' : '손님으로 시작하기'}
        </Button>
        <small style={{ marginBottom: '8px', color: '#eee4dc' }}>
          데모 계정 mock_customer
        </small>

       <Button
       onClick={() => handleLogin('owner')}
  disabled={loadingRole !== null}
  style={{
          minHeight: '56px',
          border: '2px solid white',
          borderRadius: '14px',
        }}>
          {loadingRole === 'owner' ? '로그인 중…' : '사장님으로 시작하기'}
        </Button>
        <small style={{ color: '#eee4dc' }}>데모 계정 mock_owner (카페 온기)</small>
        {loginError && <p role="alert" style={{ color: 'white' }}>{loginError}</p>}
      </div>
    </main>
  )
}