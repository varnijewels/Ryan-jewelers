import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Card from '../src/lib/theme/ryans-jewels/RjProductCard.svelte'

const mocks = vi.hoisted(() => ({ cart: {} as any, add: vi.fn(), goto: vi.fn(), success: vi.fn() }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto }))
vi.mock('$app/state', () => ({ page: { data: { store: { id: 'store-1', currency: { code: 'USD' } } } } }))
vi.mock('$lib/core/stores/index.js', () => ({ getCartState: () => mocks.cart }))
vi.mock('$lib/core/utils/index.js', () => ({ cn: (...v: any[]) => v.filter(Boolean).join(' '), formatPrice: (v: number) => `$${Number(v).toFixed(2)}` }))
vi.mock('svelte-sonner', () => ({ toast: { success: mocks.success } }))
vi.mock('svelte/transition', () => ({ fly: () => ({ duration: 0 }) }))

const earrings = { id: 'earrings', slug: 'diamond-earrings', title: 'Diamond Earrings in White Gold', thumbnail: '/earrings.jpg', price: 80, variants: [{ id: 'earrings-white', price: 80, stock: 3, options: [] }] }
const ring = { ...earrings, id: 'ring-6', slug: 'ring-6', title: 'Diamond Ring in 14K White Gold', variants: [{ id: 'white-6', price: 80, options: [] }], ag: { 'Metal Color': ['White Gold', 'Yellow Gold'], 'Ring Size': ['6', '7'], 'Metal Stamp': ['14K'] }, pg: [
    { id: 'ring-6', slug: 'ring-6', variantId: 'white-6', 'Metal Color': 'White Gold', 'Metal Stamp': '14K', 'Ring Size': '6' },
    { id: 'ring-7', slug: 'ring-7', variantId: 'white-7', 'Metal Color': 'White Gold', 'Metal Stamp': '14K', 'Ring Size': '7' },
    { id: 'yellow-7', slug: 'yellow-7', variantId: 'yellow-7', 'Metal Color': 'Yellow Gold', 'Metal Stamp': '14K', 'Ring Size': '7' }
] }

beforeEach(() => {
    vi.clearAllMocks()
    mocks.cart = { cart: { lineItems: [] }, isOpen: false, isUpdatingCart: false, updatingItem: {}, addOrUpdate: mocks.add }
    mocks.add.mockReset().mockImplementation(async (selection) => {
        const line = mocks.cart.cart.lineItems.find((line: any) => line.productId === selection.productId && line.variantId === selection.variantId)
        if (line) line.qty += selection.qty
        else mocks.cart.cart.lineItems.push({ ...selection })
    })
    mocks.goto.mockReset().mockResolvedValue(undefined)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => earrings }))
})

afterEach(() => vi.restoreAllMocks())

