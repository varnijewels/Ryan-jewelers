import { UserService } from '@misiki/litekart-connector'

export class StorefrontUserService extends UserService {
	async signup(input: Parameters<UserService['signup']>[0]): Promise<any> {
		await super.signup(input)
		// The SDK assigns this result to the active user; a pending signup is not signed in.
		return null
	}

	async getMe() {
		const user = await super.getMe()
		if (user?.isEmailVerified === false) throw new Error('Verify your email address before signing in')
		return user
	}
}
