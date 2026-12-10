import { createDemoProduct, createDemoVariant, demoDefaults, demoOptions, demoProductOptions } from './product-demo-data.js'

export class ProductDemoState {
	selections = $state({ ...demoDefaults })
	product = $state(createDemoProduct())
	qty = $state(1)
	selectedVariant = $state<any>({})
	selectedImage = $state('')
	showReviewForm = $state(false)
	showLoginModal = $state(false)
	outOfStock = $state(false)
	checkoutOpen = $state(false)
	wishlistState = $state({ isWishlisted: {} as Record<string, boolean> })
	returnPlugin = { active: true, html: '<p>Sample policy: eligible unworn pieces may be returned within 30 days. Personalised items have separate terms. This preview does not establish a store policy.</p>' }
	cartState = $state({ cart: { lineItems: [] as any[] }, isOpen: false, isUpdatingCart: false, addOrUpdate: async (selection: any) => {
		const variant = this.product.variants.find(item => item.id === selection.variantId)
		if (!variant || selection.productId !== this.product.id || this.outOfStock || !Number.isInteger(selection.qty) || selection.qty < 1) throw new Error('Choose an available demo variation.')
		const existing = this.cartState.cart.lineItems.find(item => item.variantId === selection.variantId)
		if (existing) existing.qty += selection.qty
		else this.cartState.cart.lineItems.push({ ...selection, title: this.product.title, variantTitle: variant.title, price: variant.price, thumbnail: variant.thumbnail })
	} })
	selectOption = (id: string, value: string) => {
		const option = this.product.options.find(item => item.id === id)
		if (!option?.values.some(item => item.value === value)) throw new Error('This demo option is unavailable.')
		this.selections[id] = value
		if (id === 'metal') this.selections.purity = value === 'Platinum' ? '950' : value === 'Sterling Silver' ? '925' : ['14K', '18K', '22K'].includes(this.selections.purity) ? this.selections.purity : '14K'
		const variant = createDemoVariant(this.selections)
		this.product.variants = [variant]
		this.product.options = demoProductOptions(this.selections)
		this.product.attributes = variant.attributes
		this.selectedVariant = variant
		return variant
	}
	incrementQuantity = () => { if (this.qty < 10) this.qty++ }
	decrementQuantity = () => { if (this.qty > 1) this.qty-- }
	toggleWishlist = (key: string) => { this.wishlistState.isWishlisted[key] = !this.wishlistState.isWishlisted[key] }
	removeItem = (id: string) => { this.cartState.cart.lineItems = this.cartState.cart.lineItems.filter(item => item.variantId !== id) }
	addReview = (name: string, rating: number, review: string) => {
		if (!review.trim() || !Number.isInteger(rating) || rating < 1 || rating > 5) return false
		this.product.ratings.unshift({ id: `sample-${Date.now()}`, name: `${name.trim() || 'Demo visitor'} (demo)`, rating, review: review.trim(), createdAt: new Date().toISOString() })
		this.product.reviewCount = this.product.ratings.length
		this.showReviewForm = false
		return true
	}
}
