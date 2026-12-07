import * as litekart from '@misiki/litekart-connector'
import { StorefrontUserService } from './src/lib/core/services/user-service.js'
import { StorefrontOrderService } from './src/lib/core/services/order-service.js'
import { StorefrontCartService } from './src/lib/core/services/cart-service.js'

export const services = { ...litekart, OrderService: StorefrontOrderService, orderService: new StorefrontOrderService(), UserService: StorefrontUserService, userService: new StorefrontUserService(), cartService: new StorefrontCartService() }
export default {}
