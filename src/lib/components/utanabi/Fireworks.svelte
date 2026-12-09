<!--
	A lighter take on the fireworks behind utanabi.com's front page: stars, and words sent up as rockets that burst in
	the page's own colors. The stage's words go up as its sweep reaches them (lineStart, on the page's clock), then a
	festival word every few seconds. Bursts keep clear of everything in host marked data-clear. By day, in the light
	colors, they're colored smoke. It's decoration: hidden from screen readers, still with reduced motion, and stopped
	while paused, while the tab is hidden, and once the hero has scrolled away.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { festivalWords, lineWords, type ShowWord } from './utanabi.ts';

	let { host, lineStart, paused }: { host: HTMLElement; lineStart: number | null; paused: boolean } = $props();

	let canvas: HTMLCanvasElement;

	type Spark = { x: number; y: number; vx: number; vy: number; color: string };
	type Burst = {
		x: number;
		y: number;
		r: number;
		word: ShowWord;
		launched: number;
		rise: number;
		sparks: Spark[];
		colors: string[];
	};
	// x and y are fractions of the canvas, so a star stays put when the page under it changes height.
	type Star = { x: number; y: number; r: number; a: number; phase: number };

	const riseMs = 650;
	const burstMs = 2200;
	const festivalGap = 2800;

	function palette() {
		const style = getComputedStyle(host);
		const read = (name: string) => style.getPropertyValue(`--${name}`).trim();
		return {
			light: matchMedia('(prefers-color-scheme: light)').matches,
			accent: read('accent'),
			accentStrong: read('accent-strong'),
			spark: read('spark'),
			link: read('link'),
			fg: read('fg'),
			muted: read('muted'),
			jp: read('jp')
		};
	}

	$effect(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let colors = palette();
		let width = 0;
		let height = 0;
		let stars: Star[] = [];
		let starsWidth = -1;
		let bursts: Burst[] = [];
		let next = performance.now() + 1200;
		let lineQueue: { at: number; word: ShowWord }[] = [];
		let festival = Math.floor(Math.random() * festivalWords.length);
		let visible = true;
		let frame = 0;

		function resize() {
			const box = canvas.getBoundingClientRect();
			width = box.width;
			height = box.height;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			// Scattered again only when the width changes, not as a word's meaning changes the hero's height.
			if (Math.round(width) !== starsWidth) {
				starsWidth = Math.round(width);
				const count = Math.round((width * height) / 9000);
				stars = Array.from({ length: count }, () => ({
					x: Math.random(),
					y: Math.random() * 0.9,
					r: Math.random() < 0.85 ? 0.8 : 1.4,
					a: 0.25 + Math.random() * 0.5,
					phase: Math.random() * Math.PI * 2
				}));
			}
			// Drawn at once: resizing clears the canvas, and waiting for the next frame flashes it blank.
			draw(performance.now());
		}

		// The boxes to keep clear of, on the canvas.
		function clearBoxes() {
			const origin = canvas.getBoundingClientRect();
			// The site's own nav, fixed over the page, too.
			const keep = [
				...host.querySelectorAll<HTMLElement>('[data-clear]'),
				...document.querySelectorAll<HTMLElement>('body header')
			];
			return keep.map((el) => {
				const b = el.getBoundingClientRect();
				return {
					left: b.left - origin.left,
					top: b.top - origin.top,
					right: b.right - origin.left,
					bottom: b.bottom - origin.top
				};
			});
		}

		// Where a burst fits, clear of the boxes and other bursts: a spot picked at random from a grid of those that fit,
		// at the biggest of a few sizes that fits anywhere. A grid rather than random tries, so a free spot is found
		// whenever there is one.
		function place(biggest: number): { x: number; y: number; r: number } | null {
			const boxes = clearBoxes();
			const margin = 12;
			for (const r of [biggest, biggest * 0.75, biggest * 0.55]) {
				const fits: { x: number; y: number; r: number }[] = [];
				for (let y = r + margin; y <= height * 0.75 - r - margin; y += 24) {
					for (let x = r + margin; x <= width - r - margin; x += 24) {
						const hitsBox = boxes.some(
							(b) =>
								x + r + margin > b.left &&
								x - r - margin < b.right &&
								y + r + 40 > b.top &&
								y - r - margin < b.bottom
						);
						const hitsBurst = bursts.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + margin);
						if (!hitsBox && !hitsBurst) fits.push({ x, y, r });
					}
				}
				if (fits.length) return fits[Math.floor(Math.random() * fits.length)]!;
			}
			return null;
		}

		function launch(word: ShowWord, now: number) {
			const spot = place(Math.max(48, Math.min(96, width / 9)));
			if (!spot) return;
			const r = spot.r;
			const tint = [colors.accent, colors.spark, colors.accentStrong];
			const main = tint[Math.floor(Math.random() * tint.length)]!;
			const count = colors.light ? 22 : 56;
			const sparks: Spark[] = Array.from({ length: count }, (_, i) => {
				const angle = (i / count) * Math.PI * 2 + Math.random() * 0.1;
				const speed = (0.85 + Math.random() * 0.3) * r;
				return {
					x: 0,
					y: 0,
					vx: Math.cos(angle) * speed,
					vy: Math.sin(angle) * speed,
					color: Math.random() < 0.7 ? main : tint[(tint.indexOf(main) + 1) % tint.length]!
				};
			});
			bursts.push({ ...spot, word, launched: now, rise: riseMs, sparks, colors: tint });
		}

		function drawWord(b: Burst, t: number) {
			const fade = t < 0.15 ? t / 0.15 : t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
			const size = Math.round(b.r * 0.42);
			ctx!.globalAlpha = fade * (colors.light ? 0.75 : 0.9);
			ctx!.textAlign = 'center';
			ctx!.textBaseline = 'middle';
			ctx!.fillStyle = colors.fg;
			ctx!.font = `700 ${size}px ${colors.jp}`;
			ctx!.fillText(b.word.text, b.x, b.y);
			ctx!.fillStyle = colors.muted;
			ctx!.font = `500 ${Math.round(size * 0.36)}px ${colors.jp}`;
			ctx!.fillText(b.word.reading, b.x, b.y - size * 0.82);
			ctx!.font = `600 ${Math.round(size * 0.38)}px system-ui, sans-serif`;
			ctx!.fillText(b.word.meaning, b.x, b.y + size * 0.85);
		}

		function drawBurst(b: Burst, now: number) {
			const since = now - b.launched;
			if (since < b.rise) {
				// The rocket, rising from below to where it bursts.
				const p = since / b.rise;
				const ease = 1 - (1 - p) * (1 - p);
				const y = height + 10 - (height + 10 - b.y) * ease;
				ctx!.globalAlpha = colors.light ? 0.35 : 0.8;
				ctx!.fillStyle = b.colors[0]!;
				ctx!.beginPath();
				ctx!.arc(b.x, y, 2, 0, Math.PI * 2);
				ctx!.fill();
				ctx!.globalAlpha *= 0.4;
				ctx!.fillRect(b.x - 0.75, y, 1.5, 28);
				return;
			}
			const t = Math.min(1, (since - b.rise) / burstMs);
			const spread = 1 - Math.pow(1 - Math.min(1, t * 1.6), 3);
			const fall = t * t * b.r * 0.35;
			for (const s of b.sparks) {
				const x = b.x + s.vx * spread;
				const y = b.y + s.vy * spread + fall;
				ctx!.fillStyle = s.color;
				if (colors.light) {
					ctx!.globalAlpha = 0.16 * (1 - t);
					ctx!.beginPath();
					ctx!.arc(x, y, 6 + 10 * spread, 0, Math.PI * 2);
					ctx!.fill();
				} else {
					ctx!.globalAlpha = (1 - t) * (0.75 + 0.25 * Math.random());
					ctx!.beginPath();
					ctx!.arc(x, y, 2, 0, Math.PI * 2);
					ctx!.fill();
				}
			}
			drawWord(b, t);
		}

		function draw(now: number) {
			ctx!.clearRect(0, 0, width, height);
			if (!colors.light) {
				ctx!.fillStyle = colors.fg;
				for (const s of stars) {
					ctx!.globalAlpha = still ? s.a : s.a * (0.75 + 0.25 * Math.sin(now / 900 + s.phase));
					ctx!.fillRect(s.x * width, s.y * height, s.r, s.r);
				}
			}
			for (const b of bursts) drawBurst(b, now);
			ctx!.globalAlpha = 1;
		}

		function tick(now: number) {
			frame = 0;
			if (paused || !visible || document.hidden) return;
			while (lineQueue.length && lineQueue[0]!.at <= now) launch(lineQueue.shift()!.word, now);
			if (!lineQueue.length && now >= next) {
				launch(festivalWords[festival % festivalWords.length]!, now);
				festival++;
				next = now + festivalGap + (Math.random() - 0.5) * 1200;
			}
			bursts = bursts.filter((b) => now - b.launched < b.rise + burstMs);
			draw(now);
			frame = requestAnimationFrame(tick);
		}

		function start() {
			if (still || frame || paused || !visible || document.hidden) return;
			frame = requestAnimationFrame(tick);
		}

		const resizer = new ResizeObserver(resize);
		resizer.observe(canvas);
		const watcher = new IntersectionObserver(([entry]) => {
			visible = entry?.isIntersecting ?? true;
			start();
		});
		watcher.observe(host);
		const scheme = matchMedia('(prefers-color-scheme: light)');
		const recolor = () => {
			colors = palette();
			if (still) draw(performance.now());
		};
		scheme.addEventListener('change', recolor);
		const onVisibility = () => start();
		document.addEventListener('visibilitychange', onVisibility);

		$effect(() => {
			if (lineStart !== null && !still) {
				lineQueue = lineWords.map((w) => ({ at: lineStart + w.at, word: w.word }));
				next = lineStart + 4000 + festivalGap;
			}
		});
		$effect(() => {
			if (!paused) start();
		});

		untrack(() => {
			resize();
			start();
		});
		return () => {
			cancelAnimationFrame(frame);
			resizer.disconnect();
			watcher.disconnect();
			scheme.removeEventListener('change', recolor);
			document.removeEventListener('visibilitychange', onVisibility);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
