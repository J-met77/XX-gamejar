const assert = require('node:assert/strict')
const path = require('node:path')
const {chromium, webkit, devices} = require('playwright')

const url = process.env.GAME_URL || 'http://127.0.0.1:8765/'
const previews = process.env.PREVIEW_DIR

async function chapter(page, name) {
  await page.goto(url)
  await page.locator('#chapter-open').tap()
  await page.locator('#chapter-list button').filter({
    has: page.locator('b', {hasText: name})
  }).tap()
}

async function layout(page, selector) {
  const target = page.locator(selector)
  await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  assert(box, selector)
  assert(box.width >= 44 && box.height >= 44, `${selector} must have a 44px touch target`)
  assert(box.x >= -1 && box.x + box.width <= page.viewportSize().width + 1, `${selector} overflows horizontally`)
}

async function advanceTo(page, selector) {
  const target = page.locator(selector)
  for (let i = 0; i < 120; i++) {
    if (await target.isVisible()) return
    await page.clock.runFor(500)
  }
  throw new Error(`Timed out waiting for ${selector}`)
}

async function verify(browser, profile, name) {
  const context = await browser.newContext(profile)
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })

  try {
    await page.goto(url)
    await layout(page, '#start')
    await layout(page, '#chapter-open')
    if (previews && name === 'android') await page.screenshot({path: path.join(previews, '手机开屏.png')})
    await page.locator('#start').tap()
    await page.locator('#intro-dialogue').tap()
    await page.locator('#intro-dialogue').tap()
    await page.locator('#intro-phone').waitFor()

    await page.clock.install()
    await chapter(page, '食堂晚饭')
    await page.locator('#speed-chip').tap()
    await page.locator('#speed-chip').tap()
    await advanceTo(page, '[data-food="mark"]')
    await layout(page, '[data-food="mark"]')
    await page.locator('[data-food="mark"]').tap()
    await advanceTo(page, '#phone-continue')
    await layout(page, '#phone-continue')
    await page.locator('#phone-continue').tap()
    assert.equal(await page.locator('#phone-continue').isVisible(), false)

    await chapter(page, '自由搜证')
    await page.clock.runFor(800)
    await page.locator('#investigation-start').tap()
    if (previews && name === 'android') await page.screenshot({path: path.join(previews, '手机搜证地图.png')})
    const rooms = [
      ['教室', 4, '讲台电脑'],
      ['食堂', 2, '江梨的餐盘'],
      ['宿舍走廊', 4, '公告栏'],
      ['图书馆', 3, '借阅单']
    ]
    for (const [room, count, item] of rooms) {
      await page.locator(`[data-place="${room}"]`).tap()
      if (profile.viewport.width < profile.viewport.height) {
        assert.equal(await page.locator('#scene-items button').count(), count)
        await page.locator('#scene-items button').filter({hasText: item}).tap()
      } else {
        await page.locator('.scene-art button').filter({hasText: item}).tap()
      }
      await page.locator('#share').tap()
      await page.locator('#investigation-map').tap()
    }
    await page.locator('#mobile-chat').tap()
    assert(await page.locator('#phone-thread-view .chat-row').count() > 0)
    await page.locator('#phone-close').tap()
    await page.locator('#arch-open').tap()
    await page.locator('#arch-input').fill('复核')
    await page.locator('#arch-go').tap()
    assert.match(await page.locator('#arch-results').innerText(), /两条发言/)
    await page.locator('#arch-close').tap()
    await page.locator('#link-board').tap()
    await page.locator('#link-hint').tap()
    assert((await page.locator('#link-result').innerText()).length > 0)
    await page.locator('#link-close').tap()
    await page.locator('#investigation-judge').tap()
    await page.locator('[data-accuse="guyan"]').tap()
    await page.locator('#judgement-submit').tap()
    await page.locator('#ending-title').waitFor()
    assert.match(await page.locator('#ending-title').innerText(), /清醒止损|狼狈为奸|反串破局/)
    await page.locator('#ending-restart').tap()
    await page.locator('#chapter-open').waitFor()
    assert.deepEqual(errors, [])
    console.log(`PASS ${name}: touch, timed choices, four rooms, search, evidence board and ending`)
  } finally {
    await context.close()
  }
}

async function verifyOffline(browser) {
  const context = await browser.newContext(devices['Pixel 7'])
  try {
    const page = await context.newPage()
    await page.goto(url)
    await page.getByText('离线资源已就绪。', {exact: true}).waitFor()
    const assets = await page.evaluate(async () => {
      const name = (await caches.keys()).find(key => key.startsWith('jiegeng:'))
      return (await (await caches.open(name)).keys()).length
    })
    assert(assets >= 40, `Missing precached assets: ${assets}`)
    await context.setOffline(true)
    await chapter(page, '指认与结局')
    await page.locator('[data-accuse="guyan"]').tap()
    await page.locator('#judgement-submit').tap()
    assert.equal(await page.locator('#ending-title').innerText(), '反串破局')
    console.log(`PASS offline reload and ending (${assets} cached assets)`)
  } finally {
    await context.close()
  }
}

async function main() {
  if (process.argv.includes('--webkit')) {
    const browser = await webkit.launch()
    try {
      await verify(browser, devices['iPhone 13'], 'iphone-webkit')
    } finally {
      await browser.close()
    }
    return
  }
  const browser = await chromium.launch({channel: 'chrome'})
  try {
    await verify(browser, devices['Pixel 7'], 'android')
    await verify(browser, devices['iPhone SE'], 'small-iphone-viewport')
    await verify(browser, devices['Pixel 7 landscape'], 'android-landscape')
    await verifyOffline(browser)
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
