import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { wishlistRecommendations } from '../src/lib/theme/ryans-jewels/wishlist-recommendations.js'
import Recommendations from '../src/lib/theme/ryans-jewels/RjWishlistRecommendations.svelte'

const mocks = vi.hoisted(() => ({ related: vi.fn(), search: vi.fn() }))
vi.mock('$lib/core/services/index.js', () => ({ productService: { listRelatedProducts: mocks.related }, meilisearchService: { search: mocks.search } }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' } } } } }))
vi.mock('$lib/core/utils/index.js', () => ({ formatPrice: (value: number) => `$${Number(value).toFixed(2)}`, cn: (...values: any[]) => values.filter(Boolean).join(' ') }))

const ring = { productId: 'saved-ring', product: { id: 'saved-ring', title: 'Diamond Ring', sku: 'RJ-R-3450-YG', slug: 'saved-ring' } }
const earrings = { productId: 'saved-earrings', product: { id: 'saved-earrings', title: 'Halo Earrings', sku: 'RJ-E-8080-YG', slug: 'saved-earrings' } }
const piece = (id: string, title = 'Diamond Ring', sku = `RJ-R-${id}-YG`) => ({ id, slug: id, title, sku, thumbnail: `/${id}.webp`, price: 100, options: [{ id: 'metal', title: 'Metal Color', values: [{ value: 'Yellow Gold' }] }], variants: [{ id: `${id}-yellow`, options: [{ optionId: 'metal', value: 'Yellow Gold' }], price: 100 }] })

beforeEach(() => {
    mocks.related.mockReset().mockResolvedValue({ data: [piece('4000')] })
    mocks.search.mockReset().mockResolvedValue({ hits: [piece('4000')] })
})

describe('Wishlist related pieces', () => {
    it('queries each saved jewelry family once and balances mixed recommendations', async () => {
        mocks.search.mockImplementation(async ({ categories }) => ({ hits: categories === 'women' ? [piece('9000', 'Diamond Earrings', 'RJ-E-9000-YG')] : [piece('4000'), piece('5000')] }))
        const result = await wishlistRecommendations([ring, { ...ring, variantId: 'another-size' }, earrings])
        expect(mocks.search).toHaveBeenCalledTimes(2)
        expect(mocks.search).toHaveBeenCalledWith({ page: 1, categories: expect.stringContaining('engagement'), query: undefined, sort: 'createdAt:desc' })
        expect(mocks.search).toHaveBeenCalledWith({ page: 1, categories: 'women', query: undefined, sort: 'createdAt:desc' })
        expect(result.map(item => item.id)).toEqual(['4000', '9000', '5000'])
    })
    it('excludes saved designs, duplicate metals, demo products and unlinked records', async () => {
        mocks.search.mockResolvedValue({ hits: [piece('saved-ring'), piece('same-design', 'Ring', 'RJ-R-3450-WG'), piece('4000'), piece('other-metal', 'Ring', 'RJ-R-4000-WG'), piece('demo', 'Ring', 'DMY-R-1'), { id: 'unlinked' }] })
        expect((await wishlistRecommendations([ring])).map(item => item.id)).toEqual(['4000'])
    })
    it('continues to the next page when the first page only contains saved designs', async () => {
        mocks.search.mockResolvedValueOnce({ hits: [piece('same-design', 'Ring', 'RJ-R-3450-WG')], totalPages: 2 }).mockResolvedValueOnce({ hits: [piece('4000')], totalPages: 2 })
        expect((await wishlistRecommendations([ring])).map(item => item.id)).toEqual(['4000'])
        expect(mocks.search).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }))
    })
    it('uses necklace search and falls back to a real category id for other jewelry', async () => {
        await wishlistRecommendations([{ product: { title: 'Diamond Necklace' } }])
        expect(mocks.search).toHaveBeenCalledWith({ page: 1, categories: undefined, query: 'Necklaces', sort: 'createdAt:desc' })
        await wishlistRecommendations([{ product: { title: 'Diamond Brooch', categoryId: 'brooches' } }])
        expect(mocks.related).toHaveBeenCalledWith({ page: 1, categoryId: 'brooches' })
    })
    it('does not request unrelated catalog products for an empty or unknown wishlist', async () => {
        expect(await wishlistRecommendations([])).toEqual([])
        expect(await wishlistRecommendations([{ product: { title: 'Unavailable piece' } }])).toEqual([])
        expect(mocks.related).not.toHaveBeenCalled()
        expect(mocks.search).not.toHaveBeenCalled()
    })
    it('renders working product links using the shared landing page cards', async () => {
        render(Recommendations, { items: [ring] })
        expect(await screen.findByRole('button', { name: 'Add Diamond Ring to cart' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Buy Diamond Ring now' })).toHaveAttribute('href', '/products/4000')
        expect(screen.getByRole('heading', { name: 'You May Also Like' })).toBeInTheDocument()
        expect(screen.getByRole('region', { name: 'Jewelry related to your wishlist' })).toBeInTheDocument()
    })
    it('offers retry after a recommendations API failure', async () => {
        mocks.search.mockRejectedValueOnce(new Error('offline'))
        render(Recommendations, { items: [ring] })
        expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load related pieces')
        await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(await screen.findByRole('button', { name: 'Add Diamond Ring to cart' })).toBeInTheDocument()
    })
    it('ignores a stale response after the saved product category changes', async () => {
        let completeOld!: (value: any) => void
        mocks.search.mockImplementationOnce(() => new Promise(resolve => completeOld = resolve)).mockResolvedValueOnce({ hits: [piece('9000', 'Diamond Earrings', 'RJ-E-9000-YG')] })
        const view = render(Recommendations, { items: [ring] })
        await waitFor(() => expect(mocks.search).toHaveBeenCalledTimes(1))
        await view.rerender({ items: [earrings] })
        expect(await screen.findByRole('button', { name: 'Add Diamond Earrings to cart' })).toBeInTheDocument()
        completeOld({ hits: [piece('4000')] })
        await new Promise(resolve => setTimeout(resolve, 0))
        expect(screen.queryByRole('button', { name: 'Add Diamond Ring to cart' })).not.toBeInTheDocument()
    })
})
