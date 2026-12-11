if (location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  const status = document.getElementById('offline-status')
  status.hidden = false
  status.textContent = '正在准备离线资源，可以先开始玩。'

  navigator.serviceWorker.register('./sw.js')
    .then(registration => {
      if (registration.active) return
      const worker = registration.installing || registration.waiting
      if (!worker) return
      return new Promise((resolve, reject) => {
        function checkState() {
          if (worker.state === 'activated') resolve()
          if (worker.state === 'redundant') reject(new Error('Offline cache unavailable'))
        }
        worker.addEventListener('statechange', checkState)
        checkState()
      })
    })
    .then(() => { status.textContent = '离线资源已就绪。' })
    .catch(() => { status.textContent = '离线资源未准备好，下次联网打开会重试。' })
}
