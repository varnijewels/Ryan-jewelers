import emblaCarouselSvelte from 'embla-carousel-svelte'

type Config = NonNullable<Parameters<typeof emblaCarouselSvelte>[1]>

export function visibleCarousel(node: HTMLElement, config: Config): ReturnType<typeof emblaCarouselSvelte> {
	let carousel: ReturnType<typeof emblaCarouselSvelte> | undefined
	let observer: IntersectionObserver | undefined
	let destroyed = false

	function start() {
		if (carousel || destroyed) return
		observer?.disconnect()
		node.removeEventListener('focusin', start)
		node.removeEventListener('pointerdown', start)
		carousel = emblaCarouselSvelte(node, config)
	}

	node.addEventListener('focusin', start)
	node.addEventListener('pointerdown', start)
	if (typeof IntersectionObserver === 'undefined') start()
	else {
		observer = new IntersectionObserver(entries => {
			if (entries.some(entry => entry.isIntersecting)) start()
		}, { rootMargin: '200px' })
		observer.observe(node)
	}

	return {
		update(next: Config) {
			config = next
			carousel?.update?.(next)
		},
		destroy() {
			destroyed = true
			observer?.disconnect()
			node.removeEventListener('focusin', start)
			node.removeEventListener('pointerdown', start)
			carousel?.destroy?.()
		}
	}
}
