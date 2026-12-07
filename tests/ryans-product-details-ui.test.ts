import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte'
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

describe('catalog ring style picker', () => {
    it('shows compact style images and updates the name and cart variant on selection', async () => {
        state.page.data.product.options.push({ id: 'style', title: 'Ring Style', values: [{ value: 'Solitaire' }, { value: 'Hidden Halo' }] })
        state.page.data.product.variants = [
            { id: 'white-7', price: 100, options: [{ optionId: 'size', value: '7' }, { optionId: 'style', value: 'Solitaire' }] },
            { id: 'hidden-6', price: 140, options: [{ optionId: 'size', value: '6' }, { optionId: 'style', value: 'Hidden Halo' }] },
            { id: 'hidden-7', price: 150, options: [{ optionId: 'size', value: '7' }, { optionId: 'style', value: 'Hidden Halo' }] }
        ]
        render(ProductDetails)
        const picker = screen.getByRole('group', { name: 'Ring style', exact: true })
        expect(screen.getByLabelText('Selected ring style')).toHaveTextContent('Solitaire')
        expect(within(picker).getAllByRole('button')).toHaveLength(2)
        const hidden = within(picker).getByRole('button', { name: 'Hidden Halo', exact: true })
        expect(hidden.querySelector('img')).toHaveAttribute('width', '30')
        expect(hidden.querySelector('img')).toHaveAttribute('height', '30')
        expect(hidden.querySelector('img')).toHaveAttribute('src', '/ryans-jewels/product/styles/hidden-halo.svg')
        await fireEvent.click(hidden)
        expect(screen.getByLabelText('Selected ring style')).toHaveTextContent('Hidden Halo')
        expect(hidden).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByRole('combobox', { name: 'Select Ring Size' })).toHaveValue('7')
        expect(screen.getAllByRole('button', { name: 'Hidden Halo', exact: true })).toHaveLength(1)
        await fireEvent.click(screen.getByRole('button', { name: 'Add to Cart', exact: true }))
        await waitFor(() => expect(state.product.cartState.addOrUpdate).toHaveBeenCalledWith({ productId: 'ring', variantId: 'hidden-7', qty: 1 }))
    })
    it('supports all style names when those options exist in the catalog', () => {
        const values = ['Solitaire', 'Halo', 'Hidden Halo', 'Three Stone', 'Pavé', 'Cathedral', 'Split Shank', 'Vintage', 'Bezel', 'Tension']
        state.page.data.product.options.push({ id: 'style', title: 'Style', values: values.map(value => ({ value })) })
        state.page.data.product.variants = values.map((value, index) => ({ id: index ? `style-${index}` : 'white-7', price: 100 + index, options: [{ optionId: 'size', value: '7' }, { optionId: 'style', value }] }))
        render(ProductDetails)
        const picker = screen.getByRole('group', { name: 'Ring style', exact: true })
        expect(within(picker).getAllByRole('button')).toHaveLength(values.length)
        for (const value of values) expect(within(picker).getByRole('button', { name: value, exact: true }).querySelector('img')?.getAttribute('src')).toMatch(/\/product\/styles\/.+\.svg$/)
    })
    it('uses the matching grouped product, preserving the current size and metal', async () => {
        Object.assign(state.page.data.product, {
            attributes: [{ name: 'Ring Style', value: 'Solitaire', isGrouped: true }],
            ag: { 'Ring Style': ['Solitaire', 'Hidden Halo'] },
            pg: [
                { id: 'ring', slug: 'ring', 'Ring Style': 'Solitaire', 'Ring Size': '7', 'Metal Color': 'White Gold' },
                { id: 'other-size', slug: 'hidden-size-6', 'Ring Style': 'Hidden Halo', 'Ring Size': '6', 'Metal Color': 'White Gold' },
                { id: 'hidden', slug: 'hidden-size-7', 'Ring Style': 'Hidden Halo', 'Ring Size': '7', 'Metal Color': 'White Gold' }
            ]
        })
        render(ProductDetails)
        await fireEvent.click(screen.getByRole('button', { name: 'Hidden Halo', exact: true }))
        await waitFor(() => expect(state.goto).toHaveBeenCalledWith('/products/hidden-size-7', { noScroll: true, keepFocus: true }))
    })
    it('shows a single catalog style without inventing additional choices', () => {
        state.page.data.product.title = 'Round Solitaire Engagement Ring in 14K Gold'
        render(ProductDetails)
        const picker = screen.getByRole('group', { name: 'Ring style', exact: true })
        expect(screen.getByLabelText('Selected ring style')).toHaveTextContent('Solitaire')
        expect(within(picker).getAllByRole('button')).toHaveLength(1)
        expect(within(picker).getByRole('button', { name: 'Solitaire' })).toBeDisabled()
        expect(screen.queryByRole('button', { name: 'Hidden Halo', exact: true })).not.toBeInTheDocument()
    })
    it('does not add ring styles to products without catalog style information', () => {
        state.page.data.product.title = 'Diamond Stud Earrings'
        state.page.data.product.options.push({ id: 'style', title: 'Style', values: [{ value: 'Stud' }, { value: 'Hoop' }] })
        render(ProductDetails)
        expect(screen.queryByRole('group', { name: 'Ring style', exact: true })).not.toBeInTheDocument()
    })
})
