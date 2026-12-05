import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Wishlist from '../src/lib/theme/ryans-jewels/RyansJewelsWishlistPage.svelte'
import { loadWishlist, setWishlistSaved } from '../src/lib/theme/ryans-jewels/wishlist-flow.js'

const mocks = vi.hoisted(() => ({ rows: [] as any[], wishlist: { isWishlisted: {} as Record<string, boolean>, count: 0 }, cart: {} as any, fetch: vi.fn(), toggle: vi.fn(), success: vi.fn() }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' } } } } }))
vi.mock('$lib/core/stores/index.js', () => ({ getCartState: () => mocks.cart, getWishlistState: () => mocks.wishlist }))
vi.mock('$lib/core/services/index.js', () => ({ wishlistService: { fetchWishlist: mocks.fetch, toggleWishlist: mocks.toggle }, meilisearchService: { search: vi.fn().mockResolvedValue({ hits: [] }) }, productService: { listRelatedProducts: vi.fn().mockResolvedValue({ data: [] }), list: vi.fn().mockResolvedValue({ data: [] }) } }))
vi.mock('$lib/core/utils/index.js', () => ({ formatPrice: (value: number) => `$${value.toFixed(2)}` }))
vi.mock('svelte-sonner', () => ({ toast: { success: mocks.success } }))

beforeEach(() => {
    vi.clearAllMocks()
    mocks.rows = ['white-6', 'white-7'].map((id, index) => ({ productId: 'ring', variantId: id, product: { id: 'ring', slug: 'diamond-ring', title: 'Diamond Ring', price: 80, thumbnail: '/ring.jpg' }, variant: { id, price: 100 + index * 10, title: `Size ${index + 6}` } }))
    mocks.wishlist.isWishlisted = {}; mocks.wishlist.count = 0
    mocks.fetch.mockReset().mockImplementation(async () => ({ data: structuredClone(mocks.rows) }))
    mocks.toggle.mockReset().mockImplementation(async (selection) => {
        const found = mocks.rows.some(row => row.productId === selection.productId && row.variantId === selection.variantId)
        mocks.rows = found ? mocks.rows.filter(row => !(row.productId === selection.productId && row.variantId === selection.variantId)) : [...mocks.rows, selection]
        return { active: !found }
    })
    mocks.cart = { isUpdatingCart: false, updatingItem: {}, isOpen: false, cart: { lineItems: [] }, addOrUpdate: vi.fn(async (selection) => mocks.cart.cart.lineItems.push(selection)) }
})

describe('Wishlist server-confirmed shopping', () => {
    it('uses the saved variation price and preserves the size in product links', async () => {
        render(Wishlist)
        expect(await screen.findByText('2 saved pieces')).toBeInTheDocument()
        expect(screen.getByText('$110.00')).toBeInTheDocument()
        expect(screen.getAllByRole('link', { name: 'Diamond Ring', exact: true })[1]).toHaveAttribute('href', '/products/diamond-ring?variant_id=white-7')
        expect(mocks.wishlist.count).toBe(2)
    })
    it('keeps one working showroom card last after all saved products', async () => {
        mocks.rows = Array.from({ length: 7 }, (_, index) => ({ ...mocks.rows[0], variantId: `size-${index}` }))
        render(Wishlist)
        const cards = await screen.findAllByRole('article', { name: 'Diamond Ring' })
        const banner = screen.getByRole('complementary', { name: /Even better.*in person/ })
        expect(cards).toHaveLength(7)
        expect(cards.at(-1)?.nextElementSibling).toBe(banner)
        expect(banner.parentElement?.lastElementChild).toBe(banner)
        expect(within(banner).getByRole('link', { name: 'Visit showroom' })).toHaveAttribute('href', '/contact-us')
        expect(screen.getAllByRole('complementary')).toHaveLength(1)
    })
    it('keeps the showroom promotion out of an empty wishlist', async () => {
        mocks.rows = []
        render(Wishlist)
        expect(await screen.findByText('A few favorites, just for you.')).toBeInTheDocument()
        expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    })
    it('removes only the selected variant and keeps the other saved size', async () => {
        render(Wishlist)
        const cards = await screen.findAllByRole('article', { name: 'Diamond Ring' })
        await fireEvent.click(within(cards[0]).getByRole('button', { name: 'Remove Diamond Ring from wishlist' }))
        expect(await screen.findByText('1 saved piece')).toBeInTheDocument()
        expect(screen.getByText('Size 7')).toBeInTheDocument()
        expect(screen.queryByText('Size 6')).not.toBeInTheDocument()
        expect(mocks.wishlist.count).toBe(1)
        expect(mocks.wishlist.isWishlisted['ring-white-7']).toBe(true)
    })
    it('keeps saved pieces visible if the remove API fails', async () => {
        mocks.toggle.mockRejectedValue(new Error('Unable to save changes'))
        render(Wishlist)
        const cards = await screen.findAllByRole('article', { name: 'Diamond Ring' })
        await fireEvent.click(within(cards[0]).getByRole('button', { name: 'Remove Diamond Ring from wishlist' }))
        expect(await screen.findByRole('alert')).toHaveTextContent('Unable to save changes')
        expect(screen.getAllByRole('article', { name: 'Diamond Ring' })).toHaveLength(2)
        expect(mocks.success).not.toHaveBeenCalled()
    })
    it('adds the saved variant to the bag without removing it from the wishlist', async () => {
        render(Wishlist)
        const cards = await screen.findAllByRole('article', { name: 'Diamond Ring' })
        await fireEvent.click(within(cards[1]).getByRole('button', { name: 'Add to Cart' }))
        await waitFor(() => expect(mocks.cart.addOrUpdate).toHaveBeenCalledWith({ productId: 'ring', variantId: 'white-7', qty: 1 }))
        expect(mocks.cart.isOpen).toBe(true)
        expect(mocks.rows).toHaveLength(2)
        expect(mocks.success).toHaveBeenCalledWith('Added to your bag')
    })
    it('does not report success when the cart API silently fails', async () => {
        mocks.cart.addOrUpdate.mockResolvedValue(undefined)
        render(Wishlist)
        const cards = await screen.findAllByRole('article', { name: 'Diamond Ring' })
        await fireEvent.click(within(cards[0]).getByRole('button', { name: 'Add to Cart' }))
        expect(await screen.findByRole('alert')).toHaveTextContent('Unable to add this piece')
        expect(mocks.success).not.toHaveBeenCalled()
        expect(mocks.cart.isOpen).toBe(false)
    })
    it('offers retry on a load failure instead of showing a false empty wishlist', async () => {
        mocks.fetch.mockRejectedValueOnce(new Error('Session temporarily unavailable'))
        render(Wishlist)
        expect(await screen.findByRole('alert')).toHaveTextContent('Session temporarily unavailable')
        expect(screen.queryByText('A few favorites, just for you.')).not.toBeInTheDocument()
        await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(await screen.findByText('2 saved pieces')).toBeInTheDocument()
    })
    it('normalizes nested API ids and never toggles an already saved item off', async () => {
        mocks.rows = [{ product: { id: 'ring' }, variant: { id: 'white-7' } }]
        const rows = await loadWishlist(mocks.wishlist)
        expect(rows[0]).toMatchObject({ productId: 'ring', variantId: 'white-7' })
        await setWishlistSaved(mocks.wishlist, { productId: 'ring', variantId: 'white-7' }, true)
        expect(mocks.toggle).not.toHaveBeenCalled()
    })
    it('rejects an unconfirmed mutation and missing product identifiers', async () => {
        mocks.toggle.mockResolvedValue({ active: false })
        await expect(setWishlistSaved(mocks.wishlist, { productId: 'ring', variantId: 'white-7' }, false)).rejects.toThrow('not updated')
        await expect(setWishlistSaved(mocks.wishlist, { productId: '', variantId: '' }, true)).rejects.toThrow('unavailable')
    })
})
