(() => {
  const loadedVersion = document.currentScript.dataset.airiVersion
  const updateEntry = '/api/__demo/app'
  if (location.pathname === updateEntry) {
    const from = new URLSearchParams(location.search).get('from') || '/'
    // Restore the stage or settings URL before AIRI's router sees the page.
    const route = from.startsWith('/') && !from.startsWith('//') && !from.includes('\\')
      ? new URL(from, location.origin) : new URL('/', location.origin)
    history.replaceState(history.state, '', route.origin === location.origin && route.pathname !== updateEntry ? route : '/')
  }

  function mount() {
    const host = document.createElement('div')
    const panel = host.attachShadow({ mode: 'open' })
    panel.innerHTML = `
      <style>
        :host { position: fixed; z-index: 90; inset: max(10px, env(safe-area-inset-top)) auto auto 50%;
          transform: translateX(-50%); text-align: center; font: 13px/1.4 system-ui; }
        button, output { border: 1px solid #cec4dd; background: #f9f5ff; color: #3f2e57; border-radius: 18px; }
        button { font: inherit; font-weight: 600; cursor: pointer; min-height: 36px; padding: 6px 14px; white-space: nowrap; }
        button[data-update] { background: #563477; border-color: #563477; color: white; }
        button:focus-visible { outline: 2px solid #8d55c0; outline-offset: 2px; }
        output:not([hidden]) { display: block; margin-top: 4px; padding: 4px 10px; white-space: nowrap; }
      </style>
      <button type="button">检查更新</button>
      <output role="status" aria-live="polite" hidden></output>`
    const button = panel.querySelector('button')
    const status = panel.querySelector('output')
    button.title = `当前版本 ${loadedVersion.slice(0, 12)}`
    document.body.append(host)

    let available = false
    let checking = false
    let lastChecked = 0
    function announce(message) {
      status.textContent = message
      status.hidden = !message
    }

    async function check(manual = false, apply = false) {
      if (checking || (!manual && (document.hidden || Date.now() - lastChecked < 5000))) return
      checking = true
      lastChecked = Date.now()
      button.disabled = true
      if (manual) announce(apply ? '正在准备新版…' : '正在检查…')
      try {
        const response = await fetch('/api/__demo/version', {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        })
        if (response.status === 401) {
          if (manual) announce('演示登录已过期，请重新打开演示。')
          return
        }
        if (!response.ok) throw new Error('version unavailable')
        const { version } = await response.json()
        if (!/^[a-f0-9]{64}$/.test(version)) throw new Error('invalid version')
        const changed = version !== loadedVersion
        if (changed && apply) {
          const from = location.pathname + location.search + location.hash
          location.replace(updateEntry + '?' + new URLSearchParams({ from }))
          return
        }
        if (changed && !available) announce('发现新版本，点击后重新加载。')
        if (!changed && (manual || available)) announce('当前已是最新版本。')
        available = changed
        button.toggleAttribute('data-update', available)
        button.textContent = available ? '有新版本 · 更新' : '检查更新'
      } catch {
        if (manual) announce('暂时无法检查更新，请稍后重试。')
      } finally {
        checking = false
        button.disabled = false
      }
    }

    button.addEventListener('click', () => check(true, available))
    document.addEventListener('visibilitychange', () => check())
    window.addEventListener('focus', () => check())
    setInterval(() => check(), 60000)
    check()

    // Update an older Workbox registration without waiting for its large cache.
    navigator.serviceWorker?.getRegistration().then(registration => registration?.update()).catch(() => {})
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true })
  else mount()
})()
