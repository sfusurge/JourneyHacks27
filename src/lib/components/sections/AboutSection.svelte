<script lang="ts">
	import desktopAtmosphere from '#lib/assets/space/clouds/about-desktop-atmosphere.webp';
	import mobileAtmosphere from '#lib/assets/space/clouds/about-mobile-atmosphere.webp';
	import { onMount } from 'svelte';
	import { cubicBezier, floatSprites, gsap } from '#lib/gsap.ts';
	import { figmaEventDraft } from '#lib/event.ts';
	import largeComet from '#lib/assets/space/comets/about-large-comet.webp';
	import smallComet from '#lib/assets/space/comets/about-small-comet.webp';
	import cometStreak from '#lib/assets/space/comets/about-comet-streak.webp';
	import amberCloud from '#lib/assets/space/clouds/about-amber-cloud.webp';
	import whiteStar from '#lib/assets/space/stars/about-white-star.webp';
	import paleGoldStar from '#lib/assets/space/stars/about-pale-gold-star.webp';
	import amberStar from '#lib/assets/space/stars/about-amber-star.webp';
	import mobileLargeComet from '#lib/assets/space/comets/about-mobile-large-comet.webp';
	import mobileCometStreak from '#lib/assets/space/comets/about-mobile-comet-streak.webp';
	import mobileAmberCloud from '#lib/assets/space/clouds/about-mobile-amber-cloud.webp';
	import leftBrow from '#lib/assets/space/comets/about-left-brow.webp';
	import rightBrow from '#lib/assets/space/comets/about-right-brow.webp';

	// TODO(#2): Confirm the final parallax distances with the designer.
	type Artwork = {
		id: string;
		src: string;
		x: number;
		y: number;
		size: number;
		width: number;
		height: number;
		transform?: string;
		// How far back along its trail a comet waits before it flies in, in Figma frame units.
		flight?: readonly [x: number, y: number];
		// Which of the prototype's two timings the comet flies in with.
		timing?: 'slow' | 'quick';
	};

	// Figma's Flow 1 moves each comet from frame 25 into this pose (frame 27).
	const largeCometFlight = [-590, -390] as const;
	const smallCometFlight = [-690, -442] as const;
	const streakFlight = [-439, -333] as const;
	// The large comet's face sits this far below the top of About in the desktop frame.
	const largeCometFace = 800;
	// Frame 25's prototype flies the large comet in with Figma's Ease out and the small comet and
	// the streak with its Ease in. The durations are slowed from the prototype's 1 s and 0.3 s so
	// the flight reads on a scroll; change them here to retime the comets.
	const flightTimings = {
		slow: { property: '--comet-flight', duration: 1.8, ease: cubicBezier(0, 0, 0.58, 1) },
		quick: { property: '--quick-comet-flight', duration: 1.8, ease: cubicBezier(0, 0, 0.58, 1) }
	} as const;

	let section: HTMLElement;
	const cometLayers = new Set([
		largeComet,
		smallComet,
		cometStreak,
		mobileLargeComet,
		mobileCometStreak,
		leftBrow,
		rightBrow
	]);
	const starLayers = new Set([whiteStar, paleGoldStar, amberStar]);
	const cloudLayers = new Set([amberCloud, mobileAmberCloud]);

	function motionGroup(src: string) {
		if (cometLayers.has(src)) return 'comet';
		if (starLayers.has(src)) return 'star';
		if (cloudLayers.has(src)) return 'cloud';
		return undefined;
	}

	onMount(() => {
		const media = gsap.matchMedia(section);
		media.add(
			{
				desktop: '(min-width: 768px)',
				mobile: '(max-width: 767px)',
				motion: '(prefers-reduced-motion: no-preference)'
			},
			({ conditions }) => {
				if (!conditions?.motion) return;
				const desktop = conditions.desktop;
				const artwork = section.querySelector(desktop ? '.desktop' : '.mobile');
				if (!artwork) return;
				// Re-evaluate travel on refresh so tablet widths and landscape heights stay bounded.
				const distance = () =>
					Math.min(1.2, section.clientWidth / (desktop ? 1512 : 402), window.innerHeight / 600);
				const artworkDistance = () => distance() * 1.35;
				const timeline = gsap.timeline({
					id: 'about-parallax',
					defaults: { ease: 'none', duration: 1, force3D: false },
					scrollTrigger: {
						id: 'about-parallax',
						trigger: section,
						start: 'clamp(top 80%)',
						end: 'clamp(bottom 35%)',
						scrub: true,
						invalidateOnRefresh: true
					}
				});
				// Keep placement matrices on the wrappers; only move the small raster children.
				// Desktop comets fly in on their own below, so only mobile drifts them here.
				for (const [group, travel] of [
					['comet', desktop ? 0 : 28],
					['star', desktop ? -120 : -48],
					['cloud', desktop ? 56 : 28]
				] as const) {
					if (!travel) continue;
					// On desktop, stars and clouds pass their Figma pose halfway through the scroll.
					const start = desktop ? -0.5 : 0;
					timeline.fromTo(
						artwork.querySelectorAll(`[data-motion="${group}"]`),
						{ y: () => travel * artworkDistance() * start },
						{ y: () => travel * artworkDistance() * (start + 1) },
						0
					);
				}

				if (desktop) {
					// Start once the large comet's face reaches the lower part of the screen.
					const landing = () => `top+=${(largeCometFace * section.clientWidth) / 1512} 85%`;
					// Each comet flies in with its own Figma timing. Scrolling back up sends them back
					// along their trails.
					const flying = gsap.timeline({
						scrollTrigger: {
							trigger: section,
							start: landing,
							toggleActions: 'play none none reverse',
							invalidateOnRefresh: true
						}
					});
					for (const { property, duration, ease } of Object.values(flightTimings)) {
						flying.fromTo(artwork, { [property]: 1 }, { [property]: 0, duration, ease }, 0);
					}
					// Once landed, drift down with the page at about the old speed. Moving only down
					// keeps the cropped trails flush with the left edge.
					gsap.fromTo(
						artwork.querySelectorAll('[data-motion="comet"]'),
						{ y: 0 },
						{
							y: () => 120 * artworkDistance(),
							ease: 'none',
							force3D: false,
							scrollTrigger: {
								trigger: section,
								start: landing,
								end: 'clamp(bottom 35%)',
								scrub: true,
								invalidateOnRefresh: true
							}
						}
					);
				}

				floatSprites(section, artwork.querySelectorAll(':has(> [data-motion="star"])'), !desktop);
				const copyTravel = desktop ? 16 : 8;
				timeline.fromTo(
					section.querySelector('.copy'),
					{ y: () => (desktop ? (copyTravel * distance()) / 2 : 0) },
					{ y: () => (-copyTravel * distance()) / (desktop ? 2 : 1) },
					0
				);
			}
		);
		return () => media.revert();
	});

	// Motion artwork retains its original Figma coordinates above the flattened atmosphere.
	const desktopArtwork: Artwork[] = [
		{
			id: '462:489-9',
			src: amberCloud,
			x: 0,
			y: 73,
			size: 500,
			width: 500,
			height: 1141
		},
		{
			id: '462:489-10',
			src: amberCloud,
			x: 0,
			y: -60,
			size: 500,
			width: 500,
			height: 1141
		},
		{
			id: '462:491-11',
			src: cometStreak,
			x: 0,
			y: 429.94,
			size: 469,
			width: 469,
			height: 597,
			flight: streakFlight,
			timing: 'quick'
		},
		{
			id: '462:492-12',
			src: largeComet,
			x: 0,
			y: 0,
			size: 638,
			width: 638,
			height: 857,
			flight: largeCometFlight,
			timing: 'slow'
		},
		{
			id: '462:501-13',
			src: smallComet,
			x: 131.02,
			y: 292,
			size: 561,
			width: 561,
			height: 351,
			flight: smallCometFlight,
			timing: 'quick'
		},

		{
			id: '462:520-15',
			src: whiteStar,
			x: 1371.97,
			y: 611.97,
			size: 84,
			width: 84,
			height: 84
		},
		{
			id: '462:521-16',
			src: paleGoldStar,
			x: 873.61,
			y: 431.18,
			size: 87,
			width: 87,
			height: 86
		},
		{
			id: '462:522-17',
			src: amberStar,
			x: 35.18,
			y: 918.18,
			size: 95,
			width: 95,
			height: 95
		},
		{
			id: '462:715-18',
			src: leftBrow,
			x: 480.99,
			y: 760.02,
			size: 18,
			width: 18,
			height: 12,
			flight: largeCometFlight,
			timing: 'slow'
		},
		{
			id: '462:716-19',
			src: rightBrow,
			x: 530,
			y: 759.52,
			size: 18,
			width: 18,
			height: 12,
			flight: largeCometFlight,
			timing: 'slow'
		}
	];

	const mobileArtwork: Artwork[] = [
		{
			id: '462:3294-4',
			src: mobileAmberCloud,
			x: 0,
			y: 61.81,
			size: 269,
			width: 269,
			height: 347
		},
		{
			id: '462:3294-5',
			src: mobileAmberCloud,
			x: 0,
			y: 21.96,
			size: 269,
			width: 269,
			height: 347
		},
		{
			id: '462:3296-6',
			src: mobileCometStreak,
			x: 0,
			y: 154.96,
			size: 188,
			width: 188,
			height: 215
		},
		{
			id: '462:3297-7',
			src: mobileLargeComet,
			x: 0,
			y: 0,
			size: 248,
			width: 248,
			height: 309
		},
		{
			id: '462:501-8',
			src: smallComet,
			x: 65.4,
			y: 105.24,
			size: 202.1946,
			width: 561,
			height: 351
		},
		{
			id: '462:520-9',
			src: whiteStar,
			x: 356.03,
			y: 350.03,
			size: 25.4932,
			width: 84,
			height: 84
		},
		{
			id: '462:521-10',
			src: paleGoldStar,
			x: 273.84,
			y: 286.92,
			size: 26.4546,
			width: 87,
			height: 86
		},

		{
			id: '462:522-13',
			src: amberStar,
			x: 21.79,
			y: 356.79,
			size: 28.8213,
			width: 95,
			height: 95
		}
	];
