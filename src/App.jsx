import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './services/auth.js'
import { useCafes } from './services/cafes.js'
import StartPage from './pages/StartPage.jsx'
import MapPage from './pages/customer/MapPage.jsx'
import CafeDetailPage from './pages/customer/CafeDetailPage.jsx'
import ReviewWritePage from './pages/customer/ReviewWritePage.jsx'
import OwnerHomePage from './pages/owner/OwnerHomePage.jsx'
import OwnerEditPage from './pages/owner/OwnerEditPage.jsx'
import OwnerReviewsPage from './pages/owner/OwnerReviewsPage.jsx'
import OwnerPreviewPage from './pages/owner/OwnerPreviewPage.jsx'
import DevMapTest from './pages/DevMapTest.jsx'
import DevComponents from './pages/DevComponents.jsx'
import './pages/owner/owner.css'

// 사장 화면끼리 이동해도 같은 카페 구독을 유지해요.
function OwnerLayout({ cafeId }) {
  const { cafes, loading, error } = useCafes()
  if (error) return <p role="alert">카페 정보를 읽지 못했어요. 연결 상태를 확인하고 새로고침해 주세요.</p>
  if (loading) return <p role="status">카페 정보를 불러오는 중…</p>
  const cafe = cafes.find(item => item.id === cafeId)
  if (!cafe) return <p role="alert">계정에 연결된 카페 정보를 찾지 못했어요.</p>
  return <Outlet context={cafe} />
}

export default function App() {
  const { role, loading, ownedCafeId } = useAuth()
  const home = role === 'owner' ? '/owner' : '/map'
  return <div className="app-shell"><Routes>
    <Route path="/dev/components" element={<DevComponents />} />
    <Route path="/dev/map" element={<DevMapTest />} />
    <Route element={loading ? <p role="status">계정 확인 중…</p> : <Outlet />}>
      <Route path="/" element={role ? <Navigate to={home} replace /> : <StartPage />} />
      <Route element={role === 'customer' ? <Outlet /> : <Navigate to={role ? home : '/'} replace />}>
        <Route path="/map" element={<MapPage />} />
        <Route path="/cafe/:id" element={<CafeDetailPage />} />
        <Route path="/cafe/:id/review" element={<ReviewWritePage />} />
      </Route>
      <Route path="/owner" element={role === 'owner' ? <OwnerLayout cafeId={ownedCafeId} /> : <Navigate to={role ? home : '/'} replace />}>
        <Route index element={<OwnerHomePage />} />
        <Route path="edit" element={<OwnerEditPage />} />
        <Route path="reviews" element={<OwnerReviewsPage />} />
        <Route path="preview" element={<OwnerPreviewPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes></div>
}
