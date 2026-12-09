<script lang="ts">
	import '../app.css';
	import Backdrop from '#lib/components/Backdrop.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The tab's sun turns Utanabi's amber on its page, as the nav's does.
	const favicon = $derived(
		page.route.id?.startsWith('/utanabi') === true ? asset('favicon-utanabi.svg') : asset('favicon.svg')
	);
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
</svelte:head>

<Backdrop />
<a class="skip" href="#main">Skip to content</a>
<Nav />
<main id="main">
	{@render children()}
</main>
<Footer />

<style>
	.skip {
		position: absolute;
		left: 1rem;
		top: -100px;
		z-index: 100;
		padding: 0.5rem 1rem;
		border-radius: 8px;
		background: var(--text);
		color: var(--bg);
	}
	.skip:focus {
		top: 1rem;
	}
</style>
