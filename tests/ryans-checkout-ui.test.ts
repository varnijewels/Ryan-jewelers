import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte'
import { fromStore, writable } from 'svelte/store'
const mocks = vi.hoisted(() => ({ goto: vi.fn().mockResolvedValue(undefined), auth: vi.fn(), cart: { cart: { id: 'c1', qty: 1, subtotal: 125, total: 125, lineItems: [{ id: 'l1', productId: 'p1', variantId: 'v1', slug: 'ring', title: 'Oval halo ring', thumbnail: '/ring.webp', qty: 1, price: 125 }] }, hasLoaded: Promise.resolve(), isUpdatingCart: false, updatingItem: {}, isOpen: true, update: vi.fn(), remove: vi.fn() } }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' }, plugins: { isGuestCheckout: { active: true } }, country: { code: 'US' } } }, url: new URL('http://localhost:3000/checkout/cart') } }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto }))
vi.mock('$lib/core/stores/index.js', () => ({ getCartState: () => mocks.cart, getUserState: () => ({ user: null, hasLoaded: Promise.resolve() }) }))
vi.mock('$lib/core/utils/index.js', () => ({ formatPrice: (v: number) => '$' + v.toFixed(2), fireGTagEvent: vi.fn() }))
vi.mock('$lib/core/components/index.js', () => ({ showAuthModal: mocks.auth }))
import Cart from '../src/lib/theme/ryans-jewels/RyansJewelsCartPage.svelte'
import Drawer from '../src/lib/theme/ryans-jewels/RjCartDrawer.svelte'
import Address from '../src/lib/theme/ryans-jewels/RjCheckoutAddress.svelte'
const initialCart = structuredClone(mocks.cart.cart)
const cartStore = writable(mocks.cart.cart)
const reactiveCart = fromStore(cartStore)
Object.defineProperty(mocks.cart, 'cart', { get: () => reactiveCart.current, set: (cart) => cartStore.set(cart) })
beforeEach(() => {
 vi.clearAllMocks()
 mocks.cart.cart = structuredClone(initialCart)
 mocks.cart.update.mockReset()
 mocks.cart.isUpdatingCart = false
 mocks.cart.updatingItem = {}
 HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open','') }
})
describe('Checkout customer interactions', () => {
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
  expect(screen.getByRole('heading', { name: /My Shopping Cart.*1/ })).toBeInTheDocument()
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
