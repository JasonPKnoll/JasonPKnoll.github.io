<script lang="ts">
	import '@fontsource/zen-kaku-gothic-new/500.css';
	import '@fontsource/zen-kaku-gothic-new/700.css';
	import { AudioLines, BookOpenText, Download, ListChecks, Pointer, TriangleAlert } from '@lucide/svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Fireworks from '#lib/components/utanabi/Fireworks.svelte';
	import LyricDemo from '#lib/components/utanabi/LyricDemo.svelte';
	import Wordmark from '#lib/components/utanabi/Wordmark.svelte';
	import {
		downloadPage,
		greeting,
		iosBrowser,
		latestFile,
		loadShowPaused,
		platforms,
		releases,
		saveShowPaused,
		webApp,
		type Greeting,
		type IosBrowser
	} from '#lib/components/utanabi/utanabi.ts';
	import { site } from '#lib/site.ts';
	import wordDesktopDark from '#lib/assets/utanabi/word-desktop-dark.png?enhanced';
	import wordDesktopLight from '#lib/assets/utanabi/word-desktop-light.png?enhanced';
	import songPhoneDark from '#lib/assets/utanabi/song-phone-dark.png?enhanced';
	import songPhoneLight from '#lib/assets/utanabi/song-phone-light.png?enhanced';
	import sessionPhoneDark from '#lib/assets/utanabi/session-phone-dark.png?enhanced';
	import sessionPhoneLight from '#lib/assets/utanabi/session-phone-light.png?enhanced';

	const features = [
		{ icon: AudioLines, text: 'Read along as the song plays' },
		{ icon: Pointer, text: 'Tap any word for its meaning' },
		{ icon: ListChecks, text: 'Learn a few lines at a time' },
		{ icon: BookOpenText, text: 'Every word you’ve met, in one place' }
	];

	const shots = [
		{
			dark: wordDesktopDark,
			light: wordDesktopLight,
			alt: 'Utanabi on a computer: lyrics with furigana and each word’s meaning, with 咲いた open beside them.',
			caption: 'Tap any word for its meaning',
			wide: true
		},
		{
			dark: songPhoneDark,
			light: songPhoneLight,
			alt: 'Utanabi on a phone: the line being sung stands out, with furigana and each word’s meaning.',
			caption: 'Read along as the song plays',
			wide: false
		},
		{
			dark: sessionPhoneDark,
			light: sessionPhoneLight,
			alt: 'Learning a song line by line on a phone: a new line to read, and its new words with their meanings.',
			caption: 'Learn a few lines at a time',
			wide: false
		}
	];

	// The greeting and the sky go by the visitor's own clock, so they're set once the page is open.
	let hello = $state<Greeting | null>(null);
	let sky = $state<'night' | 'dusk' | 'dawn'>('night');
	let hero = $state<HTMLElement>();
	let lineStart = $state<number | null>(null);
	let paused = $state(false);
	let moving = $state(false);
	let showFireworks = $state(false);
	// On an iPhone or iPad in another browser, or in an app's own, the iPhone card says to open utanabi.com in Safari.
	let browser = $state<IosBrowser | null>(null);

	$effect(() => {
		const now = new Date();
		hello = greeting(now);
		const hour = now.getHours();
		sky = hour >= 17 && hour < 20 ? 'dusk' : hour >= 3 && hour < 11 ? 'dawn' : 'night';
		paused = loadShowPaused();
		moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
		showFireworks = saveData !== true;
		browser = iosBrowser(navigator.userAgent, navigator.maxTouchPoints ?? 0);
	});

	function toggleShow() {
		paused = !paused;
		saveShowPaused(paused);
	}

	let copied = $state('');

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
			copied = text;
			setTimeout(() => (copied = ''), 1800);
		} catch {
			copied = '';
		}
	}
</script>

<Seo
	title="Utanabi: learn Japanese through the songs you love"
	description="Sing along. Tap a word. Learn it for good. Utanabi reads along as the song plays, gives any word's meaning, and teaches a song a few lines at a time. For Mac, Windows, Linux, Android, and iPhone."
	image="/images/utanabi/og.jpg"
	imageAlt="Utanabi: learn Japanese through the songs you love"
	imageSize={{ width: 1200, height: 630 }}
/>

