import { test, expect, devices } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const output = 'output/about-refinement-2026-12-30'

test.beforeEach(async ({ page, context }) => {
	await context.route('**/api/**', route => ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())
		? route.continue()
		: route.fulfill({ status: 503, json: { message: 'QA intercepted write' } }))
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/about-us', { waitUntil: 'commit' })
	await expect(page.locator('.rj-about h1')).toBeVisible({ timeout: 30000 })
	await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 15000 })
	await page.evaluate(() => document.fonts.ready)
	await page.waitForTimeout(600)
})

test('theme, imagery and responsive layout', async ({ page }) => {
	const about = page.locator('.rj-about')
	await expect(about.getByRole('heading', { level: 1 })).toHaveCount(1)
	await expect(about.getByRole('heading', { level: 1 })).toHaveText('Jewelry is personal.So are we.')
	await expect(about.locator('.about-service')).toHaveCount(3)
	await expect(about.locator('img:not([aria-hidden="true"])')).toHaveCount(5)
	await expect(about.locator('.about-personal-video video')).toHaveCount(1)
	await expect(about.getByRole('heading', { name: 'The little things make it personal.' })).toBeVisible()
	await expect(about.getByRole('heading', { name: 'Your idea. A piece of your own.' })).toBeVisible()
	await expect(about.locator('.about-personal-steps li')).toHaveCount(3)
	for (const image of await about.locator('img:not([aria-hidden="true"])').all()) {
		await expect(image).toHaveAttribute('alt', /.+/)
		await image.scrollIntoViewIfNeeded()
		await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
	}
	const sizes = []
	for (const width of [1920, 1440, 1024, 744, 390, 320]) {
		await page.setViewportSize({ width, height: 1000 })
		await page.evaluate(() => scrollTo(0, 0))
		const metrics = await about.evaluate(root => {
			const style = getComputedStyle(root.querySelector('.about-button')!)
			const rgb = (s: string) => s.match(/[\d.]+/g)!.slice(0, 3).map(Number)
			const luminance = (color: number[]) => color.map(value => {
				const v = value / 255
				return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
			}).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0)
			const a = luminance(rgb(style.backgroundColor)), b = luminance(rgb(style.color))
			return {
				overflow: document.documentElement.scrollWidth - innerWidth,
				headingFont: getComputedStyle(root.querySelector('h1')!).fontFamily,
				serviceFont: getComputedStyle(root.querySelector('.about-service h3 a')!).fontFamily,
				bodyFont: getComputedStyle(root).fontFamily,
				gutter: root.querySelector('.about-hero')!.getBoundingClientRect().left,
				contrast: (Math.max(a, b) + .05) / (Math.min(a, b) + .05),
				brokenImages: [...root.querySelectorAll('img')].filter(i => !i.complete || !i.naturalWidth).length,
				buttonHeights: [...root.querySelectorAll('.about-button')].map(b => b.getBoundingClientRect().height),
				serviceColumns: getComputedStyle(root.querySelector('.about-service-list')!).gridTemplateColumns,
				pageHeight: root.getBoundingClientRect().height
			}
		})
		expect(metrics.overflow).toBe(0)
		expect(metrics.headingFont).toContain('Castoro')
		expect(metrics.serviceFont).toContain('Figtree')
		expect(metrics.bodyFont).toContain('Figtree')
		expect(metrics.gutter).toBe(width > 1100 ? (width > 1760 ? (width - 1600) / 2 : 80) : width > 639 ? 32 : 24)
		expect(metrics.contrast).toBeGreaterThanOrEqual(4.5)
		expect(metrics.brokenImages).toBe(0)
		expect(Math.min(...metrics.buttonHeights)).toBeGreaterThanOrEqual(48)
		sizes.push({ width, ...metrics })
		if ([1440, 744, 390, 320].includes(width)) {
			await page.screenshot({ path: output + '/about-' + width + '.png', fullPage: true })
			await about.locator('.about-hero').screenshot({ path: output + '/hero-' + width + '.png', style: '.rj-header { visibility: hidden !important; }' })
			if ([1440, 390].includes(width)) await about.locator('.about-personal').screenshot({ path: output + '/personal-' + width + '.png', style: '.rj-header { visibility: hidden !important; }' })
			if (width === 390) await about.locator('.about-services').screenshot({ path: output + '/craft-390.png', style: '.rj-header { visibility: hidden !important; }' })
		}
	}
	writeFileSync(output + '/responsive.json', JSON.stringify(sizes, null, 2))
})

