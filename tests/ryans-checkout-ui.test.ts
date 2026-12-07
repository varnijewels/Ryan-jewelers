import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte'
import { fromStore, writable } from 'svelte/store'
// JSDOM lacks Web Animations; the slide is verified in the browser.
vi.mock('svelte/transition', async (original) => ({ ...await original<typeof import('svelte/transition')>(), fly: () => ({ duration: 0 }) }))
const mocks = vi.hoisted(() => ({ goto: vi.fn().mockResolvedValue(undefined), auth: vi.fn(), cart: { cart: { id: 'c1', qty: 1, subtotal: 125, total: 125, lineItems: [{ id: 'l1', productId: 'p1', variantId: 'v1', slug: 'ring', title: 'Oval halo ring', thumbnail: '/ring.webp', qty: 1, price: 125 }] }, hasLoaded: Promise.resolve(), isUpdatingCart: false, updatingItem: {}, isOpen: true, update: vi.fn(), remove: vi.fn(), addOrUpdate: vi.fn() } }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' }, plugins: { isGuestCheckout: { active: true } }, country: { code: 'US' } }, checkoutCountries: [{value:'US',name:'United States'}, {value:'IN',name:'India'}, {value:'GB',name:'United Kingdom'}, {value:'AE',name:'United Arab Emirates'}] }, url: new URL('http://localhost:3000/checkout/cart') } }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto }))
vi.mock('$lib/core/stores/index.js', () => ({ getCartState: () => mocks.cart, getUserState: () => ({ user: null, hasLoaded: Promise.resolve() }), getWishlistState: () => ({ isWishlisted: {}, count: 0 }) }))
vi.mock('$lib/core/utils/index.js', () => ({ formatPrice: (v: number) => '$' + v.toFixed(2), fireGTagEvent: vi.fn() }))
vi.mock('$lib/core/services/index.js', () => ({ wishlistService: { fetchWishlist: vi.fn(), toggleWishlist: vi.fn() } }))
vi.mock('$lib/core/components/index.js', () => ({ showAuthModal: mocks.auth }))
import Cart from '../src/lib/theme/ryans-jewels/RyansJewelsCartPage.svelte'
import Drawer from '../src/lib/theme/ryans-jewels/RjCartDrawer.svelte'
import Address from '../src/lib/theme/ryans-jewels/RjCheckoutAddress.svelte'
const initialCart = structuredClone(mocks.cart.cart)
const cartStore = writable(mocks.cart.cart)
const reactiveCart = fromStore(cartStore)
Object.defineProperty(mocks.cart, 'cart', { get: () => reactiveCart.current, set: (cart) => cartStore.set(cart) })
const metalGroups = [
 { id: 'p1', slug: 'ring', variantId: 'v1', 'Metal Type': 'White Gold', 'Metal Stamp': '14K', 'Ring Size': '6', thumbnail: '/white.webp', images: '/white-side.webp' },
 { id: 'p2', slug: 'rose-ring', variantId: 'v2', 'Metal Type': 'Rose Gold', 'Metal Stamp': '14K', 'Ring Size': '6', thumbnail: '/rose.webp', images: '/rose-side.webp' }
]
beforeEach(() => {
 vi.clearAllMocks()
 HTMLElement.prototype.scrollIntoView = vi.fn()
 mocks.cart.addOrUpdate.mockReset()
 vi.stubGlobal('fetch', vi.fn(async (url: string) => {
  const group = url.includes('rose-ring') ? metalGroups[1] : metalGroups[0]
  return { ok: true, json: async () => ({ ...group, pg: metalGroups, ag: { 'Metal Type': ['White Gold', 'Rose Gold'] }, variants: [{ id: group.variantId, options: [], stock: 20 }] }) }
 }))
 mocks.cart.cart = structuredClone(initialCart)
 mocks.cart.update.mockReset()
 mocks.cart.isOpen = true
 mocks.cart.isUpdatingCart = false
 mocks.cart.updatingItem = {}
 HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open','') }
})
describe('Checkout customer interactions', () => {
 it('updates the cart page quantity and estimated total, then removes the last item', async () => {
  mocks.cart.update.mockImplementation(async ({ qty }) => {
   mocks.cart.cart = { ...mocks.cart.cart, qty, subtotal: 125 * qty, total: 125 * qty, lineItems: qty ? [{ ...mocks.cart.cart.lineItems[0], qty }] : [] }
  })
  render(Cart, { cartState: mocks.cart, cartModule: {} })
  await fireEvent.click(await screen.findByRole('button', { name: 'Increase quantity for Oval halo ring' }))
  expect(await screen.findByText('2 pieces in your bag')).toBeInTheDocument()
  expect(screen.getAllByText('$250.00').length).toBeGreaterThan(0)
  await fireEvent.click(screen.getByRole('button', { name: 'Remove Oval halo ring' }))
  expect(await screen.findByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Checkout as guest' })).not.toBeInTheDocument()
 })
 it('offers account sign-in when a guest saves a cart item to the wishlist', async () => {
  render(Cart, { cartState: mocks.cart, cartModule: {} })
  await fireEvent.click(await screen.findByRole('button', { name: 'Save to wishlist' }))
  expect(mocks.auth).toHaveBeenCalledWith('login', { redirect: '/checkout/cart' })
  expect(mocks.cart.cart.lineItems).toHaveLength(1)
 })

 it('offers guest checkout without opening an auth modal', async () => {
  render(Cart, { cartState: mocks.cart, cartModule: {} })
  await fireEvent.click(await screen.findByRole('button', { name: 'Checkout as guest' }))
  expect(mocks.goto).toHaveBeenCalledWith('/checkout/address')
  expect(mocks.auth).not.toHaveBeenCalled()
 })
 it('keeps sign-in optional with a checkout return destination', async () => {
  render(Cart, { cartState: mocks.cart, cartModule: {} })
  await fireEvent.click(await screen.findByRole('button', { name: 'Sign in', exact: true }))
  expect(mocks.auth).toHaveBeenCalledWith('login', { redirect: '/checkout/address' })
 })
 it('shows the selected cart item and routes its drawer checkout to the cart review', async () => {
  render(Drawer)
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'Oval halo ring', exact: true })[0]).toHaveAttribute('href','/products/ring?variant_id=v1')
  await fireEvent.click(screen.getByRole('button', { name: 'Checkout', exact: true }))
  expect(mocks.goto).toHaveBeenCalledWith('/checkout/cart')
 })
 it('keeps Escape on the same close path so the drawer can slide out', async () => {
  render(Drawer)
  const cancel = new Event('cancel', { cancelable: true })
  await fireEvent(screen.getByRole('dialog'), cancel)
  expect(cancel.defaultPrevented).toBe(true)
  expect(mocks.cart.isOpen).toBe(false)
 })
 it('removes only the selected drawer item and refreshes the count and subtotal', async () => {
  const other = { ...initialCart.lineItems[0], id: 'l2', productId: 'p2', variantId: 'v2', title: 'Gold pendant' }
  mocks.cart.cart = { ...structuredClone(initialCart), qty: 2, subtotal: 250, total: 250, lineItems: [...initialCart.lineItems, other] }
  mocks.cart.update.mockImplementation(async () => {
   mocks.cart.cart = { ...mocks.cart.cart, qty: 1, subtotal: 125, total: 125, lineItems: [other] }
  })
  render(Drawer)
  await fireEvent.click(screen.getByRole('button', { name: 'Remove Oval halo ring' }))
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Remove Oval halo ring' })).not.toBeInTheDocument())
  expect(mocks.cart.update).toHaveBeenCalledWith({ lineId: 'l1', productId: 'p1', variantId: 'v1', qty: 0 })
  expect(mocks.cart.remove).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Remove Gold pendant' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: /Your bag.*1/ })).toBeInTheDocument()
  expect(screen.queryByText('$250.00')).not.toBeInTheDocument()
 })
 it('shows the empty cart after removing the last drawer item', async () => {
  mocks.cart.update.mockImplementation(async () => {
   mocks.cart.cart = { ...mocks.cart.cart, lineItems: [], qty: 0, subtotal: 0, total: 0 }
  })
  render(Drawer)
  await fireEvent.click(screen.getByRole('button', { name: 'Remove Oval halo ring' }))
  expect(await screen.findByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Checkout', exact: true })).not.toBeInTheDocument()
 })
 it('keeps the item and offers a retry when a cart update silently fails', async () => {
  mocks.cart.update.mockResolvedValue(undefined)
  render(Drawer)
  await fireEvent.click(screen.getByRole('button', { name: 'Remove Oval halo ring' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update your cart. Please try again.')
  expect(screen.getByRole('button', { name: 'Remove Oval halo ring' })).toBeEnabled()
  mocks.cart.update.mockImplementation(async () => {
   mocks.cart.cart = { ...mocks.cart.cart, lineItems: [], qty: 0, subtotal: 0, total: 0 }
  })
  await fireEvent.click(screen.getByRole('button', { name: 'Remove Oval halo ring' }))
  expect(await screen.findByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
 })
 it('reuses an account address and its phone on a later checkout, keeping the saved id', async () => {
  const saved = { id: 'saved-address', firstName: 'Saved', lastName: 'Customer', phone: '+12025550123', address_1: '123 Saved Street', address_2: 'Suite 2', city: 'Salisbury', state: 'MD', zip: '21801', countryCode: 'US' }
  const cart: any = { ...mocks.cart, cart: { ...mocks.cart.cart }, updateEmail: vi.fn(), updateShippingAddress: vi.fn() }
  cart.updateEmail.mockImplementation(async (contact: any) => Object.assign(cart.cart, contact))
  cart.updateShippingAddress.mockImplementation(async (value: any) => Object.assign(cart.cart, value, { shippingAddressId: value.shippingAddress.id }))
  render(Address, { cartState: cart, addressModule: { userState: { user: { id: 'customer-1', email: 'customer@example.com', isEmailVerified: true }, hasLoaded: Promise.resolve() }, addresses: [saved] } })
  await fireEvent.change(await screen.findByLabelText('Use a saved address'), { target: { value: saved.id } })
  expect(screen.getByLabelText('Street address')).toHaveValue(saved.address_1)
  expect(screen.getByLabelText('State / province')).toHaveValue('MD')
  expect(screen.getByLabelText('Phone number (optional)')).toHaveValue(saved.phone)
  await fireEvent.submit(screen.getByRole('button', { name: 'Continue to payment' }).closest('form')!)
  await waitFor(() => expect(mocks.goto).toHaveBeenCalledWith('/checkout/payment'))
  expect(cart.updateShippingAddress).toHaveBeenCalledWith(expect.objectContaining({ shippingAddress: expect.objectContaining(saved) }))
 })
 it('offers worldwide countries for both addresses and saves the selected country', async () => {
  const cart: any = { ...mocks.cart, cart: { ...mocks.cart.cart }, updateEmail: vi.fn(), updateShippingAddress: vi.fn() }
  cart.updateEmail.mockImplementation(async (contact: any) => Object.assign(cart.cart, contact))
  cart.updateShippingAddress.mockImplementation(async (value: any) => Object.assign(cart.cart, value, { shippingAddressId: 'address1' }))
  render(Address, { cartState: cart, addressModule: { userState: { user: null, hasLoaded: Promise.resolve() }, addresses: [] } })
  const country = await screen.findByLabelText('Country')
  await fireEvent.keyDown(country, {key:'ArrowDown'})
  expect(await screen.findByRole('listbox')).toHaveAttribute('data-side', 'bottom')
  expect(screen.getByRole('option', {name:'India'})).toBeInTheDocument()
  expect(screen.getByRole('option', {name:'United Arab Emirates'})).toBeInTheDocument()
  await fireEvent.pointerUp(screen.getByRole('option', {name:'India'}), {pointerType:'touch'})
  await waitFor(() => expect(country).toHaveTextContent('India'))
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  for (const [label, value] of [['Email address','guest@example.com'],['First name','Test'],['Last name','Customer'],['Street address','123 Test Street'],['City','Surat'],['State / province','Gujarat'],['ZIP / postal code','395010']]) await fireEvent.input(screen.getByLabelText(new RegExp('^' + label)), { target: { value } })
  await fireEvent.submit(screen.getByRole('button', { name: 'Continue to payment' }).closest('form')!)
  await waitFor(() => expect(mocks.goto).toHaveBeenCalledWith('/checkout/payment'))
  expect(cart.updateShippingAddress).toHaveBeenCalledWith(expect.objectContaining({shippingAddress:expect.objectContaining({countryCode:'IN',id:'new'})}))
 })
 it('saves guest delivery details before moving to payment', async () => {
  const cart: any = { ...mocks.cart, cart: { ...mocks.cart.cart }, updateEmail: vi.fn(), updateShippingAddress: vi.fn() }
  cart.updateEmail.mockImplementation(async (contact: any) => Object.assign(cart.cart, contact))
  cart.updateShippingAddress.mockImplementation(async (value: any) => Object.assign(cart.cart, value, { shippingAddressId: 'address1' }))
  render(Address, { cartState: cart, addressModule: { userState: { user: null, hasLoaded: Promise.resolve() }, addresses: [] } })
  await screen.findByLabelText(/Email address/)
  for (const [label, value] of [['Email address','guest@example.com'],['First name','Test'],['Last name','Customer'],['Street address','123 Test Street'],['City','Salisbury'],['State / province','MD'],['ZIP / postal code','21801']]) await fireEvent.input(screen.getByLabelText(new RegExp('^' + label)), { target: { value } })
  expect(screen.queryByText(/verification code/i)).not.toBeInTheDocument()
  await fireEvent.submit(screen.getByRole('button', { name: 'Continue to payment' }).closest('form')!)
  await waitFor(() => expect(mocks.goto).toHaveBeenCalledWith('/checkout/payment'))
  expect(cart.updateShippingAddress).toHaveBeenCalledWith(expect.objectContaining({ shippingAddress: expect.objectContaining({ address_1:'123 Test Street', countryCode:'US' }), isBillingAddressSameAsShipping:true }))
 })
})

describe.each([['drawer', Drawer], ['cart page', Cart]] as const)('Metal selection in the %s', (_name, Component) => {
 it('replaces the cart variant and shows the selected metal', async () => {
  mocks.cart.addOrUpdate.mockImplementation(async (selection: any) => {
   mocks.cart.cart = { ...mocks.cart.cart, lineItems: [...mocks.cart.cart.lineItems, { ...initialCart.lineItems[0], ...selection, id: 'rose-line', slug: 'rose-ring', title: 'Rose gold ring' }], qty: 2, subtotal: 250 }
  })
  mocks.cart.update.mockImplementation(async ({ lineId }: any) => {
   mocks.cart.cart = { ...mocks.cart.cart, lineItems: mocks.cart.cart.lineItems.filter((line: any) => line.id !== lineId), qty: 1, subtotal: 125 }
  })
  render(Component, { cartState: mocks.cart, cartModule: {} })
  const white = await screen.findByRole('button', { name: 'Select White Gold for Oval halo ring' })
  expect(white).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('14K · Size 6').closest('.metal-label')).toHaveTextContent('Metal White Gold 14K · Size 6')
  await fireEvent.click(screen.getByRole('button', { name: 'Select Rose Gold for Oval halo ring' }))
  await waitFor(() => expect(mocks.cart.cart.lineItems[0]?.variantId).toBe('v2'))
  expect(mocks.cart.cart.lineItems).toHaveLength(1)
  expect(mocks.cart.cart.lineItems[0]).toMatchObject({ productId: 'p2', variantId: 'v2', qty: 1 })
  expect(await screen.findByRole('button', { name: 'Select Rose Gold for Rose gold ring' })).toHaveAttribute('aria-pressed', 'true')
 })
})
