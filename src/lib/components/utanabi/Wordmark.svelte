<!--
	Utanabi's name as the app writes it: 歌那火, read うたなび. 歌, song; 那, for its sound; 火, fire, read bi as in 花火,
	fireworks. Drawn as a lyric being sung, as in the app: the sweep has lit it from the accent to the spark most of the
	way, over a bar, with "utanabi" under it so anyone can say it. The sweep plays once, never with reduced motion.
	The kanji are Kaisei Tokumin (SIL OFL 1.1, static/fonts/utanabi-wordmark/OFL.txt), only the three slices that hold
	them. Screen readers hear "Utanabi".
-->
<script lang="ts">
	let { size = '1.75rem' }: { size?: string } = $props();
</script>

<span class="wordmark" style:font-size={size}>
	<span class="sr-only">Utanabi</span>
	<span class="art" aria-hidden="true">
		<span class="ink" lang="ja">歌那火</span>
		<span class="bar"></span>
		<span class="name">utanabi</span>
	</span>
</span>

<style>
	@font-face {
		font-family: 'Utanabi Wordmark';
		font-display: block;
		src: url('/fonts/utanabi-wordmark/uta.woff2') format('woff2');
		unicode-range: U+6B4C;
	}
	@font-face {
		font-family: 'Utanabi Wordmark';
		font-display: block;
		src: url('/fonts/utanabi-wordmark/na.woff2') format('woff2');
		unicode-range: U+90A3;
	}
	@font-face {
		font-family: 'Utanabi Wordmark';
		font-display: block;
		src: url('/fonts/utanabi-wordmark/bi.woff2') format('woff2');
		unicode-range: U+706B;
	}
	@property --sung {
		syntax: '<percentage>';
		inherits: true;
		initial-value: 78%;
	}
	.wordmark {
		display: inline-block;
		line-height: 1;
	}
	.art {
		--sung: 78%;
		--unsung: color-mix(in srgb, var(--muted) 40%, var(--bg));
		display: inline-flex;
		flex-direction: column;
		width: fit-content;
		animation: sing 1.8s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both;
	}
	.ink {
		padding-bottom: 0.08em;
		background: linear-gradient(
			90deg,
			var(--link) 0,
			var(--spark) calc(var(--sung) - 0.01%),
			var(--unsung) var(--sung)
		);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		font-family: 'Utanabi Wordmark', var(--jp);
		font-weight: 400;
		letter-spacing: 0.04em;
		white-space: nowrap;
	}
	.bar {
		height: max(0.06em, 2px);
		border-radius: 1em;
		background: linear-gradient(
			90deg,
			var(--link) 0,
			var(--spark) var(--sung),
			color-mix(in srgb, var(--unsung) 70%, transparent) var(--sung)
		);
	}
	.name {
		margin-top: 0.3em;
		color: var(--muted);
		font-size: max(0.22em, 0.6875rem);
		font-weight: 600;
		letter-spacing: 0.1em;
	}
	@keyframes sing {
		from {
			--sung: 0%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.art {
			animation: none;
		}
	}
</style>
