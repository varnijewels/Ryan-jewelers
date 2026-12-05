import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { caratSizeChoices } from '../src/lib/theme/ryans-jewels/product-details.logic.js'
import ProductDetails from '../src/lib/theme/ryans-jewels/RyansJewelsProductDetails.svelte'

const state = vi.hoisted(() => ({ page: { url: new URL('https://test/products/ring?variant_id=white-7'), data: {} as any }, product: {} as any, goto: vi.fn().mockResolvedValue(undefined), error: vi.fn() }))
vi.mock('$app/state', () => ({ page: state.page }))
vi.mock('$app/navigation', () => ({ goto: state.goto, preloadData: vi.fn() }))
vi.mock('$lib/core/composables/index.js', () => ({ useProductState: () => state.product }))
vi.mock('$lib/core/services/index.js', () => ({ productService: { listRelatedProducts: vi.fn().mockResolvedValue({ data: [] }) } }))
vi.mock('svelte-sonner', () => ({ toast: { error: state.error, success: vi.fn() } }))
vi.mock('$lib/core/utils/index.js', () => ({ cn: (...values: any[]) => values.filter(Boolean).join(' '), formatPrice: (value: number) => `$${Number(value).toFixed(2)}`, dateOnly: String, time: String, timestampToAgo: String }))
vi.mock('$lib/components/auth/login-modal.svelte', () => import('../src/lib/components/ui/skeleton/skeleton.svelte'))
vi.mock('../src/lib/theme/ryans-jewels/RjWideBanner.svelte', () => import('../src/lib/components/ui/skeleton/skeleton.svelte'))

beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
    state.page.data = { store: { currency: { code: 'USD' } }, product: {
        id: 'ring', slug: 'ring', title: 'Diamond Ring', price: 90, images: '/front.jpg,/side.jpg',
        options: [{ id: 'size', title: 'Ring Size', values: [{ value: '6' }, { value: '7' }] }],
        variants: [{ id: 'white-6', price: 90, options: [{ optionId: 'size', value: '6' }] }, { id: 'white-7', price: 100, options: [{ optionId: 'size', value: '7' }] }]
    } }
    state.product = { qty: 1, userState: {}, wishlistState: { isWishlisted: {} },
        incrementQuantity: vi.fn(() => state.product.qty++), decrementQuantity: vi.fn(() => state.product.qty--),
        cartState: { cart: { lineItems: [] }, isOpen: false, addOrUpdate: vi.fn(async (selection) => state.product.cartState.cart.lineItems.push(selection)) }
    }
})

