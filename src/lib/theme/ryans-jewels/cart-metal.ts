import { groupedProductForAttribute, metalColorTone, productAttributeValue, variantForSelections } from './product-details.logic.js'
import { checkoutBusy } from './cart-flow.js'

export function cartMetalChoices(product: any, item: any) {
	const pattern = /metal[\s_]*(colou?r|type)/i
	const options = product.options || []
	const option = options.find((option: any) => /metal[\s_]*colou?r/i.test(option.title || option.type || '')) || options.find((option: any) => pattern.test(option.title || option.type || ''))
	const keys = Object.keys(product.ag || {})
	const key = keys.find((key) => /metal[\s_]*colou?r/i.test(key)) || keys.find((key) => pattern.test(key))
	const currentGroup = (product.pg || []).find((group: any) => group.id === item.productId)
	const currentVariant = (product.variants || []).find((variant: any) => variant.id === item.variantId)
	const current = currentGroup?.[key || ''] || currentVariant?.options?.find((value: any) => value.optionId === option?.id)?.value || productAttributeValue(product.attributes, pattern)
	const values: string[] = [...new Set<string>(key ? product.ag[key] : (option?.values || []).map((value: any) => value.value))]
	if (!values.length && current) values.push(current)
	return values.map((value) => {
		const group = key ? groupedProductForAttribute(product.pg, currentGroup, key, value) : null
		const variant = option && currentVariant ? variantForSelections(product.variants, currentVariant, { [option.id]: value }) : null
		return { value, tone: metalColorTone(value), selected: value === current, productId: group?.id || (variant ? product.id : value === current ? item.productId : ''), variantId: group?.variantId || variant?.id || (value === current ? item.variantId : ''), slug: group?.slug || product.slug }
	})
}

// Litekart's line update changes the title but retains the old variant IDs.
// Confirm the replacement before removing the original, and undo it on failure.
export async function changeCartMetal(state: any, item: any, target: { productId: string; variantId: string }, stock?: number) {
	if (checkoutBusy(state)) throw new Error('Please wait for your cart to finish updating.')
	if (!target.productId || !target.variantId) throw new Error('This metal is unavailable in your selected size and karat.')
	if (item.productId === target.productId && item.variantId === target.variantId) return
	const lines = () => state.cart?.lineItems || []
	const targetLine = () => lines().find((line: any) => line.productId === target.productId && line.variantId === target.variantId)
	const before = Number(targetLine()?.qty || 0)
	const qty = Number(item.qty)
	if (!Number.isInteger(qty) || qty < 1) throw new Error('Please refresh your cart and try again.')
	if (stock != null && stock < before + qty) throw new Error('This metal is not available in the quantity selected.')
	const lock = `metal:${item.id}`
	state.updatingItem[lock] = true
	try {
		await state.addOrUpdate({ ...target, qty })
		if (Number(targetLine()?.qty || 0) !== before + qty) throw new Error('Unable to change the metal. Your original piece is still in your bag.')
		await state.update({ lineId: item.id, productId: item.productId, variantId: item.variantId, qty: 0 })
		if (lines().some((line: any) => line.id === item.id)) throw new Error('Unable to change the metal. Your original piece is still in your bag.')
	} catch (cause) {
		const replacement = targetLine()
		if (lines().some((line: any) => line.id === item.id) && replacement && Number(replacement.qty) !== before) {
			try { await state.update({ lineId: replacement.id, ...target, qty: before }) } catch { /* Confirm rollback below even if the service throws. */ }
			if (Number(targetLine()?.qty || 0) !== before) throw new Error('Both metals are in your bag. Please review and remove the unwanted piece before checkout.')
		}
		throw cause
	} finally { state.updatingItem[lock] = false }
}
