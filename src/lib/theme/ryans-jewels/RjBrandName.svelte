<script lang="ts">
	import { ryansJewelsNavContent as nav } from './nav-content.js'
</script>

<span class="rj-brand-name"><span class="rj-brand-initial">{nav.brandName.slice(0, 1)}<img class="rj-santa-cap" src="/ryans-jewels/header/santa-hat-realistic-v1.webp" width="192" height="144" alt="" aria-hidden="true" /></span>{nav.brandName.slice(1)}</span>

<style>
	.rj-brand-initial { position: relative; display: inline-block; font-family: inherit !important; }
	.rj-santa-cap {
		position: absolute;
		z-index: 1;
		bottom: 0.9em;
		left: -0.11em;
		width: calc(100% + 0.4em);
		max-width: none;
		height: auto;
		object-fit: contain;
		transform: rotate(-8deg);
		transform-origin: 45% 92%;
		filter: drop-shadow(0 0.4px 0.25px #35241732);
		pointer-events: none;
	}
	.rj-brand-name {
		color: #ac8735;
		font: 500 var(--rj-brand-size, 20px)/1.2 'Inria Serif', Georgia, serif;
		/* Inria Serif has no native 500 face; add medium weight without changing its spacing. */
		-webkit-text-stroke: 0.006em currentColor;
		letter-spacing: var(--rj-brand-letter-spacing, 0.04em);
		text-transform: uppercase;
		white-space: nowrap;
	}
	@media (max-width: 767px) { .rj-santa-cap { bottom: 0.82em; } .rj-brand-name { font-size: var(--rj-brand-size, 18px); } }
	@media (max-width: 389px) { .rj-brand-name { font-size: var(--rj-brand-size, 16px); } }
</style>
