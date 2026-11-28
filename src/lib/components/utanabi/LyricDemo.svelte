<!--
	A working miniature of Utanabi's song view, with a verse written for this page: the sung line sweeps word by word,
	the reading aids switch on and off as in the app, and a tap on a word opens what the app's word sheet says.
-->
<script lang="ts">
	type Part = { text: string; reading?: string };
	type Piece = {
		parts: Part[];
		gloss: string;
		grammar?: boolean;
		beats: number;
		title: string;
		reading: string;
		meaning: string;
		note: string;
	};
	type Line = { romaji: string; english: string; pieces: Piece[] };

	const lines: Line[] = [
		{
			romaji: 'yozora ni hikaru hoshi o sagashite',
			english: 'searching for the stars that shine in the night sky',
			pieces: [
				{ parts: [{ text: '夜空', reading: 'よぞら' }], gloss: 'night sky', beats: 3, title: '夜空', reading: 'よぞら · yozora', meaning: 'night sky', note: 'Noun. 夜 (night) and 空 (sky) together.' },
				{ parts: [{ text: 'に' }], gloss: 'in', grammar: true, beats: 1, title: 'に', reading: 'ni', meaning: 'in, at, on', note: 'Particle: where or when something is. Here, where the stars shine.' },
				{ parts: [{ text: '光', reading: 'ひか' }, { text: 'る' }], gloss: 'shine', beats: 3, title: '光る', reading: 'ひかる · hikaru', meaning: 'to shine, to glitter', note: 'Verb, plain form, describing 星: stars that shine.' },
				{ parts: [{ text: '星', reading: 'ほし' }], gloss: 'star', beats: 2, title: '星', reading: 'ほし · hoshi', meaning: 'star', note: 'Noun.' },
				{ parts: [{ text: 'を' }], gloss: '(object)', grammar: true, beats: 1, title: 'を', reading: 'o', meaning: 'marks the object', note: 'Particle: what the action is done to. Here, what is searched for.' },
				{ parts: [{ text: '探', reading: 'さが' }, { text: 'して' }], gloss: 'searching for', beats: 5, title: '探して', reading: 'さがして · sagashite', meaning: 'to search for, to look for', note: '探す in the て form: the line runs on into the next.' }
			]
		},
		{
			romaji: 'kimi no uta ga kikoeru',
			english: 'I can hear your song',
			pieces: [
				{ parts: [{ text: '君', reading: 'きみ' }], gloss: 'you', beats: 2, title: '君', reading: 'きみ · kimi', meaning: 'you', note: 'Pronoun, close and familiar, common in songs.' },
				{ parts: [{ text: 'の' }], gloss: "'s", grammar: true, beats: 1, title: 'の', reading: 'no', meaning: "'s, of", note: 'Particle: belonging. 君の歌 is your song.' },
				{ parts: [{ text: '歌', reading: 'うた' }], gloss: 'song', beats: 2, title: '歌', reading: 'うた · uta', meaning: 'song', note: 'Noun. The 歌 in 歌学び, Utanabi.' },
				{ parts: [{ text: 'が' }], gloss: '(subject)', grammar: true, beats: 1, title: 'が', reading: 'ga', meaning: 'marks the subject', note: 'Particle: what the sentence is about doing or being. Here, what can be heard.' },
				{ parts: [{ text: '聞', reading: 'き' }, { text: 'こえる' }], gloss: 'can hear', beats: 4, title: '聞こえる', reading: 'きこえる · kikoeru', meaning: 'to be heard, can hear', note: 'Verb: something reaches your ears, rather than 聞く, listening for it.' }
			]
		}
	];

	let furigana = $state(true);
	let romaji = $state(false);
	let words = $state(true);
	let open = $state<Piece | null>(null);

	const beatMs = 260;
	const gapMs = 900;
	const lineMs = lines.map((l) => l.pieces.reduce((n, p) => n + p.beats, 0) * beatMs);
	const loopMs = lineMs.reduce((a, b) => a + b + gapMs, 0);

	let playing = $state(true);
	let t = $state(0);
	let current = $state(0);

	$effect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			playing = false;
			t = lineMs[0] ?? 0;
		}
	});

	$effect(() => {
		if (!playing) return;
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			t = (t + (now - last)) % loopMs;
			last = now;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	// Which line is sung at t, and how far through it, in ms.
	let place = $derived.by(() => {
		let start = 0;
		for (let i = 0; i < lines.length; i++) {
			if (t < start + lineMs[i]! + gapMs) return { line: i, ms: Math.min(t - start, lineMs[i]!) };
			start += lineMs[i]! + gapMs;
		}
		return { line: 0, ms: 0 };
	});
	$effect(() => {
		current = place.line;
	});

	// How far through each piece of line i the singing is, 0 to 1.
	function sung(i: number, j: number): number {
		if (i !== place.line) return i < place.line ? 1 : 0;
		const pieces = lines[i]!.pieces;
		const before = pieces.slice(0, j).reduce((n, p) => n + p.beats, 0) * beatMs;
		return Math.min(1, Math.max(0, (place.ms - before) / (pieces[j]!.beats * beatMs)));
	}
</script>

<div class="demo">
	<div class="aids" role="group" aria-label="Reading aids">
		<button type="button" aria-pressed={furigana} onclick={() => (furigana = !furigana)}>Furigana</button>
		<button type="button" aria-pressed={romaji} onclick={() => (romaji = !romaji)}>Romaji</button>
		<button type="button" aria-pressed={words} onclick={() => (words = !words)}>Words</button>
		<button
			type="button"
			class="play"
			aria-label={playing ? 'Pause the sweep' : 'Play the sweep'}
			onclick={() => (playing = !playing)}
		>
			{#if playing}
				<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
					><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg
				>
			{:else}
				<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
					><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg
				>
			{/if}
		</button>
	</div>

	<ol class="lyrics" lang="ja">
		{#each lines as line, i (i)}
			<li class="line" class:current={i === current}>
				<span class="pieces">
					{#each line.pieces as piece, j (j)}
						{@const p = sung(i, j)}
						<button
							type="button"
							class="piece"
							class:grammar={piece.grammar}
							aria-label="{piece.title}: {piece.gloss}"
							onclick={() => (open = open === piece ? null : piece)}
						>
							<span class="jp" style:--sung="{p * 100}%"
								>{#each piece.parts as part, k (k)}{#if furigana && part.reading}<ruby
											>{part.text}<rt>{part.reading}</rt></ruby
										>{:else}{part.text}{/if}{/each}</span
							>
							{#if words}<span class="gloss" lang="en">{piece.gloss}</span>{/if}
						</button>
					{/each}
				</span>
				{#if romaji}<span class="romaji" lang="ja-Latn">{line.romaji}</span>{/if}
			</li>
		{/each}
	</ol>

	{#if open}
		<div class="sheet" role="region" aria-live="polite" aria-label="About {open.title}">
			<div class="sheet-head">
				<p class="sheet-title" lang="ja">{open.title}</p>
				<button type="button" class="close" aria-label="Close" onclick={() => (open = null)}>×</button>
			</div>
			<p class="sheet-reading">{open.reading}</p>
			<p class="sheet-meaning">{open.meaning}</p>
			<p class="sheet-note">{open.note}</p>
		</div>
	{:else}
		<p class="hint">Tap a word to see what it means.</p>
	{/if}
</div>

<style>
	.demo {
		--d-bg: #0f1420;
		--d-surface: #18202f;
		--d-surface-strong: #273044;
		--d-fg: #f2f4f8;
		--d-muted: #a3acbe;
		--d-amber: #f5b544;
		--d-teal: #7fd8c9;
		position: relative;
		padding: 1rem 1rem 1.25rem;
		border: 1px solid var(--d-surface-strong);
		border-radius: 28px;
		background: var(--d-bg);
		box-shadow:
			0 30px 80px -30px rgb(0 0 0 / 0.7),
			0 0 0 8px rgb(255 255 255 / 0.02);
	}
	.aids {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 1rem;
	}
	.aids button {
		min-height: 44px;
		padding: 0 0.9rem;
		border: 1px solid var(--d-surface-strong);
		border-radius: 999px;
		background: transparent;
		color: var(--d-muted);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 600;
		cursor: pointer;
	}
	.aids button[aria-pressed='true'] {
		border-color: var(--d-amber);
		color: var(--d-fg);
		background: rgb(245 181 68 / 0.12);
	}
	.aids .play {
		margin-left: auto;
		width: 44px;
		padding: 0;
		display: grid;
		place-items: center;
		border-color: transparent;
		background: var(--d-amber);
		color: var(--d-bg);
	}
	.lyrics {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.line {
		padding: 0.9rem 0.5rem;
		border-radius: 18px;
		background: rgb(24 32 47 / 0.5);
		text-align: center;
		opacity: 0.62;
		transition: opacity 0.4s;
	}
	.line.current {
		opacity: 1;
		background: var(--d-surface);
		box-shadow: inset 0 0 0 1px rgb(245 181 68 / 0.35);
	}
	.pieces {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: flex-end;
		gap: 0.15rem 0.55rem;
	}
	.piece {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		min-height: 44px;
		padding: 0.15rem 0.1rem;
		border: 0;
		background: none;
		color: var(--d-fg);
		font: inherit;
		cursor: pointer;
	}
	.jp {
		font-family: 'Zen Kaku Gothic New', 'Hiragino Sans', sans-serif;
		font-size: clamp(1.45rem, 5vw, 1.9rem);
		font-weight: 700;
		line-height: 1.9;
		/* The sweep: sung text in amber, the rest in the page's own colour, with a soft edge between. */
		background: linear-gradient(
			90deg,
			var(--d-amber) var(--sung),
			var(--d-fg) calc(var(--sung) + 6%)
		);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		text-decoration: underline dotted rgb(245 181 68 / 0.6) 2px;
		text-underline-offset: 0.35em;
	}
	.jp :global(rt) {
		color: var(--d-muted);
		font-size: 0.42em;
		font-weight: 500;
		letter-spacing: 0.02em;
		-webkit-text-fill-color: var(--d-muted);
	}
	.gloss {
		font-size: 0.85rem;
		color: var(--d-muted);
		line-height: 1.2;
	}
	.grammar .gloss {
		color: var(--d-teal);
		font-style: italic;
	}
	.romaji {
		display: block;
		margin-top: 0.35rem;
		color: var(--d-muted);
		font-size: 0.95rem;
	}
	.hint {
		margin: 1rem 0 0;
		text-align: center;
		color: var(--d-muted);
		font-size: 0.875rem;
	}
	.sheet {
		margin-top: 1rem;
		padding: 1rem 1.1rem;
		border-radius: 18px;
		background: var(--d-surface);
		border: 1px solid var(--d-surface-strong);
		animation: rise 0.25s ease-out;
	}
	.sheet-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.sheet-title {
		margin: 0;
		font-family: 'Zen Kaku Gothic New', 'Hiragino Sans', sans-serif;
		font-size: 1.6rem;
		font-weight: 700;
		color: var(--d-fg);
	}
	.close {
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: var(--d-muted);
		font-size: 1.5rem;
		cursor: pointer;
	}
	.sheet-reading {
		margin: 0;
		color: var(--d-amber);
		font-weight: 600;
	}
	.sheet-meaning {
		margin: 0.35rem 0 0;
		color: var(--d-fg);
		font-size: 1.1rem;
	}
	.sheet-note {
		margin: 0.35rem 0 0;
		color: var(--d-muted);
		font-size: 0.925rem;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	button:focus-visible {
		outline: 2px solid var(--d-amber);
		outline-offset: 2px;
	}
	@media (max-width: 400px) {
		.aids {
			gap: 0.3rem;
		}
		.aids button:not(.play) {
			padding: 0 0.65rem;
			font-size: 0.8125rem;
		}
	}
</style>