<div class="ut" data-sky={sky}>
	<div class="nav-band" aria-hidden="true"></div>
	<div class="page">
		<section class="hero" bind:this={hero} aria-labelledby="ut-title">
			<div class="sky" aria-hidden="true">
				{#if showFireworks && hero}<Fireworks host={hero} {lineStart} {paused} />{/if}
			</div>
			<div class="inner">
				<p class="brand" data-clear>
					<Wordmark />
					{#if hello}<span class="greeting"
							><span lang="ja">{hello.ja}</span> <span class="greeting-en">{hello.en}</span></span
						>{/if}
				</p>

				<div class="hero-grid">
					<div class="pitch">
						<LyricDemo onsing={(start) => (lineStart = start)} />
						<h1 id="ut-title" data-clear>Learn Japanese through the songs you love</h1>
						<p class="lede" data-clear>Sing along. Tap a word. Learn it for good.</p>
					</div>

					<section class="card" aria-labelledby="web-title" data-clear>
						<h2 id="web-title">Use it in your browser</h2>
						<p class="muted">Sign in at utanabi.com with a passkey. No password: Face ID, fingerprint, or PIN.</p>
						<a class="button primary" href={webApp}>Sign in at utanabi.com</a>
						<a class="button" href={downloadPage}><Download size={18} aria-hidden="true" />Get the app</a>
						<p class="muted small">New accounts join with an invite.</p>
					</section>
				</div>

				<section class="features" aria-labelledby="features-title" data-clear>
					<h2 id="features-title" class="sr-only">What Utanabi does</h2>
					<ul>
						{#each features as feature (feature.text)}
							<li><feature.icon size={20} aria-hidden="true" />{feature.text}</li>
						{/each}
					</ul>
				</section>
			</div>
		</section>

		<section class="band shots" aria-labelledby="shots-title">
			<h2 id="shots-title">In the app</h2>
			<p class="muted">The same on your phone, your computer, and the web.</p>
			<div class="shot-grid">
				{#each shots as shot (shot.caption)}
					<figure class:wide={shot.wide}>
						<div class="frame">
							<enhanced:img
								class="for-dark"
								src={shot.dark}
								alt={shot.alt}
								loading="lazy"
								sizes={shot.wide ? '(min-width: 1160px) 1100px, 100vw' : '(min-width: 720px) 300px, 80vw'}
							/>
							<enhanced:img
								class="for-light"
								src={shot.light}
								alt={shot.alt}
								loading="lazy"
								sizes={shot.wide ? '(min-width: 1160px) 1100px, 100vw' : '(min-width: 720px) 300px, 80vw'}
							/>
						</div>
						<figcaption>{shot.caption}</figcaption>
					</figure>
				{/each}
			</div>
		</section>

		<section id="download" class="band apps" aria-labelledby="apps-title">
			<div class="apps-head">
				<div>
					<h2 id="apps-title">Take it with you</h2>
					<p class="muted">Mac, Windows, Linux, Android, and iPhone</p>
				</div>
				<a class="button" href={downloadPage}><Download size={18} aria-hidden="true" />Get the app</a>
			</div>

			<ul class="platforms">
				{#each platforms as platform (platform.name)}
					<li class="platform">
						<h3>{platform.name}</h3>
						<p class="muted small">{platform.runsOn}</p>
						<div class="files">
							{#each platform.files as file (file.file)}
								<a class="button file" href={latestFile(file.file)}
									><Download size={16} aria-hidden="true" />{file.label}<span class="note">{file.note}</span></a
								>
							{/each}
						</div>
						{#each platform.commands as command (command.label)}
							<p class="command-label">{command.label}</p>
							<div class="command">
								<code>{command.text}</code>
								<button type="button" class="copy" onclick={() => copy(command.text)}
									>{copied === command.text ? 'Copied' : 'Copy'}</button
								>
							</div>
						{/each}
					</li>
				{/each}
				<li class="platform">
					<h3>iPhone and iPad</h3>
					<p class="muted small">Safari, from your Home Screen</p>
					{#if browser && browser.kind !== 'safari'}
						<div class="not-safari" role="alert">
							<TriangleAlert size={20} aria-hidden="true" />
							<div>
								<p class="not-safari-title">Open utanabi.com in Safari</p>
								<p>
									{browser.kind === 'app'
										? `${browser.name}’s browser can’t add Utanabi to your Home Screen.`
										: `You’re in ${browser.name}. These steps are Safari’s.`}
								</p>
								<button type="button" class="copy" onclick={() => copy(webApp)}
									>{copied === webApp ? 'Copied' : 'Copy link'}</button
								>
							</div>
						</div>
					{/if}
					<p class="safari">
						Open <a href={webApp}>utanabi.com</a> in Safari, tap Share, then Add to Home Screen.
					</p>
				</li>
			</ul>
			<p class="releases muted">
				Release files and their SHA-256s are on <a href={releases}>utanabi-releases</a>.
			</p>
		</section>

		<footer class="credits">
			<p>
				Meanings from <a href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project">JMdict</a>, by the
				Electronic Dictionary Research and Development Group, under
				<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Sentences from
				<a href="https://tatoeba.org">Tatoeba</a>. Readings by kagome with the IPA dictionary. Synced lyrics from
				<a href="https://lrclib.net">LRCLIB</a>. Word timings from the
				<a href="https://github.com/amll-dev/amll-ttml-db">AMLL TTML DB</a>.
			</p>
			<p>
				Utanabi is made by {site.name}. Spotify and YouTube are trademarks of their owners; Utanabi isn’t affiliated with
				them.{#if showFireworks && moving}
					<button type="button" class="pause" onclick={toggleShow}
						>{paused ? 'Play the fireworks' : 'Pause the fireworks'}</button
					>{/if}
			</p>
		</footer>
	</div>
</div>

<style>
	/* Utanabi's Night stage palette, dark by default and light where the device asks for it, as utanabi.com. */
	.ut {
		--bg: #0f1420;
		--surface: #18202f;
		--surface-strong: #273044;
		--fg: #f2f4f8;
		--muted: #a3acbe;
		--dim: #8a93a6;
		--accent: #f5b544;
		--accent-strong: #ffd27f;
		--accent-mark: #f5b544;
		--on-accent: #0f1420;
		--link: #f5b544;
		--spark: #ff8fb8;
		--hairline: color-mix(in srgb, var(--fg) 10%, transparent);
		--hairline-strong: color-mix(in srgb, var(--fg) 18%, transparent);
		--jp: 'Hiragino Sans', 'Yu Gothic UI', 'Noto Sans JP', 'Zen Kaku Gothic New', sans-serif;

		color: var(--fg);
		overflow-x: clip;
		color-scheme: dark;
	}
	@media (prefers-color-scheme: light) {
		.ut {
			--bg: #f5f6f9;
			--surface: #ffffff;
			--surface-strong: #e6e9f0;
			--fg: #121826;
			--muted: #4a5468;
			--dim: #5c6678;
			--accent: #f5b544;
			--accent-strong: #ffc964;
			--accent-mark: #b06f00;
			--on-accent: #0f1420;
			--link: #8a5100;
			--spark: #c2185b;
			color-scheme: light;
		}
		/* The site's nav stays dark: under it, a band of the site's own night. */
		.nav-band {
			height: var(--nav-h);
			background: #0a0b0f;
		}
	}

	.page {
		position: relative;
		isolation: isolate;
		background: var(--bg);
	}
	.ut :global(a) {
		color: inherit;
	}
	h1,
	h2,
	h3 {
		margin: 0;
		letter-spacing: -0.02em;
	}
	p {
		margin: 0;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.875rem;
	}

	.hero {
		position: relative;
	}
	/* The sky behind the hero: darker overhead and a little lighter toward the horizon, fading into the page. */
	.sky {
		--sky-top: color-mix(in srgb, var(--bg), #000 25%);
		--sky-horizon: color-mix(in srgb, var(--bg), var(--fg) 7%);
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(var(--sky-top), var(--sky-horizon) 75%, var(--bg));
	}
	[data-sky='dusk'] .sky {
		--sky-horizon: color-mix(in srgb, color-mix(in srgb, var(--bg), var(--spark) 12%), var(--accent) 8%);
	}
	[data-sky='dawn'] .sky {
		--sky-horizon: color-mix(in srgb, var(--bg), #6fa8ff 10%);
	}
	@media (prefers-color-scheme: light) {
		.ut .sky {
			--sky-top: color-mix(in srgb, var(--bg), #6fa8ff 14%);
			--sky-horizon: color-mix(in srgb, var(--bg), #fff 40%);
		}
	}

	.inner {
		max-width: 1200px;
		margin: 0 auto;
		padding: calc(var(--nav-h) + 1.5rem) clamp(1rem, 4vw, 2rem) 3rem;
	}
	@media (prefers-color-scheme: light) {
		.inner {
			padding-top: 1.5rem;
		}
	}
	.brand {
		display: flex;
		align-items: flex-end;
		gap: 0.75rem;
		width: fit-content;
		line-height: 1;
	}
	.greeting {
		padding-bottom: 0.4rem;
		color: var(--muted);
		font-size: 0.875rem;
		white-space: nowrap;
	}
	.greeting [lang='ja'] {
		color: var(--fg);
		font-family: var(--jp);
		font-weight: 600;
	}

	.hero-grid {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		margin-top: 1rem;
	}
	.pitch {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		padding-top: 8rem;
	}
	h1 {
		width: fit-content;
		margin-top: 0.75rem;
		font-size: 1.75rem;
		line-height: 1.15;
		text-wrap: balance;
	}
	.lede {
		width: fit-content;
		color: var(--muted);
		font-size: 1.0625rem;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem;
		border-radius: 16px;
		background: var(--surface);
		box-shadow: inset 0 0 0 1px var(--hairline);
	}
	.card h2 {
		font-size: 1.25rem;
	}

	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 44px;
		padding: 0 1rem;
		border: 1px solid var(--hairline-strong);
		border-radius: 999px;
		background: var(--surface);
		color: var(--fg);
		font-weight: 600;
		text-decoration: none;
		transition: background 0.15s;
	}
	.button:hover {
		background: var(--surface-strong);
	}
	.ut .button.primary {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--on-accent);
	}
	.button.primary:hover {
		background: var(--accent-strong);
	}

	.features {
		margin-top: 3rem;
	}
	.features ul {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.features li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: 16px;
		background: var(--surface);
		box-shadow: inset 0 0 0 1px var(--hairline);
		font-weight: 600;
	}
	.features li :global(svg) {
		flex: none;
		color: var(--link);
	}

	.band {
		max-width: 1200px;
		margin: 0 auto;
		padding: 3rem clamp(1rem, 4vw, 2rem);
	}
	.band > h2,
	.apps-head h2 {
		font-size: clamp(1.5rem, 4vw, 2rem);
	}
	.band > h2 + p {
		margin-top: 0.5rem;
	}

	.shot-grid {
		display: grid;
		gap: 2rem;
		margin-top: 2rem;
	}
	figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		margin: 0;
	}
	.frame {
		width: 100%;
		max-width: 300px;
		overflow: hidden;
		border-radius: 24px;
		box-shadow: inset 0 0 0 1px var(--hairline), 0 20px 50px -30px rgb(0 0 0 / 0.6);
	}
	.wide .frame {
		max-width: none;
		border-radius: 12px;
	}
	.frame :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}
	.frame :global(.for-light) {
		display: none;
	}
	@media (prefers-color-scheme: light) {
		.frame :global(.for-dark) {
			display: none;
		}
		.frame :global(.for-light) {
			display: block;
		}
	}
	figcaption {
		font-weight: 600;
	}

	.apps-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.apps-head p {
		margin-top: 0.25rem;
	}
	.platforms {
		display: grid;
		gap: 0.75rem;
		margin: 2rem 0 0;
		padding: 0;
		list-style: none;
	}
	.platform {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
		padding: 1.25rem;
		border-radius: 16px;
		background: var(--surface);
		box-shadow: inset 0 0 0 1px var(--hairline);
	}
	.platform h3 {
		font-size: 1.125rem;
	}
	.files {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
	.file .note {
		color: var(--muted);
		font-weight: 500;
		font-size: 0.875rem;
	}
	.command-label {
		margin-top: 1rem;
		color: var(--muted);
		font-size: 0.8125rem;
		font-weight: 650;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.command {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.35rem;
		padding: 0.35rem 0.35rem 0.35rem 0.85rem;
		border-radius: 12px;
		background: var(--bg);
		box-shadow: inset 0 0 0 1px var(--hairline);
	}
	.command code {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.5;
	}
	.copy {
		flex: none;
		min-width: 68px;
		min-height: 44px;
		border: 0;
		border-radius: 8px;
		background: var(--surface-strong);
		color: var(--fg);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.safari {
		margin-top: 0.75rem;
	}
	.not-safari {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		margin-top: 0.75rem;
		padding: 0.85rem 1rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--accent) 16%, var(--surface));
		color: var(--link);
	}
	.not-safari > :global(svg) {
		flex: none;
		margin-top: 2px;
	}
	.not-safari div {
		display: grid;
		justify-items: start;
		gap: 0.5rem;
		color: var(--fg);
		line-height: 1.5;
	}
	.not-safari-title {
		color: var(--link);
		font-weight: 700;
	}
	.not-safari .copy {
		padding: 0 1rem;
	}
	.safari a,
	.releases a,
	.credits a,
	.pause {
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.releases {
		margin-top: 1.5rem;
	}

	.credits {
		display: grid;
		gap: 0.75rem;
		max-width: 1200px;
		margin: 0 auto;
		padding: 1rem clamp(1rem, 4vw, 2rem) 4rem;
		color: var(--muted);
		font-size: 0.85rem;
		line-height: 1.6;
	}
	.pause {
		min-height: 24px;
		margin-left: 0.25rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.ut :global(a:focus-visible),
	.ut button:focus-visible {
		outline: 2px solid var(--accent-mark);
		outline-offset: 3px;
	}

	@media (max-width: 479px) {
		.greeting-en {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
	@media (min-width: 720px) {
		.shot-grid {
			grid-template-columns: 1fr 1fr;
		}
		.wide {
			grid-column: 1 / -1;
		}
		.platforms {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 860px) {
		.hero-grid {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(320px, 380px);
			align-items: start;
			gap: 2rem;
		}
		.card {
			margin-top: 2rem;
		}
		.pitch {
			padding-top: 3rem;
		}
		h1 {
			font-size: 2.25rem;
		}
		.features ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		.features ul {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.platforms {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
