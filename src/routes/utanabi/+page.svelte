<script lang="ts">
	import '@fontsource-variable/fraunces';
	import '@fontsource/zen-kaku-gothic-new/500.css';
	import '@fontsource/zen-kaku-gothic-new/700.css';
	import Seo from '#lib/components/Seo.svelte';
	import Peony from '#lib/components/utanabi/Peony.svelte';
	import LyricDemo from '#lib/components/utanabi/LyricDemo.svelte';
	import { site } from '#lib/site.ts';

	const repo = 'https://github.com/JasonPKnoll/utanabi';
	const latest = `${repo}/releases/latest`;

	type Way = {
		id: string;
		label: string;
		title: string;
		intro: string;
		command?: string;
		then?: string;
		/** A command in `then`, shown as code. */
		thenCode?: string;
		link?: { label: string; href: string };
		notes: string[];
	};

	const ways: Way[] = [
		{
			id: 'brew',
			label: 'Homebrew',
			title: 'Install with Homebrew',
			intro: 'One line, and Homebrew keeps it up to date with the rest of your apps.',
			command: 'brew install --cask jasonpknoll/utanabi/utanabi',
			then: 'Update later with',
			thenCode: 'brew upgrade --cask utanabi',
			notes: [
				'Utanabi isn’t notarized by Apple yet. If macOS won’t open it the first time, open System Settings, then Privacy & Security, and choose Open Anyway.'
			]
		},
		{
			id: 'curl',
			label: 'Terminal',
			title: 'Install from the Terminal',
			intro: 'Downloads the latest release, checks it against its SHA-256, and puts Utanabi in Applications.',
			command: 'curl -fsSL https://raw.githubusercontent.com/JasonPKnoll/utanabi/main/scripts/install.sh | sh',
			then: 'Run it again any time to update. Your songs stay where they are.',
			notes: ['You can read the script before running it: it’s scripts/install.sh in the repository.']
		},
		{
			id: 'zip',
			label: 'Download',
			title: 'Download the app',
			intro: 'The latest release for Mac, as a zip with the app inside.',
			link: { label: 'Download for Mac', href: latest },
			then: 'Unzip it and drag Utanabi into Applications.',
			notes: [
				'A universal app for Apple silicon and Intel, macOS 12 Monterey or later, with the dictionary built in.',
				'The first time, macOS may ask you to allow it: open System Settings, then Privacy & Security, and choose Open Anyway.'
			]
		},
		{
			id: 'source',
			label: 'From source',
			title: 'Build it yourself',
			intro: 'The same app on Mac, Windows, and Linux, from the open source code.',
			command: `git clone ${repo}.git && cd utanabi && make tools && make dictionary && make dev`,
			notes: [
				'You need Go and Node. On Linux, also libgtk-4-dev and libwebkitgtk-6.0-dev.',
				'make dictionary downloads JMdict and builds the word meanings, once.'
			]
		},
		{
			id: 'server',
			label: 'Your own server',
			title: 'Run it for every browser',
			intro:
				'Run Utanabi as a small server, and use it from any browser, your phone included, with accounts and passkeys. This is where playing along with Spotify or YouTube lives.',
			command: 'cp .env.example .env && make dictionary && wails3 task run:server',
			notes: [
				'Set UTANABI_SPOTIFY_CLIENT_ID to follow along with Spotify, and add a YouTube key in Settings to find each song’s video.',
				'Put it behind a reverse proxy with TLS to use it away from home.'
			]
		}
	];

	let chosen = $state('brew');
	let way = $derived(ways.find((w) => w.id === chosen) ?? ways[0]!);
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

	function onTabKey(event: KeyboardEvent, index: number) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
		if (!step) return;
		event.preventDefault();
		const next = ways[(index + step + ways.length) % ways.length]!;
		chosen = next.id;
		document.getElementById(`tab-${next.id}`)?.focus();
	}

	const features = [
		{
			kanji: '読',
			title: 'Furigana over every kanji',
			body: 'Readings worked out word by word, so 光る reads ひかる and not a guess. Romaji too, when you want it.'
		},
		{
			kanji: '語',
			title: 'Every word, explained',
			body: 'Tap a word for its meaning in this line, from JMdict, with its dictionary form beside the way it’s sung.'
		},
		{
			kanji: '文',
			title: 'Grammar you can see',
			body: 'Particles get their job named under them, and conjugations their steps: 探して is 探す in the て form.'
		},
		{
			kanji: '奏',
			title: 'Follows the song',
			body: 'Play along with Spotify or the song’s YouTube video, and the line being sung lights up word by word.'
		},
		{
			kanji: '刻',
			title: 'Timed to the singing',
			body: 'Word timing from a database of songs timed by hand, or tap along once and it’s yours.'
		},
		{
			kanji: '覚',
			title: 'Flashcards from your songs',
			body: 'Each song becomes a deck of its own words. Get one right three times running and it’s learned.'
		}
	];

	const steps = [
		{ n: '一', title: 'Find a song', body: 'Search synced lyrics from LRCLIB, or paste your own.' },
		{ n: '二', title: 'Read along', body: 'Furigana, meanings, and grammar, line by line, as it plays.' },
		{ n: '三', title: 'Keep the words', body: 'Study the song’s words as flashcards until they stick.' }
	];

	const platforms = [
		{ name: 'Mac', state: 'Available', detail: 'Apple silicon and Intel, macOS 12 or later', ready: true },
		{ name: 'Any browser', state: 'Available', detail: 'Phone, tablet, or computer, through your own server', ready: true },
		{ name: 'Windows and Linux', state: 'From source', detail: 'Builds today; downloads coming', ready: false },
		{ name: 'iPhone and Android', state: 'In development', detail: 'Apps on the way; the browser works now', ready: false }
	];
