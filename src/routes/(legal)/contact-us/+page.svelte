<script lang="ts">
	import { Button } from '$lib/components/ui/button'
	import { Input } from '$lib/components/ui/input'
	import { Label } from '$lib/components/ui/label'
	import { Textarea } from '$lib/components/ui/textarea'
	import { Check, AlertCircle, Mail, MessageSquare, Phone, MapPin, Send, Clock, ArrowRight, ArrowUpRight, ChevronRight, LoaderCircle } from '@lucide/svelte'
	import { page } from '$app/state'
	import { ContactUsRenderer } from '$lib/core/composables/index.js'
	import { fade, fly } from 'svelte/transition'
	import { SeoHeader } from '$lib/core/components/index.js'
	import { ryanContact, ryanContactPage } from '$lib/theme/ryans-jewels/contact-content.js'

	const isRyans = $derived(page.data?.theme?.name === 'ryans-jewels')

	let info = $state({
		name: '',
		email: '',
		message: ''
	})

	const contactMethods = [
		{
			icon: Phone,
			title: 'Call our store',
			value: ryanContact.phone,
			href: ryanContact.phoneHref,
			description: 'Jewelry, repairs, custom designs, and help with your order.'
		},
		{
			icon: MapPin,
			title: ryanContact.location,
			value: ryanContact.address,
			href: ryanContact.directionsHref,
			description: ryanContact.city
		}
	]
</script>

<SeoHeader
	metaTitle="Contact Ryan Jewelers"
	metaDescription="Contact Ryan Jewelers for help with products, orders, shipping, returns and custom jewelry questions."
/>

