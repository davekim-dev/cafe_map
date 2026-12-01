// 앱 화면 이동 `/` — 담당: 프런트 B
// 로그인 상태와 역할을 확인하고 들어갈 수 있는 화면을 결정해요.
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './services/auth.js'
import { useCafe } from './services/cafes.js'
import StartPage from './pages/StartPage.jsx'
import MapPage from './pages/customer/MapPage.jsx'
import CustomerLayout from './components/customer/CustomerLayout.jsx'
import CafeDetailPage from './pages/customer/CafeDetailPage.jsx'
import ReviewWritePage from './pages/customer/ReviewWritePage.jsx'
import OwnerHomePage from './pages/owner/OwnerHomePage.jsx'
import OwnerEditPage from './pages/owner/OwnerEditPage.jsx'
import OwnerReviewsPage from './pages/owner/OwnerReviewsPage.jsx'
import OwnerPreviewPage from './pages/owner/OwnerPreviewPage.jsx'
import DevMapTest from './pages/DevMapTest.jsx'
import DevComponents from './pages/DevComponents.jsx'
import './pages/owner/owner.css'

// 사장 계정의 카페 문서 하나만 지켜보고, 하위 화면에 같은 최신 정보를 전달해요.
function OwnerLayout({ cafeId }) {
  const { cafe, loading, error } = useCafe(cafeId)
  if (error) return <p role="alert">카페 정보를 읽지 못했어요. 연결 상태를 확인하고 새로고침해 주세요.</p>
  if (loading) return <p role="status">카페 정보를 불러오는 중…</p>
  if (!cafe) return <p role="alert">계정에 연결된 카페 정보를 찾지 못했어요.</p>
  return <Outlet context={cafe} />
}

export default function App() {
  const { role, loading, ownedCafeId } = useAuth()
  // 비로그인은 시작(/), 손님은 지도(/map), 사장님은 관리 화면(/owner)으로 보내요.
  const home = role === 'owner' ? '/owner' : '/map'
  const fallback = <Navigate to={role ? home : '/'} replace />

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/dev/components" element={<DevComponents />} />
        <Route path="/dev/map" element={<DevMapTest />} />
        <Route element={loading ? <p role="status">계정 확인 중…</p> : <Outlet />}>
          <Route path="/" element={role ? <Navigate to={home} replace /> : <StartPage />} />

          <Route element={role === 'customer' ? <CustomerLayout /> : fallback}>
            <Route path="/map" element={<MapPage />} />
            <Route path="/cafe/:id" element={<CafeDetailPage />} />
            <Route path="/cafe/:id/review" element={<ReviewWritePage />} />
          </Route>

          <Route
            path="/owner"
            element={role === 'owner' ? <OwnerLayout cafeId={ownedCafeId} /> : fallback}
          >
            <Route index element={<OwnerHomePage />} />
            <Route path="edit" element={<OwnerEditPage />} />
            <Route path="reviews" element={<OwnerReviewsPage />} />
            <Route path="preview" element={<OwnerPreviewPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </div>
  )
}
