<!--
	Utanabi's mark, the visualizer peony: amber and pink rays like a sound spectrum around a small record. With motion
	allowed, each ray pulses on its own beat, as if the song were playing.
-->
<script lang="ts">
	let { size = 160, still = false }: { size?: number; still?: boolean } = $props();

	const colors = ['#f5b544', '#ff8fb8', '#ffd27f'];
	const lengths = [25, 18, 22, 16, 24, 19, 23, 15, 21, 25, 17, 22, 19, 24, 16, 23, 18, 25, 20, 15, 22, 24, 17, 21];
	const rays = lengths.map((len, i) => ({
		angle: i * 15,
		len,
		color: colors[i % 3],
		// Uneven delays and speeds, so the rays move like separate frequencies, not one ring breathing.
		delay: ((i * 7) % 11) * -0.13,
		speed: 1.1 + ((i * 5) % 7) * 0.12
	}));
</script>

<svg
	class="peony"
	class:still
	width={size}
	height={size}
	viewBox="-32 -32 64 64"
	role="img"
	aria-label="Utanabi"
>
	<g stroke-linecap="round" stroke-width="1.6">
		{#each rays as ray (ray.angle)}
			<g transform="rotate({ray.angle})">
				<line
					class="ray"
					y1="-10"
					y2={-ray.len}
					stroke={ray.color}
					style:animation-delay="{ray.delay}s"
					style:animation-duration="{ray.speed}s"
				/>
			</g>
		{/each}
	</g>
	<circle r="7" fill="#0b0f18" stroke="#3a4560" stroke-width="0.5" />
	<circle r="3.6" fill="#ff8fb8" />
	<circle r="0.8" fill="#0b0f18" />
</svg>

<style>
	.peony {
		display: block;
		overflow: visible;
		filter: drop-shadow(0 0 18px rgb(245 181 68 / 0.28));
	}
	.ray {
		transform-box: view-box;
		transform-origin: 0 0;
		animation: pulse ease-in-out infinite alternate;
	}
	@keyframes pulse {
		from {
			transform: scale(0.82);
			opacity: 0.75;
		}
		to {
			transform: scale(1.08);
			opacity: 1;
		}
	}
	.still .ray {
		animation: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.ray {
			animation: none;
		}
	}
</style>