describe('Product card add to cart', () => {
    it('adds a real variant and shows a top notification without navigation or a drawer', async () => {
        render(Card, { product: earrings })
        await fireEvent.click(screen.getByRole('button', { name: `Add ${earrings.title} to cart` }))
        await waitFor(() => expect(mocks.success).toHaveBeenCalledTimes(1))
        expect(mocks.add).toHaveBeenCalledWith({ productId: 'earrings', variantId: 'earrings-white', qty: 1 })
        expect(mocks.success).toHaveBeenCalledWith('Added to your cart', expect.objectContaining({ description: earrings.title, position: 'top-center', duration: 5000, icon: expect.any(Function) }))
        expect(mocks.cart.isOpen).toBe(false)
        expect(mocks.goto).not.toHaveBeenCalled()
    })
    it('adds the ring variant shown on the card without opening a size popup', async () => {
        const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
        vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => ring } as Response)
        render(Card, { product: ring })
        await fireEvent.click(screen.getByRole('button', { name: `Add ${ring.title} to cart` }))
        await waitFor(() => expect(mocks.success).toHaveBeenCalledWith('Added to your cart', expect.objectContaining({ description: ring.title, position: 'top-center' })))
        expect(mocks.add).toHaveBeenCalledWith({ productId: 'ring-6', variantId: 'white-6', qty: 1 })
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(mocks.cart.isOpen).toBe(false)
        expect(mocks.goto).not.toHaveBeenCalled()
        expect(back).not.toHaveBeenCalled()
    })
    it('adds the selected metal variant without asking for size in a popup', async () => {
        const item = { ...earrings, id: 'legacy-ring', title: 'Diamond Ring', options: [{ id: 'metal', title: 'Metal Color', values: [{ value: 'White Gold' }, { value: 'Yellow Gold' }] }, { id: 'size', title: 'Ring Size', values: [{ value: '6' }, { value: '7' }] }], attributes: [{ name: 'Metal Color', value: 'White Gold' }], variants: [
            { id: 'white-6', price: 80, options: [{ optionId: 'metal', value: 'White Gold' }, { optionId: 'size', value: '6' }] },
            { id: 'white-7', price: 90, options: [{ optionId: 'metal', value: 'White Gold' }, { optionId: 'size', value: '7' }] },
            { id: 'yellow-7', price: 90, options: [{ optionId: 'metal', value: 'Yellow Gold' }, { optionId: 'size', value: '7' }] }
        ] }
        vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => item } as Response)
        render(Card, { product: item })
        await fireEvent.click(screen.getByRole('button', { name: 'Select Yellow Gold' }))
        await fireEvent.click(screen.getByRole('button', { name: 'Add Diamond Ring to cart' }))
        await waitFor(() => expect(mocks.success).toHaveBeenCalledTimes(1))
        expect(mocks.add).toHaveBeenCalledWith({ productId: 'legacy-ring', variantId: 'yellow-7', qty: 1 })
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(mocks.goto).not.toHaveBeenCalled()
    })
    it('prevents adding more than available stock', async () => {
        mocks.cart.cart.lineItems = [{ productId: 'earrings', variantId: 'earrings-white', qty: 3 }]
        const item = { ...earrings, manageInventory: true }
        vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => item } as Response)
        render(Card, { product: item })
        await fireEvent.click(screen.getByRole('button', { name: `Add ${item.title} to cart` }))
        expect(await screen.findByRole('alert')).toHaveTextContent('out of stock')
        expect(mocks.add).not.toHaveBeenCalled()
        expect(mocks.goto).not.toHaveBeenCalled()
    })
    it('allows retry after a product request fails and does not invent a success', async () => {
        vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'))
        render(Card, { product: earrings })
        const button = screen.getByRole('button', { name: `Add ${earrings.title} to cart` })
        await fireEvent.click(button)
        expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load this piece')
        expect(mocks.success).not.toHaveBeenCalled()
        await fireEvent.click(button)
        await waitFor(() => expect(mocks.success).toHaveBeenCalledTimes(1))
    })
    it('keeps the shopper on the card when the cart service silently fails', async () => {
        mocks.add.mockResolvedValue(undefined)
        render(Card, { product: earrings })
        await fireEvent.click(screen.getByRole('button', { name: `Add ${earrings.title} to cart` }))
        expect(await screen.findByRole('alert')).toHaveTextContent('Unable to add this piece')
        expect(mocks.success).not.toHaveBeenCalled()
        expect(mocks.goto).not.toHaveBeenCalled()
    })
    it('blocks duplicate clicks while a cart request is pending', async () => {
        let finish!: () => void
        mocks.add.mockImplementation(() => new Promise<void>(resolve => finish = () => { mocks.cart.cart.lineItems.push({ productId: 'earrings', variantId: 'earrings-white', qty: 1 }); resolve() }))
        render(Card, { product: earrings })
        const button = screen.getByRole('button', { name: `Add ${earrings.title} to cart` })
        await fireEvent.click(button)
        await waitFor(() => expect(mocks.add).toHaveBeenCalledTimes(1))
        await fireEvent.click(button)
        expect(mocks.add).toHaveBeenCalledTimes(1)
        finish()
        await waitFor(() => expect(mocks.success).toHaveBeenCalledTimes(1))
    })
    it('shows confirmation only after the cart service confirms the product was added', async () => {
        let finish!: () => void
        mocks.add.mockImplementation(() => new Promise<void>(resolve => finish = () => { mocks.cart.cart.lineItems.push({ productId: 'earrings', variantId: 'earrings-white', qty: 1 }); resolve() }))
        render(Card, { product: earrings })
        await fireEvent.click(screen.getByRole('button', { name: `Add ${earrings.title} to cart` }))
        await waitFor(() => expect(mocks.add).toHaveBeenCalledTimes(1))
        expect(mocks.success).not.toHaveBeenCalled()
        expect(mocks.cart.isOpen).toBe(false)
        finish()
        await waitFor(() => expect(mocks.success).toHaveBeenCalledWith('Added to your cart', expect.objectContaining({ description: earrings.title, position: 'top-center' })))
        expect(mocks.cart.isOpen).toBe(false)
        expect(mocks.goto).not.toHaveBeenCalled()
    })
})