test('section navigation, contact destinations and keyboard focus', async ({ page }) => {
	const about = page.locator('.rj-about')
	await expect(about.locator('.about-hero-actions').getByRole('link', { name: 'Explore our jewelry', exact: true })).toHaveAttribute('href', '/products')
	for (const [name, href] of [['Explore our jewelry', '/products'], ['Discover custom design', '/custom'], ['View jewelry services', '/services']]) {
		await expect(about.locator('.about-service').getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
	}
	await expect(about.getByRole('link', { name: /Get directions/ })).toHaveAttribute('href', /google.com\/maps\/search/)
	await expect(about.getByRole('link', { name: /Get directions/ })).toHaveAttribute('rel', 'noopener noreferrer')
	await expect(about.getByRole('link', { name: 'Explore custom design', exact: true })).toHaveAttribute('href', '/custom')
	await expect(about.locator('.about-phone')).toHaveAttribute('href', 'tel:+14108313120')
	await expect(about.locator('address')).toContainText('2300 North Salisbury Boulevard, Suite C113')
	await about.locator('.about-hero-actions .about-button').focus()
	await page.keyboard.press('Tab')
	const storyLink = about.getByRole('link', { name: 'Get to know us', exact: true })
	await expect(storyLink).toBeFocused()
	expect(await storyLink.evaluate(el => getComputedStyle(el).outlineWidth)).toBe('2px')
	for (const width of [1440, 390, 320]) {
		await page.setViewportSize({ width, height: 1000 })
		for (const id of ['our-story', 'our-craft', 'made-personal', 'discover-ryan']) {
			await about.locator('.about-index a[href="#' + id + '"]').click()
			await expect(page).toHaveURL(new RegExp('#' + id + '$'))
			// The app settles anchor scrolling over two animation frames.
			await expect.poll(() => about.locator('#' + id).evaluate(el => el.getBoundingClientRect().top),
				{ message: 'Anchor ' + id + ' at ' + width + 'px' }).toBeGreaterThanOrEqual(0)
			await expect.poll(() => about.locator('#' + id).evaluate(el => el.getBoundingClientRect().top)).toBeLessThanOrEqual(250)
		}
	}
	await about.getByRole('link', { name: 'Store details & hours', exact: true }).click()
	await expect(page).toHaveURL(/\/contact-us$/)
	await expect(page.locator('.rj-contact h1')).toHaveText('A little guidance.A lot of care.')
})


test('uses the landing page font styles and sizes', async ({ page, context }) => {
	const reference = await context.newPage()
	try {
		await reference.goto('/', { waitUntil: 'commit' })
		await expect(reference.locator('.rh-hero-title').first()).toBeVisible({ timeout: 30000 })
		await reference.evaluate(() => document.fonts.ready)
		const report = []
		const typography = (el: Element) => {
			const s = getComputedStyle(el)
			return { family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, style: s.fontStyle, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing }
		}
		for (const width of [1920, 1440, 1024, 744, 390, 320]) {
			await page.setViewportSize({ width, height: 1000 })
			await reference.setViewportSize({ width, height: 1000 })
			const expected = {
				hero: await reference.locator('.rh-hero-title').first().evaluate(typography),
				accent: await reference.locator('.rh-hero-title em').first().evaluate(typography),
				heading: await reference.locator('#rh-custom-title').evaluate(typography),
				description: await reference.locator('.rh-hero-description').first().evaluate(typography),
				button: await reference.locator('.rh-button').first().evaluate(typography),
				subheading: await reference.locator('.store-services strong').first().evaluate(typography)
			}
			expect.soft(await page.locator('.about-hero h1').evaluate(typography)).toEqual(expected.hero)
			expect.soft(await page.locator('.about-hero h1 em').evaluate(typography)).toEqual(expected.accent)
			for (const heading of await page.locator('.rj-about h2').all()) {
				expect.soft(await heading.evaluate(typography)).toEqual(expected.heading)
			}
			expect.soft(await page.locator('.about-hero-intro').evaluate(typography)).toEqual(expected.description)
			expect.soft(await page.locator('.about-button').first().evaluate(typography)).toEqual(expected.button)
			for (const heading of await page.locator('.rj-about h3').all()) {
				expect.soft(await heading.evaluate(typography)).toEqual(expected.subheading)
			}
			report.push({ width, ...expected })
		}
		writeFileSync(output + '/typography-parity.json', JSON.stringify(report, null, 2))
	} finally {
		await reference.close()
	}
})


test('workshop video autoplays and loops with a compact pause control', async ({ page, browser }) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' })
	await page.waitForLoadState('networkidle')
	const video = page.getByLabel('Ryan Jewelers workshop video', { exact: true })
	await expect(video).not.toHaveAttribute('controls')
	await expect(video).toHaveAttribute('preload', 'none')
	await expect(video).not.toHaveAttribute('src', /.+/)
	await video.scrollIntoViewIfNeeded()
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => !el.paused && el.readyState >= 2)).toBe(true)
	expect(await video.evaluate((el: HTMLVideoElement) => el.muted && el.loop && el.playsInline && !el.controls)).toBe(true)
	const time = await video.evaluate((el: HTMLVideoElement) => el.currentTime)
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(time)
	const duration = await video.evaluate((el: HTMLVideoElement) => { el.currentTime = el.duration - .25; return el.duration })
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeLessThan(duration / 2)
	await page.getByRole('button', { name: 'Pause Ryan Jewelers workshop video', exact: true }).click()
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true)
	await page.getByRole('button', { name: 'Play Ryan Jewelers workshop video', exact: true }).focus()
	await page.keyboard.press('Enter')
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(false)
	await page.locator('.rj-about h1').scrollIntoViewIfNeeded()
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true)
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await video.scrollIntoViewIfNeeded()
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true)

	const mobile = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'no-preference' })
	try {
		await mobile.route('**/api/**', route => ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())
			? route.continue() : route.fulfill({ status: 503, json: { message: 'QA intercepted write' } }))
		const mobilePage = await mobile.newPage()
		await mobilePage.goto(new URL('/about-us', page.url()).href, { waitUntil: 'networkidle' })
		const mobileVideo = mobilePage.getByLabel('Ryan Jewelers workshop video', { exact: true })
		await mobileVideo.scrollIntoViewIfNeeded()
		await expect.poll(() => mobileVideo.evaluate((el: HTMLVideoElement) => !el.paused && el.readyState >= 2)).toBe(true)
		await expect(mobileVideo).not.toHaveAttribute('controls')
		expect(await mobileVideo.evaluate((el: HTMLVideoElement) => el.muted && el.loop && el.playsInline)).toBe(true)
		await mobilePage.getByRole('button', { name: 'Pause Ryan Jewelers workshop video', exact: true }).tap()
		await expect.poll(() => mobileVideo.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true)
		expect(await mobilePage.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
		await mobilePage.locator('.about-personal-photo').screenshot({ path: test.info().outputPath('workshop-autoplay-mobile.png') })
	} finally {
		await mobile.close()
	}
})
