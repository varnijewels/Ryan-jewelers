<script lang="ts">
	import { snowfallEnabled } from './snowfall.js'
</script>

<button
	class="rj-snow-toggle"
	type="button"
	aria-label="Snowfall on the banner"
	aria-pressed={$snowfallEnabled}
	aria-controls="ryans-home-hero"
	title={$snowfallEnabled ? 'Stop snowfall' : 'Let it snow'}
	onclick={() => snowfallEnabled.update(enabled => !enabled)}
>
	<span class="globe" aria-hidden="true">
		<span class="globe-monogram"><img src="/ryans-jewels/logo.webp" width="500" height="500" alt="" /></span>
		<span class="globe-snow"></span>
	</span>
</button>

<style>
	.rj-snow-toggle { display: grid; flex: 0 0 44px; place-items: center; width: 44px; height: 50px; padding: 0 0 7px; border: 0; border-radius: 8px; background: transparent; cursor: pointer; }
	.globe { position: relative; display: block; width: 34px; height: 34px; border: 1px solid #c5b27e; border-radius: 50%; background: radial-gradient(circle at 32% 22%, #fff 3%, #f9f5eacc 40%, #e3e8ddcc 85%); box-shadow: inset 0 -3px 5px #b9c5b63d, 0 1px 2px #2546381a; transition: box-shadow 180ms, transform 180ms; }
	.globe::before { content: ''; position: absolute; z-index: 2; top: 3px; left: 5px; width: 11px; height: 7px; border-top: 2px solid #fff; border-radius: 50%; transform: rotate(-35deg); }
	.globe::after { content: ''; position: absolute; bottom: -7px; left: 3px; width: 26px; height: 8px; border: 1px solid #a98a4d; border-radius: 3px 3px 5px 5px; background: linear-gradient(90deg, #a68547, #ddc38b 42%, #b08f50); box-shadow: inset 0 2px 0 #f6e3b5; }
	.globe-monogram { position: absolute; top: 4px; left: 4px; width: 25px; height: 25px; overflow: hidden; }
	.globe-monogram img { position: absolute; top: -10px; left: -17px; width: 55px; height: 55px; max-width: none; }
	.globe-snow { position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(circle at 20% 58%, #fff 1px, transparent 1.5px), radial-gradient(circle at 74% 28%, #fff 1px, transparent 1.5px), radial-gradient(circle at 69% 76%, #fff 1.5px, transparent 2px), radial-gradient(circle at 32% 84%, #fff 1px, transparent 1.5px); }
	.rj-snow-toggle:hover .globe { transform: rotate(-8deg); box-shadow: inset 0 -3px 5px #b9c5b63d, 0 0 0 4px #b6924c16; }
	.rj-snow-toggle[aria-pressed='true'] .globe { border-color: var(--rj-season-pine, #254638); box-shadow: inset 0 -3px 5px #b9c5b63d, 0 0 0 4px #b6924c26; }
	.rj-snow-toggle:focus-visible { outline: 2px solid var(--rj-season-pine, #254638); outline-offset: 2px; }
	@media (max-width: 767px) { .rj-snow-toggle { height: 44px; } }
	@media (prefers-reduced-motion: reduce) { .globe { transition: none; } .rj-snow-toggle:hover .globe { transform: none; } }
</style>
