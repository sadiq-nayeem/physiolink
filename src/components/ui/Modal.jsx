import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useIsDesktop } from '../../hooks/useMediaQuery'

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const isDesktop = useIsDesktop()

  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = 'hidden'
    const onKey = e => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const desktopWidths = { sm: 400, md: 560, lg: 760, xl: 920, full: 1200 }
  const mobileWidths  = { sm: 384, md: 448, lg: 512, xl: 576, full: '100%' }
  const maxW = (isDesktop ? desktopWidths : mobileWidths)[size] ?? (isDesktop ? 560 : 448)

  const containerAlign = isDesktop ? 'center' : 'flex-end'
  const cardRadius = isDesktop ? 18 : '20px 20px 0 0'
  const cardMaxHeight = isDesktop ? '88vh' : '92vh'
  const cardAnim = isDesktop ? 'animate-fade-in' : 'animate-slide-up'

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: containerAlign, justifyContent: 'center',
      padding: isDesktop ? 24 : 0,
    }}>
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
        className="animate-fade-in"
      />
      <div
        className={cardAnim}
        style={{
          position: 'relative', width: '100%', maxWidth: maxW,
          background: 'var(--color-surface)',
          borderRadius: cardRadius,
          maxHeight: cardMaxHeight,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow)',
          border: isDesktop ? '1px solid var(--color-border)' : 'none',
        }}
      >
        {title && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '18px 20px 14px', borderBottom: '1px solid var(--color-border)', flexShrink: 0,
          }}>
            <h2 style={{ fontSize: 17, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>{title}</h2>
            <button
              onClick={onClose}
              aria-label="Close"
              style={{
                width: 32, height: 32, borderRadius: 10, border: 'none',
                background: 'var(--color-surface-muted)', color: 'var(--color-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', outline: 'none',
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal
