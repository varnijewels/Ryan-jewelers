import * as litekart from '@misiki/litekart-connector'
import { StorefrontUserService } from './src/lib/core/services/user-service.js'
import { StorefrontCartService } from './src/lib/core/services/cart-service.js'

export const services = { ...litekart, UserService: StorefrontUserService, userService: new StorefrontUserService(), cartService: new StorefrontCartService() }
export default {}
