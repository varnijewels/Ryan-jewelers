import { OrderService } from '@misiki/litekart-connector'

export class StorefrontOrderService extends OrderService {
	async getOrderByEmailAndOTP({ email, otp }: { email: string; otp: string }) {
		const query = new URLSearchParams({ email: email.replace(/ /g, '+'), otp, sort: '-createdAt' })
		return this.get(`/api/orders-public/list?${query}`)
	}
}