</script>

<Seo
	title="Utanabi: learn Japanese through song lyrics"
	description="Utanabi reads the songs you love for you: furigana over every kanji, each word's meaning and grammar, flashcards, and lyrics that follow along with Spotify or YouTube. Free for Mac."
	image="/images/utanabi/og.jpg"
	imageAlt="Utanabi: learn Japanese from the songs you already love"
	imageSize={{ width: 1200, height: 630 }}
/>

<div class="ut">
	<section class="hero">
		<div class="hero-inner">
			<div class="mark"><Peony size={148} /></div>
			<p class="name">
				<span class="wordmark">Utanabi</span>
				<span class="kana" lang="ja"><ruby>歌<rt>うた</rt></ruby><ruby>学<rt>な</rt></ruby>び</span>
			</p>
			<h1>Learn Japanese from the songs you already love.</h1>
			<p class="lede">
				Utanabi reads every lyric for you: furigana over the kanji, what each word means and why it’s there, and
				flashcards to keep them. Play the song, and the words light up as they’re sung.
			</p>
			<div class="ctas">
				<a class="cta primary" href="#download">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
						><path
							d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.8-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.6-1-2.6-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 .1-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"
						/></svg
					>
					Download for Mac
				</a>
				<a class="cta" href="#try">See it in action</a>
			</div>
			<p class="fine">Free and open source · Apple silicon and Intel · macOS 12 or later</p>
		</div>
	</section>

	<section id="try" class="band">
		<div class="split">
			<div class="copy">
				<p class="kicker">Every line, read for you</p>
				<h2>Tap a word. It tells you everything.</h2>
				<p>
					This is Utanabi’s song view, working, with a verse written for this page. The line being sung sweeps from
					word to word. Switch the reading aids the way you would in the app, and tap any word to see what it means and
					what it’s doing in the line.
				</p>
				<ul class="ticks">
					<li>Particles like <span lang="ja">を</span> and <span lang="ja">が</span> named for what they do</li>
					<li>The meaning that fits this line, not the first in the dictionary</li>
					<li>Spoken forms like <span lang="ja">ねえ</span> for <span lang="ja">ない</span> read as what they are</li>
				</ul>
			</div>
			<div class="stage"><LyricDemo /></div>
		</div>
	</section>

	<section class="band features" aria-labelledby="features-title">
		<p class="kicker center">What it does</p>
		<h2 id="features-title" class="center">Everything between hearing a song and understanding it.</h2>
		<ul class="grid">
			{#each features as f (f.title)}
				<li class="feature">
					<span class="glyph" lang="ja" aria-hidden="true">{f.kanji}</span>
					<h3>{f.title}</h3>
					<p>{f.body}</p>
				</li>
			{/each}
		</ul>
	</section>

	<section class="band steps" aria-labelledby="steps-title">
		<h2 id="steps-title" class="center">Three steps, any song.</h2>
		<ol class="step-list">
			{#each steps as s (s.n)}
				<li>
					<span class="step-n" lang="ja" aria-hidden="true">{s.n}</span>
					<h3>{s.title}</h3>
					<p>{s.body}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section id="download" class="band download" aria-labelledby="download-title">
		<p class="kicker center">Get Utanabi</p>
		<h2 id="download-title" class="center">Free for Mac. Five ways to get it.</h2>

		<div class="tabs" role="tablist" aria-label="Ways to install Utanabi">
			{#each ways as w, i (w.id)}
				<button
					type="button"
					role="tab"
					id="tab-{w.id}"
					aria-selected={chosen === w.id}
					aria-controls="panel"
					tabindex={chosen === w.id ? 0 : -1}
					onclick={() => (chosen = w.id)}
					onkeydown={(e) => onTabKey(e, i)}>{w.label}</button
				>
			{/each}
		</div>

		<div class="panel" id="panel" role="tabpanel" aria-labelledby="tab-{way.id}">
			<h3>{way.title}</h3>
			<p>{way.intro}</p>
			{#if way.command}
				<div class="command">
					<code>{way.command}</code>
					<button type="button" class="copy-btn" onclick={() => copy(way.command ?? '')}
						>{copied === way.command ? 'Copied' : 'Copy'}</button
					>
				</div>
			{/if}
			{#if way.link}
				<a class="cta primary wide" href={way.link.href}>{way.link.label}</a>
			{/if}
			{#if way.then}<p class="then">
					{way.then}{#if way.thenCode}&nbsp;<code class="inline">{way.thenCode}</code>{/if}
				</p>{/if}
			{#each way.notes as note (note)}
				<p class="note">{note}</p>
			{/each}
		</div>

		<ul class="platforms" aria-label="Where Utanabi runs">
			{#each platforms as p (p.name)}
				<li class:ready={p.ready}>
					<span class="p-name">{p.name}</span>
					<span class="p-state">{p.state}</span>
					<span class="p-detail">{p.detail}</span>
				</li>
			{/each}
		</ul>
	</section>

	<section class="band closing">
		<Peony size={72} />
		<h2>Your songs, your pace, your Mac.</h2>
		<p>
			No account, and nothing to sign up for. Your songs, readings, and progress stay on your computer, and Utanabi
			only goes online to fetch lyrics and look up timings.
		</p>
		<div class="ctas">
			<a class="cta primary" href="#download">Download for Mac</a>
			<a class="cta" href={repo}>View the source</a>
		</div>
	</section>

	<footer class="credits">
		<p>
			Word meanings from <a href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project">JMdict</a>, by
			the Electronic Dictionary Research and Development Group, under
			<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Readings by kagome with the IPA
			dictionary. Synced lyrics from <a href="https://lrclib.net">LRCLIB</a>. Word timings from the
			<a href="https://github.com/amll-dev/amll-ttml-db">AMLL TTML DB</a>, timed by hand by its contributors.
		</p>
		<p>Utanabi is made by {site.name}. Spotify and YouTube are trademarks of their owners; Utanabi isn’t affiliated with them.</p>
	</footer>
</div>

<style>
	.ut {
		--bg: #0f1420;
		--bg-deep: #0a0e17;
		--surface: #18202f;
		--surface-strong: #273044;
		--fg: #f2f4f8;
		--muted: #a3acbe;
		--amber: #f5b544;
		--amber-light: #ffd27f;
		--pink: #ff8fb8;
		--serif: 'Fraunces Variable', 'Iowan Old Style', Georgia, serif;
		--jp: 'Zen Kaku Gothic New', 'Hiragino Sans', 'Yu Gothic', sans-serif;

		/* Out to the edges, under the site's nav, so the page is a stage of its own. */
		position: relative;
		margin-top: calc(-1 * var(--nav-h));
		background:
			radial-gradient(1200px 600px at 50% -10%, rgb(245 181 68 / 0.16), transparent 60%),
			radial-gradient(900px 500px at 85% 30%, rgb(255 143 184 / 0.08), transparent 60%),
			linear-gradient(var(--bg), var(--bg-deep));
		color: var(--fg);
		overflow: hidden;
	}
	.ut :global(a) {
		color: inherit;
	}
	h1,
	h2,
	h3 {
		font-family: var(--serif);
		font-optical-sizing: auto;
		letter-spacing: -0.01em;
		margin: 0;
	}
	h2 {
		font-size: clamp(1.75rem, 5vw, 2.75rem);
		line-height: 1.15;
		font-weight: 600;
	}
	h3 {
		font-size: 1.25rem;
		font-weight: 600;
	}
	p {
		margin: 0;
	}
	.center {
		text-align: center;
		margin-inline: auto;
	}
	.kicker {
		margin-bottom: 0.75rem;
		color: var(--amber);
		font-size: 0.8125rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.hero {
		padding: calc(var(--nav-h) + 3.5rem) 1.25rem 4.5rem;
		text-align: center;
	}
	.hero-inner {
		max-width: 46rem;
		margin-inline: auto;
	}
	.mark {
		display: grid;
		place-items: center;
		margin-bottom: 1.25rem;
	}
	.name {
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 0.75rem;
		margin-bottom: 1.25rem;
	}
	.wordmark {
		font-family: var(--serif);
		font-size: 1.5rem;
		font-weight: 600;
		letter-spacing: 0.02em;
	}
	.kana {
		font-family: var(--jp);
		font-size: 1.35rem;
		font-weight: 700;
		color: var(--amber);
	}
	.kana rt {
		color: var(--muted);
		font-size: 0.5em;
		font-weight: 500;
	}
	h1 {
		font-size: clamp(2.25rem, 8vw, 4.25rem);
		line-height: 1.05;
		font-weight: 650;
		text-wrap: balance;
	}
	.lede {
		max-width: 36rem;
		margin: 1.5rem auto 0;
		color: var(--muted);
		font-size: clamp(1.05rem, 2.4vw, 1.2rem);
		line-height: 1.6;
		text-wrap: pretty;
	}
	.ctas {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 2rem;
	}
	.cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		min-height: 52px;
		padding: 0 1.5rem;
		border: 1px solid var(--surface-strong);
		border-radius: 999px;
		background: rgb(255 255 255 / 0.03);
		color: var(--fg);
		font-weight: 650;
		text-decoration: none;
		transition:
			transform 0.2s,
			background 0.2s,
			border-color 0.2s;
	}
	.cta:hover {
		transform: translateY(-1px);
		border-color: var(--muted);
	}
	.cta.primary {
		border-color: var(--amber);
		background: var(--amber);
		color: var(--bg);
		box-shadow: 0 10px 30px -10px rgb(245 181 68 / 0.55);
	}
	.cta.primary:hover {
		background: var(--amber-light);
		border-color: var(--amber-light);
	}
	.cta.wide {
		width: 100%;
		margin-top: 1rem;
	}
	.fine {
		margin-top: 1rem;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.band {
		max-width: var(--max-w);
		margin-inline: auto;
		padding: 4.5rem 1.25rem;
	}
	.split {
		display: grid;
		gap: 2.5rem;
		align-items: center;
	}
	.copy p:not(.kicker) {
		margin-top: 1rem;
		color: var(--muted);
		font-size: 1.05rem;
		line-height: 1.65;
	}
	.ticks {
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
		display: grid;
		gap: 0.65rem;
	}
	.ticks li {
		position: relative;
		padding-left: 1.6rem;
		color: var(--fg);
	}
	.ticks li::before {
		content: '';
		position: absolute;
		left: 0.15rem;
		top: 0.55em;
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 50%;
		background: var(--amber);
		box-shadow: 0 0 0 4px rgb(245 181 68 / 0.18);
	}
	.ticks span {
		font-family: var(--jp);
		color: var(--amber-light);
	}
	.stage {
		width: 100%;
		max-width: 30rem;
		margin-inline: auto;
	}

	.features h2 {
		max-width: 34rem;
	}
	.grid {
		display: grid;
		gap: 1rem;
		margin: 2.5rem 0 0;
		padding: 0;
		list-style: none;
	}
	.feature {
		position: relative;
		padding: 1.5rem;
		border: 1px solid var(--surface-strong);
		border-radius: 22px;
		background: linear-gradient(180deg, rgb(24 32 47 / 0.85), rgb(24 32 47 / 0.45));
		overflow: hidden;
	}
	.glyph {
		position: absolute;
		right: -0.1em;
		top: -0.2em;
		font-family: var(--jp);
		font-size: 6.5rem;
		font-weight: 700;
		line-height: 1;
		color: rgb(245 181 68 / 0.09);
	}
	.feature h3 {
		position: relative;
	}
	.feature p {
		position: relative;
		margin-top: 0.6rem;
		color: var(--muted);
		line-height: 1.6;
	}

	.step-list {
		display: grid;
		gap: 1rem;
		margin: 2.5rem 0 0;
		padding: 0;
		list-style: none;
	}
	.step-list li {
		padding: 1.25rem 1.5rem;
		border-left: 2px solid var(--amber);
	}
	.step-n {
		display: block;
		font-family: var(--jp);
		font-size: 2.25rem;
		font-weight: 700;
		line-height: 1;
		color: var(--amber);
		margin-bottom: 0.5rem;
	}
	.step-list p {
		margin-top: 0.4rem;
		color: var(--muted);
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
		margin: 2.5rem auto 0;
		padding: 0.35rem;
		max-width: 44rem;
		border-radius: 24px;
		background: var(--surface);
	}
	.tabs button {
		flex: 1 0 auto;
		min-height: 44px;
		padding: 0 1rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 0.925rem;
		font-weight: 650;
		white-space: nowrap;
		cursor: pointer;
	}
	.tabs button[aria-selected='true'] {
		background: var(--amber);
		color: var(--bg);
	}
	.panel {
		max-width: 44rem;
		margin: 1rem auto 0;
		padding: 1.5rem;
		border: 1px solid var(--surface-strong);
		border-radius: 24px;
		background: rgb(24 32 47 / 0.7);
	}
	.panel > p {
		margin-top: 0.5rem;
		color: var(--muted);
	}
	.command {
		display: flex;
		align-items: stretch;
		gap: 0.5rem;
		margin-top: 1rem;
		padding: 0.4rem 0.4rem 0.4rem 1rem;
		border-radius: 14px;
		background: var(--bg-deep);
		border: 1px solid var(--surface-strong);
	}
	.command code {
		flex: 1;
		min-width: 0;
		align-self: center;
		/* The whole command shows, wrapped, so you can read what you're about to run. */
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font-family: var(--font-mono);
		font-size: 0.875rem;
		color: var(--amber-light);
		scrollbar-width: thin;
		padding: 0.6rem 0;
	}
	.copy-btn {
		flex: none;
		min-width: 76px;
		min-height: 44px;
		border: 0;
		border-radius: 10px;
		background: var(--surface-strong);
		color: var(--fg);
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}
	.panel .then {
		margin-top: 0.85rem;
		color: var(--fg);
	}
	.inline {
		padding: 0.1rem 0.4rem;
		border-radius: 6px;
		background: var(--bg-deep);
		color: var(--amber-light);
		font-family: var(--font-mono);
		font-size: 0.85em;
		white-space: nowrap;
	}
	.panel .note {
		margin-top: 0.6rem;
		font-size: 0.9rem;
	}

	.platforms {
		display: grid;
		gap: 0.6rem;
		max-width: 44rem;
		margin: 2rem auto 0;
		padding: 0;
		list-style: none;
	}
	.platforms li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.15rem 1rem;
		padding: 0.9rem 1.1rem;
		border-radius: 16px;
		background: rgb(24 32 47 / 0.5);
	}
	.p-name {
		font-weight: 650;
	}
	.p-state {
		justify-self: end;
		color: var(--muted);
		font-size: 0.875rem;
		font-weight: 650;
	}
	.ready .p-state {
		color: var(--amber);
	}
	.p-detail {
		grid-column: 1 / -1;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.closing {
		display: grid;
		justify-items: center;
		gap: 1rem;
		text-align: center;
	}
	.closing p {
		max-width: 34rem;
		color: var(--muted);
		font-size: 1.05rem;
	}
	.closing .ctas {
		margin-top: 0.5rem;
	}

	.credits {
		max-width: 44rem;
		margin: 0 auto;
		padding: 2rem 1.25rem 4rem;
		display: grid;
		gap: 0.75rem;
		color: var(--muted);
		font-size: 0.85rem;
		line-height: 1.6;
		text-align: center;
	}
	.credits a {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.ut :global(a:focus-visible),
	.ut button:focus-visible {
		outline: 2px solid var(--amber);
		outline-offset: 3px;
	}

	@media (min-width: 720px) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
		.step-list {
			grid-template-columns: repeat(3, 1fr);
		}
		.platforms {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	@media (min-width: 960px) {
		.split {
			grid-template-columns: 1fr 1fr;
			gap: 4rem;
		}
		.grid {
			grid-template-columns: repeat(3, 1fr);
		}
		.hero {
			padding-top: calc(var(--nav-h) + 5rem);
		}
	}
</style>
