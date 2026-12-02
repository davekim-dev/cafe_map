// 카페틈(CAFE TEUM) 로고 — 담당: 프런트 B (공통 UI)
// 팀원이 만든 SVG 로고를 React 문법으로 옮긴 부품이에요.
//
// ─ 쓰는 법 ───────────────────────────────────────────────
//   import Logo from '../components/common/Logo.jsx'
//   // (pages/customer, pages/owner 안에서는 '../../components/common/Logo.jsx')
//
//   <Logo />                  // 기본 크기 (심볼 44px)
//   <Logo size={64} />        // 크게 (글자도 같은 비율로 커져요)
//   <Logo showText={false} /> // 심볼(T 테이블 그림)만
//
// ※ 글꼴 'Pretendard'는 앱에 아직 없어서, 없으면 폰 기본 글꼴로 보여요.

/**
 * @param {{ size?: number, showText?: boolean }} props
 *   size: 심볼 크기(px), 기본 44 / showText: 오른쪽 글자를 보여줄지, 기본 true
 */
export default function Logo({ size = 44, showText = true }) {
  // 글자 크기를 심볼 크기에 맞춰 같은 비율로 바꿔요. (원본: 심볼 44px일 때 20px·11px)
  const scale = size / 44

  return (
    <div
      className="cafe-teum-logo"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12 * scale,
        fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* 심볼 마크 (T = 카페 테이블) */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="카페틈 로고"
      >
        {/* 배경 라운드 사각형 */}
        <rect width="48" height="48" rx="12" fill="#FBF8F3" />
        {/* 테이블 상판 (T의 가로획) */}
        <rect x="10" y="14" width="28" height="4" rx="2" fill="#4A3525" />
        {/* 테이블 기둥 (T의 세로획) */}
        <rect x="22.25" y="18" width="3.5" height="17" fill="#4A3525" />
        {/* 테이블 받침대 */}
        <path
          d="M16 35C16 33.8954 16.8954 33 18 33H30C31.1046 33 32 33.8954 32 35H16Z"
          fill="#4A3525"
        />
        {/* 빈자리·여유를 상징하는 작은 스툴(의자) */}
        <rect x="11" y="25" width="7" height="2.5" rx="1.25" fill="#C87D55" />
        <line x1="13" y1="27.5" x2="12.5" y2="35" stroke="#C87D55" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="27.5" x2="16.5" y2="35" stroke="#C87D55" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* 글자 (카페틈 / CAFE TEUM) */}
      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span
            style={{
              fontSize: 20 * scale,
              fontWeight: 800,
              color: '#3B2818',
              letterSpacing: '-0.03em',
            }}
          >
            카페틈
          </span>
          <span
            style={{
              fontSize: 11 * scale,
              fontWeight: 700,
              color: '#8C6D53',
              letterSpacing: '0.14em',
              marginTop: 2 * scale,
            }}
          >
            CAFE <strong style={{ color: '#C87D55', fontWeight: 900 }}>T</strong>EUM
          </span>
        </div>
      )}
    </div>
  )
}