describe('Ryan product purchase controls', () => {
    it('adds the selected variation and quantity, opening the bag without navigating', async () => {
        render(ProductDetails)
        expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled()
        expect(screen.queryByRole('slider', { name: 'Carat size' })).not.toBeInTheDocument()
        await fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
        await fireEvent.click(screen.getByRole('button', { name: 'Add to Cart', exact: true }))
        await waitFor(() => expect(state.product.cartState.addOrUpdate).toHaveBeenCalledWith({ productId: 'ring', variantId: 'white-7', qty: 2 }))
        expect(state.product.cartState.isOpen).toBe(true)
        expect(state.goto).not.toHaveBeenCalled()
    })
    it('confirms the item before Buy Now opens checkout and closes the drawer', async () => {
        render(ProductDetails)
        await fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }))
        await waitFor(() => expect(state.goto).toHaveBeenCalledWith('/checkout/address'))
        expect(state.product.cartState.cart.lineItems).toEqual([{ productId: 'ring', variantId: 'white-7', qty: 1 }])
        expect(state.product.cartState.isOpen).toBe(false)
    })
    it('stays on the product when an add silently fails', async () => {
        state.product.cartState.addOrUpdate.mockResolvedValue(undefined)
        render(ProductDetails)
        await fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }))
        await waitFor(() => expect(state.error).toHaveBeenCalledWith('Unable to add this item. Please try again.'))
        expect(state.goto).not.toHaveBeenCalled()
        expect(state.product.cartState.isOpen).toBe(false)
    })
    it('keeps the confirmed item and reports checkout navigation failure separately', async () => {
        state.goto.mockRejectedValueOnce(new Error('Navigation failed'))
        render(ProductDetails)
        await fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }))
        await waitFor(() => expect(state.error).toHaveBeenCalledWith('Unable to start checkout. Please try again.'))
        expect(state.product.cartState.cart.lineItems).toEqual([{ productId: 'ring', variantId: 'white-7', qty: 1 }])
        expect(state.product.cartState.addOrUpdate).toHaveBeenCalledTimes(1)
        expect(state.error).not.toHaveBeenCalledWith('Unable to add this item. Please try again.')
        expect(screen.getByRole('button', { name: 'Buy Now' })).toBeEnabled()
    })
    it('keeps both purchase actions disabled while a cart request is pending', async () => {
        let finish!: () => void
        state.product.cartState.addOrUpdate.mockImplementation(() => new Promise<void>(resolve => finish = resolve))
        render(ProductDetails)
        await fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }))
        expect(screen.getByRole('button', { name: 'Taking you to checkout…' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Add to Cart', exact: true })).toBeDisabled()
        finish()
        await waitFor(() => expect(screen.getByRole('button', { name: 'Buy Now' })).toBeEnabled())
        expect(state.product.cartState.addOrUpdate).toHaveBeenCalledTimes(1)
    })
    it('preserves the selected ring size when changing native options', async () => {
        render(ProductDetails)
        expect(screen.getByRole('combobox', { name: 'Select Ring Size' })).toHaveValue('7')
        await fireEvent.change(screen.getByRole('combobox', { name: 'Select Ring Size' }), { target: { value: '6' } })
        await fireEvent.click(screen.getByRole('button', { name: 'Add to Cart', exact: true }))
        await waitFor(() => expect(state.product.cartState.addOrUpdate).toHaveBeenCalledWith({ productId: 'ring', variantId: 'white-6', qty: 1 }))
        expect(String(state.goto.mock.calls[0][0])).toContain('variant_id=white-6')
    })
    it('offers a discrete carat slider only for available product weights', async () => {
        state.page.data.product.options.push({ id: 'carat', title: 'Carat Weight', values: [{ value: '2 ct' }, { value: '1 ct' }, { value: '1.25 ct' }] })
        state.page.data.product.variants = [
            { id: 'white-7', price: 100, options: [{ optionId: 'size', value: '7' }, { optionId: 'carat', value: '1 ct' }] },
            { id: 'white-large', price: 150, options: [{ optionId: 'size', value: '7' }, { optionId: 'carat', value: '1.25 ct' }] },
            { id: 'white-largest', price: 200, options: [{ optionId: 'size', value: '7' }, { optionId: 'carat', value: '2 ct' }] }
        ]
        render(ProductDetails)
        const slider = screen.getByRole('slider', { name: 'Carat size' })
        expect(slider).toHaveAttribute('aria-valuetext', '1 ct')
        await fireEvent.keyDown(slider, { key: 'ArrowRight' })
        await fireEvent.keyUp(slider, { key: 'ArrowRight' })
        await waitFor(() => expect(screen.getByText('$150.00')).toBeInTheDocument())
        await fireEvent.click(screen.getByRole('button', { name: 'Add to Cart', exact: true }))
        await waitFor(() => expect(state.product.cartState.addOrUpdate).toHaveBeenCalledWith({ productId: 'ring', variantId: 'white-large', qty: 1 }))
    })
    it('sorts decimal and fractional carats and excludes sizes, karats and invalid weights', () => {
        const values = ['2 ct', '1/2 ct', '1.25 ct'].map(value => ({ value }))
        expect(caratSizeChoices({ title: 'Carat Weight', values }).map(item => item.carats)).toEqual([0.5, 1.25, 2])
        for (const title of ['Ring Size', 'Metal Stamp', 'Karat']) expect(caratSizeChoices({ title, values })).toEqual([])
        expect(caratSizeChoices({ title: 'Carat Weight', values: [{ value: '1 ct' }] })).toEqual([])
        expect(caratSizeChoices({ title: 'Carat Weight', values: [{ value: '1 ct' }, { value: 'Unknown' }] })).toEqual([])
    })
    it('keeps out-of-stock items unavailable and the wishlist login flow intact', async () => {
        Object.assign(state.page.data.product, { manageInventory: true, stock: 0 })
        render(ProductDetails)
        expect(screen.getByRole('button', { name: 'Out of Stock' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Add to Cart', exact: true })).toBeDisabled()
        await fireEvent.click(screen.getByRole('button', { name: 'Add to wishlist' }))
        expect(state.product.showLoginModal).toBe(true)
    })
})
