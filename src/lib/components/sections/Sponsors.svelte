<script lang="ts">
	import glow from '#lib/assets/space/sponsors-glow.webp';
	import topLeftStars from '#lib/assets/space/constellations/sponsors/top-left.svg';
	import topRightStars from '#lib/assets/space/constellations/sponsors/top-right.svg';
	import bottomLeftStars from '#lib/assets/space/constellations/sponsors/bottom-left.svg';
	import bottomRightStars from '#lib/assets/space/constellations/sponsors/bottom-right.svg';
	import devmaxx from '#lib/assets/sponsors/devmaxx.webp';
	import transoft from '#lib/assets/sponsors/transoft-solutions.webp';
	import sfss from '#lib/assets/sponsors/simon-fraser-student-society.webp';
	import githubCampusExperts from '#lib/assets/sponsors/github-campus-experts.webp';
	import amd from '#lib/assets/sponsors/amd.webp';

	/*
	 * Positions are units of Figma frame "Sponsors-FINAL" (1512 wide), measured from y = 1300 in that
	 * frame, where the glow starts. The section ends at y = 2779, where the footer starts.
	 * `x`/`y` are the top left of each logo, and `width`/`height` its box.
	 */
	const sponsors = [
		{ name: 'devmaxx', logo: devmaxx, x: 338, y: 618, width: 204, height: 192 },
		{ name: 'Transoft Solutions', logo: transoft, x: 592, y: 638, width: 254.2, height: 152.4 },
		{
			name: 'Simon Fraser Student Society',
			logo: sfss,
			x: 896.2,
			y: 658,
			width: 324.8,
			height: 112.3
		},
		{
			name: 'GitHub Campus Experts',
			logo: githubCampusExperts,
			x: 421,
			y: 842.4,
			width: 324.8,
			height: 194.9
		},
		{ name: 'AMD', logo: amd, x: 779.2, y: 901.1, width: 324.8, height: 77.9 }
	];

	// The dashed constellations: the centre of each group, its size before turning, and its turn.
	const constellations = [
		{
			name: 'top-left',
			src: topLeftStars,
			x: 317.5,
			y: 423,
			width: 190.9,
			height: 394.1,
			turn: 54.01
		},
		{
			name: 'top-right',
			src: topRightStars,
			x: 1195.2,
			y: 478.7,
			width: 315.5,
			height: 690.3,
			turn: -43.16
		},
		{
			name: 'bottom-left',
			src: bottomLeftStars,
			x: 359.6,
			y: 1051.8,
			width: 332.9,
			height: 498,
			turn: 109.74,
			mirrored: true
		},
		{
			name: 'bottom-right',
			src: bottomRightStars,
			x: 1100.5,
			y: 1182.8,
			width: 205.7,
			height: 570,
			turn: -117.8
		}
	];

	const style = (values: Record<string, number>) =>
		Object.entries(values)
			.map(([key, value]) => `--${key}: ${value}`)
			.join('; ');
</script>

