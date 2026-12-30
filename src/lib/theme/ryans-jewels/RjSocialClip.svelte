<script lang="ts">
 import { onMount } from 'svelte'
 import { Play, Pause } from '@lucide/svelte'
 let { src, poster, label, badge = 'REEL' }: { src: string; poster: string; label: string; badge?: string } = $props()
 let video: HTMLVideoElement
 let playing = $state(false)
 let ready = $state(false)
 let visible = false
 let userPaused = false
 let reduced = false
 let manuallyStarted = false
 async function play() {
  if (!video.src) { video.src = src; video.load() }
  try { await video.play() } catch { playing = false }
 }
 function toggle() { if (playing) { userPaused = true; video.pause() } else { userPaused = false; manuallyStarted = true; void play() } }
 onMount(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  reduced = motion.matches
  const update = () => { if (visible && !document.hidden && !userPaused && (!reduced || manuallyStarted)) void play(); else video.pause() }
  const onMotion = () => { reduced = motion.matches; manuallyStarted = false; update() }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() }, { threshold: .2 })
  observer.observe(video)
  motion.addEventListener('change', onMotion)
  document.addEventListener('visibilitychange', update)
  return () => { observer.disconnect(); video.pause(); motion.removeEventListener('change', onMotion); document.removeEventListener('visibilitychange', update) }
 })
</script>
<div class="clip"><img class="clip-poster" src={poster} alt="" aria-hidden="true" loading="lazy" decoding="async" /><video bind:this={video} class:ready onloadeddata={() => ready = true} muted loop playsinline preload="none" aria-label={label} onplay={() => playing = true} onpause={() => playing = false}></video><button type="button" onclick={toggle} aria-label="{playing ? 'Pause' : 'Play'} {label}">{#if playing}<Pause size={15} fill="currentColor" />{:else}<Play size={15} fill="currentColor" />{/if}</button>{#if badge}<span class="reel-label">{badge}</span>{/if}</div>
<style>
 .clip { position: absolute; inset: 0; overflow: hidden; background: #111; }
 video, .clip-poster { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
 video { opacity: 0; }
 video.ready { opacity: 1; }
 button { position: absolute; z-index: 2; right: 12px; bottom: 12px; width: 44px; height: 44px; display: grid; place-items: center; border: 1px solid #ffffff55; border-radius: 50%; color: #fff; background: #2228; cursor: pointer; }
 button:focus-visible { outline: 2px solid white; outline-offset: 3px; }
 .reel-label { position: absolute; top: 14px; left: 14px; font-size: 9px; letter-spacing: 1.8px; color: #fff; background: #2228; padding: 6px 8px; }
</style>
