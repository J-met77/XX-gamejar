async function(phase) {
  const send = message => window.chrome.webview.postMessage(message)
  const check = (ok, what) => { if (!ok) throw new Error(what) }
  const byId = id => document.getElementById(id)
  const click = id => byId(id).click()
  const chapters = document.querySelectorAll('#chapter-list button')
  try {
    check(chapters.length === 11, 'chapter count')
    check(getComputedStyle(byId('splash')).position === 'fixed', 'stylesheet')
    if (phase === 0) {
      const images = __IMAGES__
      await Promise.all(images.map(async name => {
        const img = new Image()
        img.src = name
        await img.decode()
        check(img.naturalWidth, name)
      }))
      click('start')
      check(byId('intro-text').textContent.includes('沈以'), 'intro')
      click('intro')
      click('intro')
      await new Promise(done => setTimeout(done, 2300))
      check(byId('chat-log').textContent.includes('快爆照'), 'first chat')
      send('PASS opening, first chat, 11 chapters and ' + images.length + ' embedded images')
    } else if (phase === 1) {
      click('chapter-open')
      chapters[9].click()
      await new Promise(done => setTimeout(done, 900))
      check(!byId('investigation-start').closest('section').hidden, 'investigation')
      click('investigation-start')
      click('launch')
      const stickers = [...document.querySelectorAll('#phone-thread-view img[src^="stickers/"]')]
      const stickerNames=new Set(stickers.map(img=>img.getAttribute('src')))
      check(stickerNames.size === 10 && Object.keys(stickerLabels).every(name=>stickerNames.has('stickers/'+name)), 'sticker history')
      await Promise.all(stickers.map(img => img.decode()))
      check(byId('phone-thread-view').textContent.includes('你扎啤吧') &&
        byId('phone-thread-view').textContent.includes('问过豆包') &&
        byId('phone-thread-view').textContent.includes('敬自己一杯'), 'v1.2 dialogue')
      click('phone-close')
      document.querySelector('[data-place="图书馆"]').click()
      click('ev18')
      check(byId('detail').open && !byId('hand-shot').hidden, 'library')
      click('hand-shot')
      click('share')
      click('arch-open')
      byId('arch-input').value = '公道话'
      click('arch-go')
      check(byId('arch-results').textContent.includes('公道话'), 'archaeology')
      click('arch-close')
      click('link-board')
      check(document.querySelectorAll('.ev-chip').length >= 7, 'evidence')
      send('PASS v1.2 dialogue, ten stickers in history, map, evidence, screenshot, archaeology and links')
    } else {
      click('chapter-open')
      chapters[10].click()
      document.querySelector('[data-accuse="guyan"]').click()
      click('judgement-submit')
      check(window.gameHandoff.ending === 'he', 'hidden ending')
      click('ending-back')
      check(byId('judgement-clock').textContent.includes('02:00'), 'clock reset')
      send('PASS timed judgement, hidden ending and return')
    }
  } catch (error) { send('FAIL ' + error.message + ' ' + error.stack) }
}
