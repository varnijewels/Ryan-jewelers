import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Toaster, toast as coreToast } from '@misiki/kitcommerce-core'
import { toast } from 'svelte-sonner'
import Card from '../src/lib/theme/ryans-jewels/RjProductCard.svelte'

const mocks = vi.hoisted(() => ({ cart: {} as any, add: vi.fn(), goto: vi.fn() }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto }))
vi.mock('$app/state', () => ({ page: { data: { store: { id: 'store-1', currency: { code: 'USD' } } } } }))
vi.mock('$lib/core/stores/index.js', () => ({ getCartState: () => mocks.cart }))
vi.mock('$lib/core/utils/index.js', () => ({ cn: (...v: any[]) => v.filter(Boolean).join(' '), formatPrice: (v: number) => `$${Number(v).toFixed(2)}` }))
vi.mock('svelte/transition', () => ({ fly: () => ({ duration: 0 }) }))

const products = [
    { id: 'earrings', slug: 'diamond-earrings', title: 'Diamond Earrings in White Gold', thumbnail: '/earrings.jpg', price: 80, variants: [{ id: 'earrings-white', price: 80, options: [] }] },
    { id: 'pendant', slug: 'diamond-pendant', title: 'Diamond Pendant in Yellow Gold', thumbnail: '/pendant.jpg', price: 90, variants: [{ id: 'pendant-yellow', price: 90, options: [] }] }
]

beforeEach(() => {
    vi.clearAllMocks()
    mocks.cart = { cart: { lineItems: [] }, isOpen: false, isUpdatingCart: false, updatingItem: {}, addOrUpdate: mocks.add }
    mocks.add.mockImplementation(async (selection) => { mocks.cart.cart.lineItems.push({ ...selection }) })
    vi.stubGlobal('fetch', vi.fn(async (url) => ({ ok: true, json: async () => products.find(product => String(url).endsWith(product.slug)) })))
})

describe('Cart notifications with the actual app toaster', () => {
    it('uses the same notification store for storefront messages and the root toaster', () => {
        expect(toast).toBe(coreToast)
    })

    it('renders a top notification for each added product without a modal or navigation', async () => {
        render(Toaster, { position: 'top-center', class: 'rj-notifications', closeButton: true })
        for (const product of products) render(Card, { product })

        for (const product of products) {
            await fireEvent.click(screen.getByRole('button', { name: `Add ${product.title} to cart` }))
            await waitFor(() => {
                const notification = screen.getByText(product.title, { selector: '[data-description]' }).closest('[data-sonner-toast]')
                expect(notification).toBeVisible()
                expect(notification).toHaveAttribute('data-type', 'success')
                expect(notification).toHaveAttribute('data-mounted', 'true')
                expect(notification).toHaveAttribute('data-visible', 'true')
                expect(notification).toHaveAttribute('data-y-position', 'top')
                expect(notification).toHaveAttribute('data-x-position', 'center')
                expect(within(notification as HTMLElement).getByText('Added to your cart')).toBeVisible()
                expect(notification?.querySelector('[data-icon] .lucide-shopping-bag')).toBeInTheDocument()
                expect(within(notification as HTMLElement).getByRole('button', { name: 'Close toast' })).toBeVisible()
            })
        }

        expect(mocks.cart.cart.lineItems).toHaveLength(2)
        expect(mocks.cart.isOpen).toBe(false)
        expect(mocks.goto).not.toHaveBeenCalled()
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        const lastNotification = screen.getByText(products[1].title, { selector: '[data-description]' }).closest('[data-sonner-toast]') as HTMLElement
        await fireEvent.click(within(lastNotification).getByRole('button', { name: 'Close toast' }))
        await waitFor(() => expect(lastNotification).not.toBeInTheDocument())
        expect(screen.getByText(products[0].title, { selector: '[data-description]' })).toBeVisible()
    })
})
