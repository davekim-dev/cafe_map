// 공통 부품 확인 `/dev/components` — 담당: 프런트 B
// 팀원이 실제 버튼, 스위치, 정보창을 눌러 보는 화면이에요.
import StatusBadge from '../components/common/StatusBadge.jsx'
import Button from '../components/common/Button.jsx'
import { useEffect, useState } from 'react'
import Toast from '../components/common/Toast.jsx'
import Switch from '../components/common/Switch.jsx'
import Stepper from '../components/common/Stepper.jsx'
import Chip from '../components/common/Chip.jsx'
import BackHeader from '../components/common/BackHeader.jsx'
import BottomSheet from '../components/common/BottomSheet.jsx'
import { useNavigate } from 'react-router-dom'
export default function DevComponents() {
  const navigate = useNavigate()
  const [promotionOn, setPromotionOn] = useState(true)
  const [seats, setSeats] = useState(2)
  const [hasOutlets, setHasOutlets] = useState(false)
  const [showNotice, setShowNotice] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    if (!showNotice) return
    const timer = setTimeout(() => setShowNotice(false), 3000)
    return () => clearTimeout(timer)
  }, [showNotice])
  return (
    <main style={{ padding: '20px' }}>
      <BackHeader title="공통 부품 확인" onBack={() => navigate('/owner')} />
      <h2>카페 상태 표시</h2>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        <StatusBadge level="free" />
        <StatusBadge level="normal" />
        <StatusBadge level="busy" />
        <StatusBadge level="paused" />
      </div>
      <h2>공통 버튼</h2>
      <div style={{ display: 'flex', gap: '8px' }}>
        <Button>기본 버튼</Button>
        <Button variant="outline">테두리 버튼</Button>
      </div>
      <h2>공통 스위치</h2>
      <label style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        지도에 홍보 노출
        <Switch label="지도에 홍보 노출" checked={promotionOn} onChange={setPromotionOn} />
      </label>
      <h2>좌석 수 조절</h2>
      <Stepper label="남은 좌석" value={seats} min={0} max={30} onChange={setSeats} />

      <h2>안내 문구</h2>
      <Button onClick={() => setShowNotice(true)}>안내 문구 보기</Button>
      <Toast message={showNotice ? '테스트 안내 문구예요.' : ''} />
      <h2>조건 선택</h2>
      <Chip selected={hasOutlets} onClick={() => setHasOutlets(value => !value)}>
        콘센트 있음
      </Chip>
      <h2>카페 정보창</h2>
      <Button onClick={() => setSheetOpen(true)}>카페 정보 보기</Button>
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="카페 온기"
      >
        <p>흑석동 · 남은 좌석 2개</p>
      </BottomSheet>
    </main>
  )
}
