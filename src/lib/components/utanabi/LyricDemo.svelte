<!--
	Utanabi's front page stage: a line on the Night stage as the song view draws it. The line before is dim; the sung
	line is big, with furigana, swept across as it's sung; its English is under it, and below that the meaning of the
	word picked. Each word is a button. The line sings once and holds; with reduced motion it isn't swept. The line is
	written for the page. onsing says when the sweep starts, on the page's clock, for the fireworks to keep its beat.
-->
<script lang="ts">
	import { stageLength, stageLine, stageSung, type Ruby } from './utanabi.ts';

	let { onsing }: { onsing?: (start: number) => void } = $props();

	let sung = $state<number[] | null>(null);
	let picked = $state(0);
	const word = $derived(stageLine.pieces[picked]?.word);

	$effect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		sung = stageSung(0);
		const wait = 600;
		let frame = 0;
		let started = 0;
		const tick = (now: number) => {
			if (!started) {
				started = now;
				onsing?.(now + wait);
			}
			const elapsed = now - started - wait;
			sung = stageSung(elapsed);
			if (elapsed < stageLength) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});
</script>

<!-- prettier-ignore -->
{#snippet ruby(parts: Ruby[])}{#each parts as part, k (k)}{#if part.reading}<ruby>{part.text}<rt>{part.reading}</rt></ruby>{:else}{part.text}{/if}{/each}{/snippet}

<section class="stage" aria-labelledby="stage-title">
	<h2 id="stage-title" class="sr-only">A line, as Utanabi shows it</h2>
	<p class="line before" lang="ja" aria-hidden="true" data-clear>{@render ruby(stageLine.before)}</p>
	<!-- prettier-ignore -->
	<p class="line current" lang="ja" data-clear>{#each stageLine.pieces as piece, j (j)}{#if piece.word}<button type="button" class="word" aria-pressed={j === picked} onclick={() => (picked = j)}><span class="sr-only">{piece.word.text}</span><span aria-hidden="true" class:sweep={sung !== null} style:--sung={sung === null ? undefined : `${(sung[j] ?? 0) * 100}%`}>{@render ruby(piece.word.ruby)}</span></button>{:else}<span class="space" aria-hidden="true"></span>{/if}{/each}</p>
	<p class="english" data-clear>{stageLine.english}</p>
	{#if word}
		<div class="meaning" aria-live="polite" data-clear>
			<span class="meaning-word" lang="ja">{@render ruby(word.ruby)}</span>
			<span class="meaning-text">
				<span class="kind">{word.kind}</span>
				<span class="gloss">{word.meaning}</span>
				<!-- Kept, empty, for a word with no dictionary form, so the card and the page under it don't jump. -->
				<span class="from" aria-hidden={!word.from}
					>{#if word.from}From <span lang="ja">{word.from}</span>{:else}&nbsp;{/if}</span
				>
			</span>
		</div>
	{/if}
</section>

<style>
	.stage {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
		font-family: var(--jp);
	}
	.line {
		width: fit-content;
		max-width: 100%;
		margin: 0;
		font-weight: 500;
		line-height: 2.2;
	}
	.line :global(rt) {
		font-size: max(0.5em, 10px);
		font-weight: 400;
		line-height: 1;
	}
	.before {
		color: var(--dim);
		font-size: 1.125rem;
	}
	.current {
		color: var(--fg);
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 2;
	}
	.current :global(rt) {
		color: var(--muted);
	}
	.word {
		display: inline-block;
		min-width: 44px;
		min-height: 44px;
		margin: 0;
		padding: 2px 0.15em 0;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: inherit;
		font: inherit;
		line-height: inherit;
		cursor: pointer;
		text-decoration: underline dotted var(--link);
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}
	.word:hover {
		background: var(--surface);
	}
	.word[aria-pressed='true'] {
		outline: 2px solid var(--accent-mark);
		outline-offset: 1px;
	}
	.word:focus-visible {
		outline: 2px solid var(--accent-mark);
		outline-offset: 2px;
	}
	/* The sweep, as the song view draws it: sung text in the accent, the rest in the page's own color. */
	.sweep {
		background: linear-gradient(90deg, var(--link) var(--sung), var(--fg) var(--sung));
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}
	.sweep :global(rt) {
		-webkit-text-fill-color: var(--muted);
	}
	.space {
		display: inline-block;
		width: 0.5em;
	}
	.english {
		margin: 0;
		color: var(--muted);
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		line-height: 1.4;
	}
	.meaning {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: fit-content;
		min-width: min(100%, 17rem);
		max-width: 100%;
		margin-top: 0.75rem;
		padding: 0.5rem 1rem;
		border-radius: 12px;
		background: var(--surface);
		box-shadow: inset 0 0 0 1px var(--hairline);
	}
	.meaning-word {
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 2;
	}
	.meaning-word :global(rt) {
		font-size: max(0.5em, 10px);
		font-weight: 400;
		color: var(--muted);
	}
	.meaning-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-family: var(--font-sans);
		line-height: 1.4;
	}
	.kind {
		color: var(--muted);
		font-size: 0.75rem;
		font-weight: 650;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.gloss {
		font-size: 1.0625rem;
		font-weight: 600;
	}
	.from {
		color: var(--muted);
		font-size: 0.875rem;
	}
	@media (min-width: 860px) {
		.before {
			font-size: 1.25rem;
		}
		.current {
			font-size: 2.5rem;
		}
		.english {
			font-size: 1.0625rem;
		}
	}
</style>
