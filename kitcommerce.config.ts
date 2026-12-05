import * as litekart from '@misiki/litekart-connector'
import { StorefrontCartService } from './src/lib/core/services/cart-service.js'

export const services = { ...litekart, cartService: new StorefrontCartService() }
export default {}