</script>

<section bind:this={section} id="about" aria-labelledby="about-heading">
	{#each [{ name: 'desktop', artwork: desktopArtwork }, { name: 'mobile', artwork: mobileArtwork }] as scene (scene.name)}
		<div class="artwork {scene.name}" aria-hidden="true">
			<img
				class="atmosphere"
				src={scene.name === 'desktop' ? desktopAtmosphere : mobileAtmosphere}
				width={scene.name === 'desktop' ? 1512 : 402}
				height={scene.name === 'desktop' ? 2816 : 1015}
				alt=""
				loading="lazy"
				decoding="async"
			/>
			<div class="schedule-sky-edge"></div>
			{#each scene.artwork as layer (layer.id)}
				<div
					class="layer"
					class:flies-in={layer.flight}
					data-timing={layer.timing}
					style={`--x: ${layer.x}; --y: ${layer.y}; --size: ${layer.size}; transform: ${layer.transform ?? 'none'}`}
					style:--flight-x={layer.flight?.[0]}
					style:--flight-y={layer.flight?.[1]}
				>
					<img
						data-motion={motionGroup(layer.src)}
						src={layer.src}
						width={Math.round(layer.width)}
						height={Math.round(layer.height)}
						alt=""
						loading="lazy"
						decoding="async"
					/>
				</div>
			{/each}
		</div>
	{/each}
	<div class="copy">
		<h2 id="about-heading">What is Journey Hacks?</h2>
		<p>{figmaEventDraft.description}</p>
	</div>
</section>

<style>
	section {
		--design-width: 1512;
		position: relative;
		isolation: isolate;
		container-type: inline-size;
		overflow: var(--about-overflow, clip);
		min-height: 86.25vw;
		padding-block: 48.214vw 24.074vw;
		background: var(--intro-section-background, var(--color-blue));
		/* About overlaps the end of the hero, as in Figma. The page sets how far. */
		margin-block-start: calc(-1 * var(--intro-section-overlap, 0px));
		/* Land #about past the empty sky so the comets frame the copy, matching the Figma frame. */
		scroll-margin-top: -15.75vw;
	}

	.artwork {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.mobile {
		display: none;
	}

	.atmosphere {
		position: absolute;
		top: -100cqw;
		left: 0;
		width: 100%;
		height: auto;
		min-height: calc(100% + 100cqw);
	}

	.schedule-sky-edge {
		position: absolute;
		inset: auto 0 0;
		block-size: clamp(6rem, 15vw, 14rem);
		/* Reflect the start of the Schedule sky into the About artwork. */
		transform: scaleY(-1);
		background: var(--color-indigo);
		mask-image: linear-gradient(#000, rgb(0 0 0 / 80%) 25%, rgb(0 0 0 / 15%) 75%, transparent);
	}

	@media (width >= 60rem) {
		.atmosphere,
		.schedule-sky-edge {
			display: none;
		}
	}

	.layer {
		position: absolute;
		transform-origin: 0 0;
		left: calc(var(--x) / var(--design-width) * 100%);
		top: calc(var(--y) / var(--design-width) * 100cqw);
		width: calc(var(--size) / var(--design-width) * 100%);
	}

	/* Each flight runs from 1 (Figma frame 25) to 0 (frame 27, the resting pose). */
	.flies-in {
		--flight: var(--comet-flight, 0);
		translate: calc(var(--flight-x) * var(--flight) / var(--design-width) * 100cqw)
			calc(var(--flight-y) * var(--flight) / var(--design-width) * 100cqw);
	}

	.flies-in[data-timing='quick'] {
		--flight: var(--quick-comet-flight, 0);
	}

	/* Hold the comets back before hydration so they don't jump once the script runs. */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.desktop {
			--comet-flight: 1;
			--quick-comet-flight: 1;
		}
	}

	.layer img {
		display: block;
		width: 100%;
		height: auto;
	}

	.copy {
		position: relative;
		z-index: 1;
		width: 30.729vw;
		margin-left: 60.714%;
	}

	h2 {
		margin: 0 0 1.058vw;
		font-family: var(--font-heading);
		font-size: clamp(1.5rem, 2.778vw, 3.5rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 1.19;
	}

	p {
		margin: 0;
		font-size: clamp(1rem, 1.5873vw, 2rem);
		line-height: 1.21;
	}

	@media (max-width: 767px) {
		section {
			--design-width: 402;
			min-height: 152.49vw;
			padding-block: 102.239vw 16vw;
			scroll-margin-top: 2rem;
		}
		.desktop {
			display: none;
		}
		.mobile {
			display: block;
		}
		.schedule-sky-edge {
			block-size: clamp(3.5rem, 19vw, 5.5rem);
			background:
				url('../../assets/space/constellations/schedule/schedule-mobile-backdrop.webp') center top /
					min(100%, 482px) auto no-repeat,
				var(--mobile-schedule-faq-edge, var(--color-blue));
		}
		.copy {
			width: min(77.115%, 30rem);
			margin-inline: auto;
		}
		h2 {
			margin-bottom: 8px;
			font-size: clamp(1.4rem, 6.965vw, 2.25rem);
			line-height: 1.11;
		}
		p {
			font-size: clamp(1rem, 3.98vw, 1.25rem);
			line-height: 1.19;
		}
	}
</style>
