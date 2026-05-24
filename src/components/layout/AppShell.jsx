import { useIsDesktop } from '../../hooks/useMediaQuery'
import Header from './Header'
import BottomNav from './BottomNav'
import Sidebar from './Sidebar'
import DesktopHeader from './DesktopHeader'

const SIDEBAR_W = 248

const AppShell = ({
  title,
  subtitle,
  onBack,
  headerRight,
  children,
  contentMaxWidth = 1280,
  contentPadding = '24px 32px 48px',
  mobilePadding = '14px 18px 0',
  mobileHeader = true,
  mobileBottomNav = true,
  fullBleed = false,
}) => {
  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
        <Sidebar />
        <div style={{ marginLeft: SIDEBAR_W, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <DesktopHeader title={title} subtitle={subtitle} onBack={onBack} headerRight={headerRight} />
          {fullBleed ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</div>
          ) : (
            <main style={{
              flex: 1,
              width: '100%',
              maxWidth: contentMaxWidth,
              margin: '0 auto',
              padding: contentPadding,
            }}>
              {children}
            </main>
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', paddingBottom: mobileBottomNav ? 88 : 0 }}>
      {mobileHeader && <Header title={title} subtitle={subtitle} onBack={onBack} />}
      {fullBleed ? (
        children
      ) : (
        <main style={{ maxWidth: 640, margin: '0 auto', padding: mobilePadding }}>
          {children}
        </main>
      )}
      {mobileBottomNav && <BottomNav />}
    </div>
  )
}

export default AppShell
export { SIDEBAR_W }
