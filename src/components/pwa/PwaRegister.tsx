'use client'

import { useEffect, useState } from 'react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showBanner, setShowBanner] = useState(false)
  const [updateReady, setUpdateReady] = useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return
    if (process.env.NODE_ENV !== 'production') return

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
        reg.addEventListener('updatefound', () => {
          const next = reg.installing
          if (!next) return
          next.addEventListener('statechange', () => {
            if (next.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateReady(reg)
            }
          })
        })
      } catch {}
    }
    register()
  }, [])

  useEffect(() => {
    const dismissed = typeof window !== 'undefined' && localStorage.getItem('welloff-install-dismissed')
    if (dismissed) return

    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
      setShowBanner(true)
    }
    window.addEventListener('beforeinstallprompt', handler)

    const installedHandler = () => {
      setShowBanner(false)
      setInstallPrompt(null)
    }
    window.addEventListener('appinstalled', installedHandler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', installedHandler)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'dismissed') {
      localStorage.setItem('welloff-install-dismissed', String(Date.now()))
    }
    setInstallPrompt(null)
    setShowBanner(false)
  }

  const handleDismiss = () => {
    setShowBanner(false)
    try { localStorage.setItem('welloff-install-dismissed', String(Date.now())) } catch {}
  }

  const handleUpdate = () => {
    if (!updateReady?.waiting) return
    updateReady.waiting.postMessage({ type: 'SKIP_WAITING' })
    window.location.reload()
  }

  return (
    <>
      {showBanner && installPrompt && (
        <div
          role="dialog"
          aria-label="Install WellOff"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] max-w-md w-[calc(100%-2rem)]"
        >
          <div className="rounded-xl border border-cyan-400/30 bg-[#0d1526]/95 backdrop-blur-md shadow-2xl p-4 flex items-center gap-3">
            <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white">Install WellOff</div>
              <div className="text-xs text-white/60">Faster launch, offline access, and home-screen icon.</div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-xs px-3 py-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/5 transition"
            >
              Not now
            </button>
            <button
              onClick={handleInstall}
              className="text-xs font-semibold px-3 py-1.5 rounded-md bg-cyan-400 text-black hover:bg-cyan-300 transition"
            >
              Install
            </button>
          </div>
        </div>
      )}

      {updateReady && (
        <div
          role="status"
          aria-label="Update available"
          className="fixed bottom-4 right-4 z-[9999] max-w-sm"
        >
          <div className="rounded-xl border border-purple-400/30 bg-[#0d1526]/95 backdrop-blur-md shadow-2xl p-3 flex items-center gap-3">
            <div className="text-xs text-white">New version available</div>
            <button
              onClick={handleUpdate}
              className="text-xs font-semibold px-3 py-1 rounded-md bg-purple-500 text-white hover:bg-purple-400 transition"
            >
              Reload
            </button>
          </div>
        </div>
      )}
    </>
  )
}
