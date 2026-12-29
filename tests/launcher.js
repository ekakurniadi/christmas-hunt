'use strict'
// Local test fixture for a sandboxed frame with a per-tab save channel.
// Only a small opaque string in this tab's current navigation entry is shared.
// The frame never receives the page's URL, other state, or storage access.
;(() => {
  if (window !== top || location.pathname !== '/game/') return
  const game = document.querySelector('iframe[sandbox="allow-scripts"]')
  let connection
  window.addEventListener('message', event => {
    if (!game || event.origin !== 'null' || event.source !== game.contentWindow) return
    if (event.data !== 'noel-tab-v1' || event.ports.length !== 1) return
    connection?.close()
    connection = event.ports[0]
    const port = connection
    const saved = history.state?.noelTab
    port.onmessage = ({data}) => {
      if (typeof data !== 'string' || data.length > 768) return
      try {
        const state = {...history.state}
        if (data) state.noelTab = data
        else delete state.noelTab
        history.replaceState(state, '')
        port.postMessage({ok:true})
      } catch {
        port.postMessage({ok:false})
      }
    }
    port.postMessage({value: typeof saved === 'string' && saved.length <= 768 ? saved : ''})
  })
})()