{#if isRyans}
	<article class="rj-contact">
		<nav class="contact-breadcrumb contact-width" aria-label="Breadcrumb">
			<a href="/">Home</a><ChevronRight size={12} strokeWidth={1.4} aria-hidden="true" /><span aria-current="page">Contact Us</span>
		</nav>

		<header class="contact-masthead contact-width">
			<div>
				<p class="contact-eyebrow">{ryanContactPage.eyebrow}</p>
				<h1>{ryanContactPage.title}<br /><em>{ryanContactPage.titleAccent}</em></h1>
			</div>
			<div class="contact-intro">
				<p>{ryanContactPage.intro}</p>
				<a class="contact-link" href={ryanContact.phoneHref}>Prefer a conversation? Call us <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
			</div>
		</header>

		<div class="contact-grid contact-width">
			<section class="contact-note" aria-labelledby="contact-form-heading">
				<p class="contact-section-label"><span aria-hidden="true">01</span> Leave us a note</p>
				<ContactUsRenderer bind:info>
					{#snippet content({ error, success, nameError, messageError, emailError, loading, handleSubmit })}
						{#if success}
							<div class="contact-success" role="status" aria-live="polite">
								<span class="contact-success-icon"><Check size={28} strokeWidth={1.3} aria-hidden="true" /></span>
								<p class="contact-eyebrow">Thank you for reaching out</p>
								<h2 id="contact-form-heading">Your message<br />is with us.</h2>
								<p>Our team will reply to the email address you shared. If you’d like to speak with us, you can also call the store.</p>
								<a class="contact-link" href={ryanContact.phoneHref}>Call {ryanContact.phone}<ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
								<a class="contact-success-browse" href="/products">Find your next favorite <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
							</div>
						{:else}
							<h2 id="contact-form-heading">What’s on your mind?</h2>
							<p class="contact-form-intro">A few details will help us point you in the right direction.</p>
							<form class="contact-form" aria-labelledby="contact-form-heading" onsubmit={handleSubmit}>
								{#if error}
									<div class="contact-error-summary" role="alert"><AlertCircle size={20} aria-hidden="true" /><p>{error}</p></div>
								{/if}
								<fieldset disabled={loading}>
									<legend class="sr-only">Your contact details and message</legend>
									<p class="contact-required">All fields are required.</p>
									<div class="contact-fields">
										<div class="contact-field">
											<Label for="name" class="contact-label">Full name</Label>
											<Input id="name" name="name" autocomplete="name" placeholder="Your full name" bind:value={info.name} class="contact-input" aria-invalid={!!nameError} aria-describedby={nameError ? 'contact-name-error' : undefined} required />
											{#if nameError}<p class="contact-field-error" id="contact-name-error">{nameError}</p>{/if}
										</div>
										<div class="contact-field">
											<Label for="email" class="contact-label">Email address</Label>
											<Input id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com" bind:value={info.email} class="contact-input" aria-invalid={!!emailError} aria-describedby={emailError ? 'contact-email-error' : undefined} required />
											{#if emailError}<p class="contact-field-error" id="contact-email-error">{emailError}</p>{/if}
										</div>
									</div>
									<div class="contact-field">
										<Label for="message" class="contact-label">Your message</Label>
										<Textarea id="message" name="message" placeholder="Tell us about the piece, the occasion, or how we can help…" rows={5} bind:value={info.message} class="contact-input contact-message" aria-invalid={!!messageError} aria-describedby={messageError ? 'contact-message-hint contact-message-error' : 'contact-message-hint'} required />
										{#if messageError}<p class="contact-field-error" id="contact-message-error">{messageError}</p>{/if}
										<p class="contact-hint" id="contact-message-hint">Asking about an order? Include your order number. Please leave out payment details.</p>
									</div>
									<div class="contact-form-bottom">
										<p>By sending a message, you agree to our <a href="/terms-and-conditions">Terms</a> and <a href="/privacy-policy">Privacy Policy</a>.</p>
										<Button type="submit" variant="plain" class="contact-submit" disabled={loading} aria-busy={loading}>
											{#if loading}<LoaderCircle class="contact-spinner" aria-hidden="true" />Sending your message…
											{:else}Send message <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" />{/if}
										</Button>
									</div>
								</fieldset>
							</form>
						{/if}
					{/snippet}
				</ContactUsRenderer>
			</section>

			<aside class="contact-showroom" aria-labelledby="contact-store-heading">
				<figure class="contact-photo">
					<img src={ryanContactPage.image.src} alt={ryanContactPage.image.alt} width={ryanContactPage.image.width} height={ryanContactPage.image.height} fetchpriority="high" decoding="async" />
					<figcaption><MapPin size={14} strokeWidth={1.4} aria-hidden="true" /> Your jeweler, here in Salisbury.</figcaption>
				</figure>
				<div class="contact-store">
					<p class="contact-section-label"><span aria-hidden="true">02</span> Come say hello</p>
					<h2 id="contact-store-heading">Good things happen<br />across the counter.</h2>
					<address><strong>{ryanContact.location}</strong><span>{ryanContact.address}</span><span>{ryanContact.city}</span></address>
					<div class="contact-store-actions">
						<a class="contact-phone" href={ryanContact.phoneHref}><Phone size={16} strokeWidth={1.4} aria-hidden="true" />{ryanContact.phone}</a>
						<a class="contact-link" href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /><span class="sr-only"> (opens in a new tab)</span></a>
					</div>
				</div>
			</aside>
		</div>

		<section class="contact-hours contact-width" aria-labelledby="contact-hours-heading">
			<div class="contact-hours-intro"><p class="contact-eyebrow">Make a little time</p><h2 id="contact-hours-heading">We’d love to see you.</h2><p>{ryanContact.hoursNote}</p></div>
			<dl>{#each ryanContact.hours as hours}<div><dt>{hours.days}</dt><dd>{hours.time}</dd></div>{/each}</dl>
		</section>

		<nav class="contact-help contact-width" aria-label="More ways we can help">
			{#each ryanContactPage.help as item}<a href={item.href}><span><small>{item.title}</small><span>{item.label}</span></span><ArrowUpRight size={20} strokeWidth={1.2} aria-hidden="true" /></a>{/each}
		</nav>
		{#if page?.data?.page?.content}<div class="contact-cms contact-width">{@html page?.data?.page?.content}</div>{/if}
	</article>
{:else}

<div class="min-h-screen bg-[#fafafa] py-12 md:py-24">
	<div class="container mx-auto max-w-6xl px-4">
		<ContactUsRenderer bind:info>
			{#snippet content({ error, success, nameError, messageError, emailError, loading, handleSubmit })}
				<div class="grid gap-12 lg:grid-cols-12 lg:items-start">
					<!-- Left Column: Content & Info -->
					<div class="lg:col-span-5" in:fly={{ x: -20, duration: 600 }}>
						<div class="mb-10">
							<h1 class="text-4xl font-black tracking-tight text-gray-900 md:text-5xl lg:text-6xl">
								Let's Start a <span class="text-primary">Conversation</span>
							</h1>
							<p class="mt-6 text-lg leading-relaxed text-gray-500">
								Have a question about an order or just want to say hi? We're here to help you create the perfect shopping experience.
							</p>
						</div>

						<!-- Contact Methods Grid -->
						<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
							{#each contactMethods as method}
								<div class="group flex items-start gap-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md">
									<div
										class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary transition-colors group-hover:bg-primary group-hover:text-white"
									>
										<method.icon class="h-6 w-6" />
									</div>
									<div>
										<h3 class="font-bold text-gray-900">{method.title}</h3>
										<a class="mt-1 block font-medium text-primary hover:underline" href={method.href}>{method.value}</a>
										<p class="mt-1 text-sm text-gray-400">{method.description}</p>
									</div>
								</div>
							{/each}
						</div>

						<section class="mt-8 rounded-2xl border border-gray-100 bg-white p-6" aria-labelledby="store-hours-heading">
							<h2 id="store-hours-heading" class="mb-4 text-2xl">Store Hours</h2>
							<dl class="space-y-3 text-sm">{#each ryanContact.hours as hours}<div class="flex flex-wrap justify-between gap-2"><dt>{hours.days}</dt><dd>{hours.time}</dd></div>{/each}</dl>
							<p class="mt-4 text-xs text-gray-500">{ryanContact.hoursNote}</p>
							<a class="mt-4 inline-block text-sm text-primary hover:underline" href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer">Get directions →</a>
						</section>

						<!-- Socials or Additional Info -->
						<div class="mt-10 border-t border-gray-100 pt-10">
							<div class="prose-lg text-sm leading-relaxed text-gray-400 prose-p:my-0 prose-li:my-0">
								{@html page?.data?.page?.content}
							</div>
						</div>
					</div>

					<!-- Right Column: Form -->
					<div class="lg:col-span-7" in:fly={{ x: 20, duration: 600, delay: 200 }}>
						{#if success}
							<div
								in:fade
								class="flex min-h-[500px] flex-col items-center justify-center rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl md:p-12"
							>
								<div class="relative mb-8">
									<div class="absolute inset-0 scale-150 animate-ping rounded-full bg-green-100 opacity-20"></div>
									<div class="relative flex h-20 w-24 items-center justify-center rounded-full bg-green-50">
										<Check class="h-10 w-10 text-green-600" />
									</div>
								</div>
								<h2 class="text-3xl font-bold text-gray-900">Message Sent!</h2>
								<p class="mt-4 max-w-sm text-lg text-gray-500">Thank you for reaching out. A member of our team will get back to you shortly.</p>
								<!-- <Button 
									variant="outline" 
									class="mt-10 h-12 px-8 font-bold uppercase tracking-widest transition-all hover:bg-gray-50"
									onclick={() => { success = false
										 info = { name: '', email: '', message: '' } }}
								>
									Send Another Message
								</Button> -->
							</div>
						{:else}
							<div class="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl">
								<div class="bg-gray-50/50 p-8 md:p-10">
									<h2 class="text-2xl font-bold text-gray-900">Send us a message</h2>
									<p class="mt-2 text-gray-500">Required fields are marked with an asterisk (*)</p>
								</div>

								<form class="space-y-6 p-8 md:p-10" onsubmit={handleSubmit}>
									{#if error}
										<div class="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-600" in:fade>
											<AlertCircle class="h-5 w-5 shrink-0" />
											<p class="text-sm font-medium">{error}</p>
										</div>
									{/if}

									<div class="grid gap-6 sm:grid-cols-2">
										<div class="space-y-2">
											<Label for="name" class="text-xs font-black uppercase tracking-widest text-gray-400">Full Name *</Label>
											<Input
												id="name"
												placeholder="John Doe"
												bind:value={info.name}
												class="h-12 border-gray-100 bg-gray-50/30 transition-all focus:bg-white focus:ring-primary/20 {nameError
													? 'border-red-500 focus:ring-red-500/20'
													: ''}"
												required
											/>
											{#if nameError}
												<p class="text-[10px] font-bold uppercase tracking-tight text-red-500">{nameError}</p>
											{/if}
										</div>

										<div class="space-y-2">
											<Label for="email" class="text-xs font-black uppercase tracking-widest text-gray-400">Email Address *</Label>
											<Input
												id="email"
												type="email"
												placeholder="john@example.com"
												bind:value={info.email}
												class="h-12 border-gray-100 bg-gray-50/30 transition-all focus:bg-white focus:ring-primary/20 {emailError
													? 'border-red-500 focus:ring-red-500/20'
													: ''}"
												required
											/>
											{#if emailError}
												<p class="text-[10px] font-bold uppercase tracking-tight text-red-500">{emailError}</p>
											{/if}
										</div>
									</div>

									<div class="space-y-2">
										<Label for="message" class="text-xs font-black uppercase tracking-widest text-gray-400">Your Message *</Label>
										<Textarea
											id="message"
											placeholder="Tell us how we can help..."
											rows={5}
											class="min-h-[150px] resize-none border-gray-100 bg-gray-50/30 transition-all focus:bg-white focus:ring-primary/20 {messageError
												? 'border-red-500 focus:ring-red-500/20'
												: ''}"
											bind:value={info.message}
											required
										/>
										{#if messageError}
											<p class="text-[10px] font-bold uppercase tracking-tight text-red-500">{messageError}</p>
										{/if}
									</div>

									<Button
										type="submit"
										class="group h-14 w-full text-base font-bold uppercase tracking-[0.2em] shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]"
										disabled={loading}
									>
										{#if loading}
											<div class="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
											Processing...
										{:else}
											<Send class="mr-2 h-4 w-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
											Send Message
										{/if}
									</Button>

									<p class="text-center text-[10px] font-medium text-gray-400">
										By clicking "Send Message", you agree to our
										<a href="/terms-and-conditions" class="text-primary hover:underline">Terms</a> and
										<a href="/privacy-policy" class="text-primary hover:underline">Privacy Policy</a>.
									</p>
								</form>
							</div>
						{/if}
					</div>
				</div>
				<!-- {#if !success}
				<div class="mt-24 grid gap-8 border-t border-gray-100 pt-16 sm:grid-cols-3">
					<div class="flex items-center gap-4">
						<div class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100">
							<Clock class="h-5 w-5 text-gray-400" />
						</div>
						<div>
							<h4 class="text-sm font-bold text-gray-900">Support Hours</h4>
							<p class="text-xs text-gray-500">Mon - Fri: 9am - 6pm EST</p>
						</div>
					</div>
					<div class="flex items-center gap-4">
						<div class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100">
							<MapPin class="h-5 w-5 text-gray-400" />
						</div>
						<div>
							<h4 class="text-sm font-bold text-gray-900">Global Offices</h4>
							<p class="text-xs text-gray-500">NY, London, Tokyo</p>
						</div>
					</div>
					<div class="flex items-center gap-4">
						<div class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100">
							<Check class="h-5 w-5 text-gray-400" />
						</div>
						<div>
							<h4 class="text-sm font-bold text-gray-900">Quick Response</h4>
							<p class="text-xs text-gray-500">Guaranteed 24h turnaround</p>
						</div>
					</div>
				</div>
			{/if} -->
			{/snippet}
		</ContactUsRenderer>
	</div>
</div>
{/if}

<style>
	.rj-contact { --contact-gutter: var(--rj-page-gutter, 80px); --contact-ink: #292f29; --contact-muted: #64675f; --contact-line: #e2ded3; background: #fff; color: var(--contact-ink); font-family: var(--font-body, 'Figtree', sans-serif); padding-bottom: 72px; }
	.rj-contact :is(h1, h2, p, figure) { margin: 0; }
	.rj-contact .contact-width { width: calc(100% - 2 * var(--contact-gutter)); max-width: 1600px; margin-inline: auto; }
	.rj-contact a { color: inherit; text-decoration: none; }
	.rj-contact a:focus-visible, .rj-contact :global(button:focus-visible) { outline: 2px solid #87672c; outline-offset: 5px; }
	.rj-contact .contact-eyebrow { color: #87672c; font-size: 10px; line-height: 1.6; letter-spacing: .15em; text-transform: uppercase; }
	.contact-breadcrumb { display: flex; align-items: center; min-height: 50px; gap: 10px; color: var(--contact-muted); font-size: 11px; }
	.contact-breadcrumb a { display: inline-flex; min-height: 36px; align-items: center; }
	.contact-masthead { display: grid; grid-template-columns: 1.35fr 1fr; gap: 72px; align-items: end; padding-block: 28px 48px; }
	.contact-masthead h1 { margin-top: 16px; font: 400 clamp(46px, 4.3vw, 72px)/1.1 var(--font-heading, 'Castoro', Georgia, serif); letter-spacing: -.035em; }
	.contact-masthead h1 em { color: #87672c; font-weight: 400; }
	.contact-intro { max-width: 380px; padding-bottom: 4px; }
	.contact-intro > p { color: var(--contact-muted); font-size: 15px; line-height: 1.8; }
	.rj-contact .contact-link { display: inline-flex; min-height: 44px; align-items: center; gap: 16px; border-bottom: 1px solid #a79f8d; font-size: 13px; line-height: 1.5; }
	.contact-link :global(svg) { flex-shrink: 0; }
	.rj-contact .contact-link:hover { color: #87672c; border-color: #87672c; }
	.contact-intro .contact-link { margin-top: 12px; }
	.contact-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 56px; align-items: start; }
	.contact-note { border-top: 1px solid var(--contact-line); padding-top: 24px; }
	.contact-section-label { display: flex; gap: 12px; align-items: center; color: #64675f; font-size: 10px; line-height: 1.6; letter-spacing: .12em; text-transform: uppercase; }
	.contact-section-label > span { color: #87672c; letter-spacing: .02em; }
	.rj-contact h2 { font: 400 clamp(28px, 2.3vw, 36px)/1.22 var(--font-heading, 'Castoro', Georgia, serif); letter-spacing: -.025em; }
	.contact-note h2 { margin-top: 20px; }
	.rj-contact .contact-form-intro { margin-top: 10px; color: var(--contact-muted); font-size: 14px; line-height: 1.7; }
	.contact-form { margin-top: 30px; }
	.contact-form fieldset { min-width: 0; padding: 0; margin: 0; border: 0; }
	.rj-contact .contact-required { margin-bottom: 18px; color: var(--contact-muted); font-size: 12px; }
	.contact-fields { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 20px; }
	.contact-field { display: flex; min-width: 0; flex-direction: column; gap: 9px; }
	.contact-fields + .contact-field { margin-top: 24px; }
	.rj-contact :global(.contact-label) { color: var(--contact-ink); font-size: 13px; font-weight: 500; line-height: 1.5; }
	.rj-contact :global(.contact-input) { width: 100%; height: 50px; padding: 13px 14px; border: 1px solid #a79f8d; border-radius: 4px; background: #fff; color: var(--contact-ink); font: 400 16px/1.5 var(--font-body, 'Figtree', sans-serif); box-shadow: none; transition: border-color 160ms; }
	.rj-contact :global(.contact-input::placeholder) { color: #74766f; opacity: 1; }
	.rj-contact :global(.contact-input:focus-visible) { outline: 2px solid #87672c; outline-offset: 2px; border-color: #87672c; box-shadow: none; }
	.rj-contact :global(.contact-input[aria-invalid='true']) { border-color: #a13832; }
	.rj-contact :global(.contact-message) { min-height: 156px; height: auto; resize: vertical; }
	.rj-contact .contact-hint { max-width: 55ch; color: var(--contact-muted); font-size: 12px; line-height: 1.6; }
	.rj-contact .contact-field-error { color: #a13832; font-size: 13px; line-height: 1.5; }
	.contact-error-summary { display: flex; gap: 12px; align-items: start; padding: 16px; margin-bottom: 20px; border: 1px solid #a13832; border-radius: 4px; background: #fff8f6; color: #a13832; font-size: 14px; line-height: 1.6; }
	.contact-error-summary :global(svg) { flex-shrink: 0; margin-top: 2px; }
	.contact-form-bottom { display: flex; align-items: center; justify-content: space-between; gap: 28px; margin-top: 28px; }
	.contact-form-bottom > p { max-width: 27ch; color: var(--contact-muted); font-size: 11px; line-height: 1.7; }
	.contact-form-bottom a { text-decoration: underline; text-underline-offset: 3px; }
	.rj-contact :global(.contact-submit) { flex-shrink: 0; min-height: 50px; height: auto; padding: 14px 24px; gap: 24px; border: 1px solid #28332c; border-radius: 4px; background: #28332c; color: #fff; font-size: 14px; font-weight: 500; line-height: 1.5; box-shadow: none; }
	.rj-contact :global(.contact-submit:hover) { background: #111d16; border-color: #111d16; }
	.rj-contact :global(.contact-submit:disabled) { cursor: wait; opacity: .75; }
	.rj-contact :global(.contact-spinner) { animation: contact-spin 1s linear infinite; }
	.contact-showroom { overflow: hidden; border: 1px solid var(--contact-line); border-radius: 8px; background: #f8f6f0; }
	.contact-photo { position: relative; overflow: hidden; }
	.contact-photo img { display: block; width: 100%; height: clamp(230px, 19.5vw, 340px); object-fit: cover; object-position: 50% 52%; background: #293b2d; }
	.contact-photo::after { position: absolute; inset: 45% 0 0; content: ''; background: linear-gradient(transparent, rgb(15 25 20 / .72)); pointer-events: none; }
	.contact-photo figcaption { position: absolute; z-index: 1; left: 26px; right: 26px; bottom: 20px; display: flex; align-items: center; gap: 8px; color: #fff; font-size: 11px; line-height: 1.5; }
	.contact-store { padding: 26px 28px 24px; }
	.contact-store h2 { margin-top: 16px; font-size: clamp(26px, 2.1vw, 32px); }
	.contact-store address { display: flex; flex-direction: column; gap: 4px; margin-top: 20px; color: var(--contact-muted); font-size: 13px; line-height: 1.65; font-style: normal; }
	.contact-store address strong { margin-bottom: 2px; color: var(--contact-ink); font-weight: 500; }
	.contact-store-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 18px; margin-top: 16px; }
	.contact-phone { display: inline-flex; min-height: 44px; align-items: center; gap: 9px; font-size: 14px; }
	.contact-phone:hover { text-decoration: underline; text-underline-offset: 4px; }
	.contact-hours { display: grid; grid-template-columns: 1fr 1.7fr; align-items: center; gap: 40px; margin-top: 64px; padding-block: 32px; border-top: 1px solid var(--contact-line); border-bottom: 1px solid var(--contact-line); }
	.contact-hours h2 { margin-top: 10px; font-size: clamp(26px, 2.1vw, 32px); }
	.contact-hours-intro > p:last-child { margin-top: 10px; color: var(--contact-muted); font-size: 11px; line-height: 1.6; }
	.contact-hours dl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin: 0; }
	.contact-hours dl > div { padding-left: 24px; border-left: 1px solid var(--contact-line); }
	.contact-hours dt { color: var(--contact-muted); font-size: 12px; line-height: 1.5; }
	.contact-hours dd { margin: 10px 0 0; color: var(--contact-ink); font-size: 14px; line-height: 1.5; }
	.contact-help { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px; padding-top: 32px; }
	.contact-help > a { display: flex; min-height: 64px; align-items: center; justify-content: space-between; gap: 20px; }
	.contact-help > a > span { display: flex; flex-direction: column; gap: 8px; }
	.contact-help small { color: var(--contact-muted); font-size: 12px; }
	.contact-help a span span { font: 400 21px/1.3 var(--font-heading, 'Castoro', Georgia, serif); }
	.contact-help > a:hover { color: #87672c; }
	.contact-help :global(svg) { flex-shrink: 0; }
	.contact-success { display: flex; min-height: 480px; flex-direction: column; align-items: start; justify-content: center; padding-block: 30px; }
	.contact-success-icon { display: grid; width: 56px; height: 56px; place-items: center; margin-bottom: 24px; border: 1px solid #b9c3b7; border-radius: 50%; background: #f4f6f0; color: #293b2d; }
	.contact-success h2 { margin-block: 14px 20px; font-size: clamp(36px, 3vw, 48px); }
	.contact-success > p:not(.contact-eyebrow) { max-width: 44ch; color: var(--contact-muted); font-size: 15px; line-height: 1.8; }
	.contact-success .contact-link { margin-top: 18px; }
	.contact-success-browse { display: inline-flex; min-height: 44px; align-items: center; gap: 18px; margin-top: 12px; font-size: 13px; }
	.contact-success-browse:hover { text-decoration: underline; text-underline-offset: 4px; }
	.contact-cms { padding-top: 32px; color: var(--contact-muted); font-size: 14px; line-height: 1.8; }
	@keyframes contact-spin { to { transform: rotate(360deg); } }
	@media (max-width: 1100px) {
		.rj-contact { --contact-gutter: 32px; }
		.contact-masthead { gap: 40px; }
		.contact-grid { gap: 32px; }
		.contact-form-bottom { align-items: start; flex-direction: column-reverse; gap: 16px; }
		.contact-form-bottom > p { max-width: 42ch; }
		.contact-hours { grid-template-columns: 1fr; gap: 28px; }
		.contact-hours dl > div:first-child { padding-left: 0; border-left: 0; }
	}
	@media (max-width: 900px) {
		.contact-masthead { grid-template-columns: 1fr; gap: 24px; padding-block: 24px 36px; }
		.contact-intro { max-width: 52ch; }
		.contact-grid { grid-template-columns: 1fr; gap: 36px; }
		.contact-form-bottom { flex-direction: row; align-items: center; }
		.contact-form-bottom > p { max-width: 30ch; }
		.contact-showroom { display: grid; grid-template-columns: 1fr 1fr; }
		.contact-photo img { height: 100%; min-height: 340px; }
		.contact-store-actions { align-items: start; flex-direction: column; }
		.contact-hours { margin-top: 40px; }
	}
	@media (max-width: 639px) {
		.rj-contact { --contact-gutter: 24px; padding-bottom: 44px; }
		.contact-masthead h1 { font-size: clamp(36px, 9.6vw, 52px); }
		.contact-masthead .contact-eyebrow { font-size: 9px; letter-spacing: .1em; }
		.contact-intro > p { font-size: 14px; }
		.contact-note { padding-top: 20px; }
		.contact-note h2 { margin-top: 16px; font-size: 28px; }
		.contact-fields { grid-template-columns: 1fr; gap: 22px; }
		.contact-form { margin-top: 24px; }
		.contact-form-bottom { align-items: stretch; flex-direction: column-reverse; gap: 16px; margin-top: 24px; }
		.contact-form-bottom > p { max-width: 42ch; }
		.rj-contact :global(.contact-submit) { justify-content: space-between; width: 100%; }
		.contact-showroom { display: block; }
		.contact-photo img { min-height: 0; height: 240px; }
		.contact-photo figcaption { left: 22px; right: 22px; }
		.contact-store { padding: 24px 22px; }
		.contact-store h2 { font-size: 28px; }
		.contact-store-actions { flex-direction: row; }
		.contact-hours { gap: 24px; padding-block: 28px; }
		.contact-hours dl { grid-template-columns: 1fr; gap: 16px; }
		.contact-hours dl > div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; padding-left: 0; border-left: 0; }
		.contact-hours dd { margin-top: 0; }
		.contact-help { grid-template-columns: 1fr; gap: 0; padding-top: 12px; }
		.contact-help > a { padding-block: 20px; border-bottom: 1px solid var(--contact-line); }
		.contact-help a span span { font-size: 23px; }
		.contact-success { min-height: 420px; }
		.contact-success h2 { font-size: 40px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.rj-contact :global(.contact-spinner) { animation: none; }
		.rj-contact :global(.contact-input) { transition: none; }
	}
</style>
