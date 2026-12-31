import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const output = 'output/contact-redesign-2026-12-30'
const customer = { name: 'Contact QA', email: 'contact-qa@example.test', message: 'Could you help with a custom ring design?' }

test.beforeEach(async ({ page }) => {
	// Keep all test writes local, including unexpected contact requests.
	await page.route('**/*', route => ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())
		? route.continue()
		: route.fulfill({ status: 503, json: { message: 'QA intercepted write' } }))
	await page.goto('/contact-us', { waitUntil: 'commit' })
	await expect(page.locator('.rj-contact #name')).toBeVisible({ timeout: 30000 })
	await expect(page.locator('.rj-page-loader')).toBeHidden({ timeout: 15000 })
	await page.evaluate(() => document.fonts.ready)
	await page.waitForTimeout(700)
})

test('theme, contact links and responsive layout', async ({ page }) => {
	const contact = page.locator('.rj-contact')
	await expect(contact.getByRole('heading', { level: 1 })).toHaveText('A little guidance.A lot of care.')
	await expect(contact.getByRole('link', { name: '(410) 831-3120', exact: true })).toHaveAttribute('href', 'tel:+14108313120')
	await expect(contact.getByText('2300 North Salisbury Boulevard, Suite C113')).toBeVisible()
	await expect(contact.getByRole('link', { name: /Get directions/ })).toHaveAttribute('href', /google.com\/maps\/search/)
	for (const [label, href] of [['Explore our FAQs', '/faqs'], ['Track your order', '/order-tracking'], ['Discover our services', '/services']]) {
		await expect(contact.getByRole('link', { name: new RegExp(label) })).toHaveAttribute('href', href)
	}
	const sizes = []
	for (const width of [1920, 1440, 744, 390, 320]) {
		await page.setViewportSize({ width, height: 1000 })
		const metrics = await contact.evaluate(root => {
			const button = getComputedStyle(root.querySelector('button[type=submit]')!)
			const rgb = (s: string) => s.match(/[\d.]+/g)!.slice(0, 3).map(Number)
			const luminance = (color: number[]) => color.map(value => {
				const v = value / 255
				return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
			}).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0)
			const a = luminance(rgb(button.backgroundColor)), b = luminance(rgb(button.color))
			return {
				overflow: document.documentElement.scrollWidth - innerWidth,
				headingFont: getComputedStyle(root.querySelector('h1')!).fontFamily,
				bodyFont: getComputedStyle(root).fontFamily,
				contrast: (Math.max(a, b) + .05) / (Math.min(a, b) + .05),
				brokenImages: [...root.querySelectorAll('img')].filter(i => !i.complete || !i.naturalWidth).length,
				inputHeight: root.querySelector('#name')!.getBoundingClientRect().height
			}
		})
		expect(metrics.overflow).toBe(0)
		expect(metrics.headingFont).toContain('Castoro')
		expect(metrics.bodyFont).toContain('Figtree')
		expect(metrics.contrast).toBeGreaterThanOrEqual(4.5)
		expect(metrics.brokenImages).toBe(0)
		expect(metrics.inputHeight).toBeGreaterThanOrEqual(48)
		sizes.push({ width, ...metrics })
		if ([1440, 390, 320].includes(width)) await page.screenshot({ path: output + '/contact-' + width + '.png', fullPage: true })
	}
	writeFileSync(output + '/responsive.json', JSON.stringify(sizes, null, 2))
})

test('required fields, validation, pending state and successful submission', async ({ page }) => {
	let payload: unknown
	let release!: () => void
	const pending = new Promise<void>(resolve => { release = resolve })
	await page.route('**/api/contact-us', async route => {
		payload = route.request().postDataJSON()
		await pending
		await route.fulfill({ json: { success: true } })
	})
	const submit = page.getByRole('button', { name: 'Send message', exact: true })
	await submit.click()
	expect(await page.locator('#name').evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true)
	expect(payload).toBeUndefined()
	await page.locator('#name').fill('A')
	await page.locator('#email').fill(customer.email)
	await page.locator('#message').fill('Short')
	await submit.click()
	await expect(page.locator('#contact-name-error')).toHaveText('Name must be at least 2 characters')
	await expect(page.locator('#contact-message-error')).toHaveText('Message must be at least 10 characters')
	await expect(page.locator('#name')).toHaveAttribute('aria-describedby', 'contact-name-error')
	await expect(page.locator('#message')).toHaveAttribute('aria-invalid', 'true')
	expect(payload).toBeUndefined()
	await page.locator('#name').fill(customer.name)
	await page.locator('#message').fill(customer.message)
	await submit.click()
	const sending = page.getByRole('button', { name: 'Sending your message…' })
	await expect(sending).toBeDisabled()
	await expect(sending).toHaveAttribute('aria-busy', 'true')
	await expect(page.locator('#name')).toBeDisabled()
	await expect.poll(() => payload).toEqual(customer)
	release()
	await expect(page.locator('.contact-success')).toHaveAttribute('role', 'status')
	await expect(page.getByRole('heading', { name: 'Your message is with us.' })).toBeVisible()
	await page.screenshot({ path: output + '/contact-success.png', fullPage: true })
})

test('failed submission preserves details and allows retry', async ({ page }) => {
	let requests = 0
	await page.route('**/api/contact-us', route => {
		requests++
		return route.fulfill(requests === 1 ? { status: 503, json: { message: 'QA simulated failure' } } : { json: { success: true } })
	})
	for (const [id, value] of Object.entries(customer)) await page.locator('#' + id).fill(value)
	const submit = page.getByRole('button', { name: 'Send message', exact: true })
	await submit.click()
	await expect(page.locator('.contact-error-summary')).toHaveText('Failed to send message. Please try again later.')
	for (const [id, value] of Object.entries(customer)) await expect(page.locator('#' + id)).toHaveValue(value)
	await expect(submit).toBeEnabled()
	await page.screenshot({ path: output + '/contact-error.png', fullPage: true })
	await submit.click()
	await expect(page.locator('.contact-success')).toBeVisible()
	expect(requests).toBe(2)
})
