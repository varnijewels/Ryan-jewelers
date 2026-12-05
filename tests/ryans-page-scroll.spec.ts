import { expect, test } from '@playwright/test'

test('one-finger swipes over the homepage diamond keep scrolling the page', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, baseURL: 'http://127.0.0.1:3000' })
	const page = await context.newPage()
	await page.goto('/')
	const canvas = page.locator('.diamond-model canvas')
	await expect(canvas).toBeVisible()
	await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 12000 })
	await canvas.evaluate(el => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight / 2 + el.getBoundingClientRect().height / 2, behavior: 'instant' }))
	const box = (await canvas.boundingBox())!
	const before = await page.evaluate(() => scrollY)
	const session = await context.newCDPSession(page)
	const x = box.x + box.width / 2, y = box.y + box.height * .8
	await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
	for (let step = 1; step <= 8; step++) {
		await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - step * 25 }] })
		await page.waitForTimeout(35)
	}
	await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 50)
	await expect(canvas).toHaveCSS('touch-action', 'pan-y')
	await context.close()
})

test('the ring preview lets wheel input scroll the page and keeps explicit zoom controls', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/ring-builder')
	const canvas = page.locator('.ring-preview canvas')
	await expect(canvas).toBeVisible()
	await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 12000 })
	const box = (await canvas.boundingBox())!
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
	const before = await page.evaluate(() => scrollY)
	await page.mouse.wheel(0, 400)
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100)
	await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
	const resetBox = (await canvas.boundingBox())!
	await page.mouse.move(resetBox.x + resetBox.width / 2, resetBox.y + resetBox.height / 2)
	await page.keyboard.down('Control')
	await page.mouse.wheel(0, 1000)
	await page.keyboard.up('Control')
	await expect(page.getByRole('button', { name: 'Zoom out', exact: true })).toBeDisabled()
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
	await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
	await expect(page.getByRole('button', { name: 'Zoom out', exact: true })).toBeEnabled()
})

test('the ring preview still supports two-finger pinch zoom on mobile', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, baseURL: 'http://127.0.0.1:3000' })
	const page = await context.newPage()
	await page.goto('/ring-builder')
	const canvas = page.locator('.ring-preview canvas')
	await expect(canvas).toBeVisible()
	await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 12000 })
	const box = (await canvas.boundingBox())!
	const session = await context.newCDPSession(page)
	const x = box.x + box.width / 2, y = box.y + box.height / 2
	await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 25, y, id: 1 }, { x: x + 25, y, id: 2 }] })
	for (let step = 1; step <= 6; step++) {
		await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 25 - step * 12, y, id: 1 }, { x: x + 25 + step * 12, y, id: 2 }] })
		await page.waitForTimeout(35)
	}
	await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
	await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeDisabled()
	await context.close()
})

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
	test(`ring options pass scrolling to the page at the list boundary (${reducedMotion})`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion })
		await page.goto('/ring-builder')
		await expect(page.locator('.ring-preview canvas')).toBeVisible()
		await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 12000 })
		const panel = page.locator('.rb-panel-body')
		await panel.evaluate(el => { el.scrollTop = el.scrollHeight })
		const box = (await panel.boundingBox())!
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
		const before = await page.evaluate(() => scrollY)
		await page.mouse.wheel(0, 400)
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100)
	})
}

for (const width of [1440, 412]) {
	test(`closing login opened from the account menu releases page scrolling (${width}px)`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto('/ring-builder')
		await expect(page.locator('.ring-preview canvas')).toBeVisible()
		await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 12000 })
		await page.getByRole('button', { name: 'Open account menu' }).click()
		await expect(page.locator('.rj-guest-menu')).toBeVisible()
		await page.getByRole('menuitem', { name: 'Sign in / Create Account' }).click()
		await expect(page.locator('.rj-auth-popup')).toBeVisible()
		await expect(page.locator('.rj-guest-menu')).toBeHidden()
		await expect.poll(() => page.evaluate(() => document.body.style.position)).toBe('fixed')
		await page.getByRole('button', { name: 'Close modal button' }).click()
		await expect(page.locator('.rj-auth-popup')).toBeHidden()
		await expect.poll(() => page.evaluate(() => [document.body.style.overflow, document.body.style.position])).toEqual(['', ''])
		await expect(page.locator('html')).not.toHaveClass(/lenis-stopped/)
		await page.mouse.move(width / 2, 550)
		const before = await page.evaluate(() => scrollY)
		await page.mouse.wheel(0, 400)
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100)
	})
}