<section id="sponsors" class="sponsors" aria-labelledby="sponsors-heading">
	<div class="stage">
		<img class="glow" src={glow} alt="" aria-hidden="true" loading="lazy" decoding="async" />

		{#each constellations as { name, src, x, y, width, height, turn, mirrored } (name)}
			<img
				class="constellation"
				class:mirrored
				{src}
				alt=""
				aria-hidden="true"
				loading="lazy"
				style="{style({ x, y, width, height })}; --turn: {turn}deg"
			/>
		{/each}

		<h2 id="sponsors-heading">Special Thanks To Sponsors</h2>

		<ul class="logos">
			{#each sponsors as { name, logo, x, y, width, height } (name)}
				<li style={style({ x, y, width, height })}>
					<img src={logo} alt={name} loading="lazy" decoding="async" />
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.sponsors {
		position: relative;
		overflow: clip;
		container-type: inline-size;
		background: var(--color-indigo);
	}

	/* Phones: a 402-wide layout, capped so it does not grow past 1.25px a unit. The glow and the
	   constellations keep the desktop arrangement, scaled by --scale around the glow's middle
	   (x = 744.6 in desktop units), and the logos flow in rows over that middle. */
	.stage {
		--u: min(100cqw / 402, 1.25px);
		--scale: 0.4;
		--left: calc(201 - 744.6 * var(--scale));
		position: relative;
		width: calc(402 * var(--u));
		height: calc(1479 * var(--scale) * var(--u));
		/* The section shows desktop y = 160 to 1370 of the frame: the glow has faded out by then,
		   and the constellations lie between. */
		margin: calc(-160 * var(--scale) * var(--u)) auto calc(-109 * var(--scale) * var(--u));
	}

	.glow,
	.constellation {
		position: absolute;
		display: block;
		max-width: none;
		pointer-events: none;
		user-select: none;
	}

	/* Figma's glow without its grain, drawn at 85% of its size around the middle of its ellipse
	   (744.9, 777). Its edges are the section's indigo, so it needs no transparency. */
	.glow {
		top: calc(102.1 * var(--scale) * var(--u));
		left: calc((var(--left) + 8.9 * var(--scale)) * var(--u));
		width: calc(1485.1 * var(--scale) * var(--u));
		height: calc(1424.3 * var(--scale) * var(--u));
	}

	.constellation {
		top: calc(var(--y) * var(--scale) * var(--u));
		left: calc((var(--left) + var(--x) * var(--scale)) * var(--u));
		width: calc(var(--width) * var(--scale) * var(--u));
		height: calc(var(--height) * var(--scale) * var(--u));
		translate: -50% -50%;
		rotate: var(--turn);
	}

	.constellation.mirrored {
		scale: 1 -1;
	}

	h2 {
		position: absolute;
		/* The heading and logos, about 305 units tall, are centred on the glow's middle at y = 311. */
		top: calc(159 * var(--u));
		left: 50%;
		width: calc(280 * var(--u));
		margin: 0;
		translate: -50% 0;
		color: var(--color-indigo);
		font-family: var(--font-heading);
		font-size: max(1.25rem, calc(24 * var(--u)));
		line-height: 1.2;
		text-align: center;
		text-wrap: balance;
	}

	.logos {
		position: absolute;
		top: calc(241 * var(--u));
		left: 50%;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: calc(12 * var(--u)) calc(16 * var(--u));
		width: calc(360 * var(--u));
		margin: 0;
		padding: 0;
		translate: -50% 0;
		list-style: none;
	}

	.logos li {
		width: calc(var(--width) * 0.42 * var(--u));
		height: calc(var(--height) * 0.42 * var(--u));
	}

	.logos img {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* Desktop: everything at its place in the 1512-wide frame, drawn at three quarters of Figma's
	   size, centred, with the section (1210 units) no taller than the screen. */
	@media (width >= 48rem) {
		.stage {
			--u: min(0.75 * 100cqw / 1512, 100svh / 1210);
			--scale: 1;
			--left: 0;
			width: calc(1512 * var(--u));
			height: calc(1479 * var(--u));
		}

		h2 {
			/* The text box is 536 wide at x = 494, so its centre is x = 762. */
			top: calc(532 * var(--u));
			left: calc(762 * var(--u));
			width: auto;
			font-size: max(1.25rem, calc(42 * var(--u)));
			line-height: calc(52 * var(--u));
			/* Figma sets it on one line; the web build of Gilroy runs a little wider. */
			white-space: nowrap;
		}

		.logos {
			inset: 0;
			display: block;
			width: auto;
			translate: none;
		}

		.logos li {
			position: absolute;
			top: calc(var(--y) * var(--u));
			left: calc(var(--x) * var(--u));
			width: calc(var(--width) * var(--u));
			height: calc(var(--height) * var(--u));
		}
	}
</style>
