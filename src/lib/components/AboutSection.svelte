<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { figmaEventDraft } from '#lib/event.ts';
	import largeComet from '#lib/assets/space/comets/about-large-comet.webp';
	import smallComet from '#lib/assets/space/comets/about-small-comet.webp';
	import cometStreak from '#lib/assets/space/comets/about-comet-streak.webp';
	import creamCloud from '#lib/assets/space/clouds/about-cream-cloud.svg';
	import amberCloud from '#lib/assets/space/clouds/about-amber-cloud.webp';
	import mobileCreamCloud from '#lib/assets/space/clouds/about-mobile-cream-cloud.webp';
	import whiteStar from '#lib/assets/space/stars/about-white-star.webp';
	import paleGoldStar from '#lib/assets/space/stars/about-pale-gold-star.webp';
	import amberStar from '#lib/assets/space/stars/about-amber-star.webp';
	import spaceBackground from '#lib/assets/space/clouds/about-space-background.svg';
	import blueCloud from '#lib/assets/space/clouds/about-blue-cloud.svg';
	import indigoCloud from '#lib/assets/space/clouds/about-indigo-cloud.svg';
	import deepBlueCloud from '#lib/assets/space/clouds/about-deep-blue-cloud.svg';
	import lowerBlueCloud from '#lib/assets/space/clouds/about-lower-blue-cloud.svg';
	import leftBlueCloud from '#lib/assets/space/clouds/about-left-blue-cloud.svg';
	import desktopConstellation from '#lib/assets/space/constellations/about-desktop-constellation.webp';
	import blueSprite from '#lib/assets/sprites/about-blue-sprite.webp';
	import mobileLargeComet from '#lib/assets/space/comets/about-mobile-large-comet.webp';
	import mobileCometStreak from '#lib/assets/space/comets/about-mobile-comet-streak.webp';
	import mobileAmberCloud from '#lib/assets/space/clouds/about-mobile-amber-cloud.webp';
	import mobileBlueCloud from '#lib/assets/space/clouds/about-mobile-blue-cloud.webp';
	import mobileUpperIndigoCloud from '#lib/assets/space/clouds/about-mobile-upper-indigo-cloud.svg';
	import mobileLeftCloud from '#lib/assets/space/clouds/about-mobile-left-cloud.webp';
	import mobileLowerIndigoCloud from '#lib/assets/space/clouds/about-mobile-lower-indigo-cloud.svg';
	import mobileConstellation from '#lib/assets/space/constellations/about-mobile-constellation.webp';
	import mobileBlueSprite from '#lib/assets/sprites/about-mobile-blue-sprite.webp';
	import leftBrow from '#lib/assets/space/comets/about-left-brow.webp';
	import rightBrow from '#lib/assets/space/comets/about-right-brow.webp';
	import grunge from '#lib/assets/space/clouds/about-grunge.webp';
	import grain from '#lib/assets/space/clouds/about-grain.webp';

	type Artwork = {
		id: string;
		src: string;
		x: number;
		y: number;
		size: number;
		width: number;
		height: number;
		travel: number;
		transform?: string;
	};

	let section: HTMLElement;

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger);
		const media = gsap.matchMedia();
		media.add(
			{
				desktop: '(min-width: 768px)',
				mobile: '(max-width: 767px)',
				reduceMotion: '(prefers-reduced-motion: reduce)'
			},
			(context) => {
				if (context.conditions?.reduceMotion) return;
				const desktop = context.conditions?.desktop;
				const timeline = gsap.timeline({
					id: 'about-parallax',
					paused: true,
					defaults: { duration: 1, ease: 'none' }
				});
				const targets = section.querySelectorAll<HTMLImageElement>(
					`.${desktop ? 'desktop' : 'mobile'} [data-travel]`
				);
				for (const target of targets) {
					const travel = Number(target.dataset.travel) * (desktop ? 1 : 0.5);
					if (travel) timeline.fromTo(target, { y: -travel / 2 }, { y: travel / 2 }, 0);
				}
				if (desktop) timeline.fromTo(section.querySelector('.copy'), { y: -6 }, { y: 6 }, 0);
				ScrollTrigger.create({
					id: 'about-parallax',
					trigger: section,
					animation: timeline,
					start: 'top bottom',
					end: 'bottom top',
					scrub: true,
					invalidateOnRefresh: true
				});
			},
			section
		);
		let mounted = true;
		void document.fonts.ready.then(() => {
			if (mounted) ScrollTrigger.refresh();
		});
		return () => {
			mounted = false;
			media.revert();
		};
	});

	// SVG bounds include blur padding; their matrices preserve Figma's off-canvas placement.
	const desktopArtwork: Artwork[] = [
		{
			id: '462:442-0',
			src: spaceBackground,
			x: 2762.8507,
			y: 2591.9395,
			size: 4050.23,
			width: 4050.23,
			height: 3253.15,
			travel: 0,
			transform:
				'matrix(-0.5447329878807068, -0.838609516620636, -0.838609516620636, 0.5447329878807068, 0, 0)'
		},
		{
			id: '462:443-1',
			src: blueCloud,
			x: 1884.2668,
			y: -582.5245,
			size: 1664.71,
			width: 1664.71,
			height: 1563.24,
			travel: 24,
			transform:
				'matrix(0.4258325695991516, 0.9048019647598267, -0.9048019647598267, 0.4258325695991516, 0, 0)'
		},
		{
			id: '462:443-2',
			src: blueCloud,
			x: 1884.2668,
			y: -582.5245,
			size: 1664.71,
			width: 1664.71,
			height: 1563.24,
			travel: 24,
			transform:
				'matrix(0.4258325695991516, 0.9048019647598267, -0.9048019647598267, 0.4258325695991516, 0, 0)'
		},
		{
			id: '462:445-3',
			src: indigoCloud,
			x: 1774.2539,
			y: -617.1564,
			size: 1858.6,
			width: 1858.6,
			height: 2275.02,
			travel: 24,
			transform:
				'matrix(0.4258325695991516, 0.9048019647598267, -0.9048019647598267, 0.4258325695991516, 0, 0)'
		},
		{
			id: '462:446-4',
			src: deepBlueCloud,
			x: 3024.6391,
			y: 685.1556,
			size: 2175.86,
			width: 2175.86,
			height: 2275.02,
			travel: 24,
			transform:
				'matrix(-0.5754609704017639, 0.8178292512893677, -0.8178292512893677, -0.5754609704017639, 0, 0)'
		},
		{
			id: '462:447-5',
			src: lowerBlueCloud,
			x: 3051.6391,
			y: 1192.6184,
			size: 2175.86,
			width: 2175.86,
			height: 2275.02,
			travel: 24,
			transform:
				'matrix(-0.5754609704017639, 0.8178292512893677, -0.8178292512893677, -0.5754609704017639, 0, 0)'
		},
		{
			id: '462:453-6',
			src: leftBlueCloud,
			x: 1679.8665,
			y: 722.2539,
			size: 1649.78,
			width: 1649.78,
			height: 1657.49,
			travel: 24,
			transform:
				'matrix(-0.5754609704017639, 0.8178292512893677, -0.8178292512893677, -0.5754609704017639, 0, 0)'
		},
		{
			id: '462:455-7',
			src: desktopConstellation,
			x: 0,
			y: 114.8,
			size: 1512,
			width: 1512,
			height: 2711,
			travel: 40
		},
		{
			id: '462:488-8',
			src: creamCloud,
			x: 189.3711,
			y: 58.8731,
			size: 1337.0,
			width: 1337.0,
			height: 1753.42,
			travel: 24,
			transform:
				'matrix(0.4258325695991516, 0.9048019647598267, -0.9048019647598267, 0.4258325695991516, 0, 0)'
		},
		{
			id: '462:489-9',
			src: amberCloud,
			x: 0,
			y: 73,
			size: 500,
			width: 500,
			height: 1141,
			travel: 24
		},
		{
			id: '462:489-10',
			src: amberCloud,
			x: 0,
			y: -60,
			size: 500,
			width: 500,
			height: 1141,
			travel: 24
		},
		{
			id: '462:491-11',
			src: cometStreak,
			x: 0,
			y: 429.94,
			size: 469,
			width: 469,
			height: 597,
			travel: 96
		},
		{
			id: '462:492-12',
			src: largeComet,
			x: 0,
			y: 0,
			size: 638,
			width: 638,
			height: 857,
			travel: 80
		},
		{
			id: '462:501-13',
			src: smallComet,
			x: 131.02,
			y: 292,
			size: 561,
			width: 561,
			height: 351,
			travel: 112
		},
		{
			id: '462:512-14',
			src: blueSprite,
			x: 1235,
			y: 1076,
			size: 180,
			width: 180,
			height: 179,
			travel: 40
		},
		{
			id: '462:520-15',
			src: whiteStar,
			x: 1371.97,
			y: 611.97,
			size: 84,
			width: 84,
			height: 84,
			travel: 40
		},
		{
			id: '462:521-16',
			src: paleGoldStar,
			x: 873.61,
			y: 431.18,
			size: 87,
			width: 87,
			height: 86,
			travel: 40
		},
		{
			id: '462:522-17',
			src: amberStar,
			x: 35.18,
			y: 918.18,
			size: 95,
			width: 95,
			height: 95,
			travel: 40
		},
		{
			id: '462:715-18',
			src: leftBrow,
			x: 480.99,
			y: 760.02,
			size: 18,
			width: 18,
			height: 12,
			travel: 80
		},
		{
			id: '462:716-19',
			src: rightBrow,
			x: 530,
			y: 759.52,
			size: 18,
			width: 18,
			height: 12,
			travel: 80
		}
	];

	const mobileArtwork: Artwork[] = [
		{
			id: '465:513-0',
			src: mobileBlueCloud,
			x: 0,
			y: -29.03,
			size: 402,
			width: 402,
			height: 1148,
			travel: 24
		},
		{
			id: '462:3279-1',
			src: mobileConstellation,
			x: 0,
			y: 146,
			size: 402,
			width: 402,
			height: 319,
			travel: 40
		},
		{
			id: '465:516-2',
			src: mobileUpperIndigoCloud,
			x: 776.8021,
			y: 765.9025,
			size: 1261.83,
			width: 1261.83,
			height: 1319.34,
			travel: 24,
			transform:
				'matrix(-0.5754609704017639, 0.8178292512893677, -0.8178292512893677, -0.5754609704017639, 0, 0)'
		},
		{
			id: '462:3293-3',
			src: mobileCreamCloud,
			x: 0,
			y: 130.89,
			size: 257,
			width: 257,
			height: 380,
			travel: 24
		},
		{
			id: '462:3294-4',
			src: mobileAmberCloud,
			x: 0,
			y: 61.81,
			size: 269,
			width: 269,
			height: 347,
			travel: 24
		},
		{
			id: '462:3294-5',
			src: mobileAmberCloud,
			x: 0,
			y: 21.96,
			size: 269,
			width: 269,
			height: 347,
			travel: 24
		},
		{
			id: '462:3296-6',
			src: mobileCometStreak,
			x: 0,
			y: 154.96,
			size: 188,
			width: 188,
			height: 215,
			travel: 96
		},
		{
			id: '462:3297-7',
			src: mobileLargeComet,
			x: 0,
			y: 0,
			size: 248,
			width: 248,
			height: 309,
			travel: 80
		},
		{
			id: '462:501-8',
			src: smallComet,
			x: 65.4,
			y: 105.24,
			size: 202.1946,
			width: 561,
			height: 351,
			travel: 112
		},
		{
			id: '462:520-9',
			src: whiteStar,
			x: 356.03,
			y: 350.03,
			size: 25.4932,
			width: 84,
			height: 84,
			travel: 40
		},
		{
			id: '462:521-10',
			src: paleGoldStar,
			x: 273.84,
			y: 286.92,
			size: 26.4546,
			width: 87,
			height: 86,
			travel: 40
		},
		{
			id: '465:517-11',
			src: mobileLeftCloud,
			x: 0,
			y: 355.4,
			size: 122,
			width: 122,
			height: 582,
			travel: 24
		},
		{
			id: '462:3317-12',
			src: mobileBlueSprite,
			x: 319,
			y: 522,
			size: 55,
			width: 55,
			height: 55,
			travel: 40
		},
		{
			id: '462:522-13',
			src: amberStar,
			x: 21.79,
			y: 356.79,
			size: 28.8213,
			width: 95,
			height: 95,
			travel: 40
		},
		{
			id: '465:514-14',
			src: mobileLowerIndigoCloud,
			x: 1223.8021,
			y: 1013.9025,
			size: 1261.83,
			width: 1261.83,
			height: 1319.34,
			travel: 24,
			transform:
				'matrix(-0.5754609704017639, 0.8178292512893677, -0.8178292512893677, -0.5754609704017639, 0, 0)'
		}
	];
</script>

<section bind:this={section} id="about" aria-labelledby="about-heading">
	{#each [{ name: 'desktop', artwork: desktopArtwork }, { name: 'mobile', artwork: mobileArtwork }] as scene (scene.name)}
		<div class="artwork {scene.name}" aria-hidden="true">
			{#each scene.artwork as layer (layer.id)}
				<div
					class="layer"
					style={`--x: ${layer.x}; --y: ${layer.y}; --size: ${layer.size}; transform: ${layer.transform ?? 'none'}`}
				>
					<img
						src={layer.src}
						width={Math.round(layer.width)}
						height={Math.round(layer.height)}
						alt=""
						loading="lazy"
						decoding="async"
						data-travel={layer.travel}
					/>
				</div>
			{/each}
		</div>
	{/each}
	<div class="copy">
		<h2 id="about-heading">What is Journey Hacks?</h2>
		<p>{figmaEventDraft.description}</p>
	</div>
	<div class="texture grunge" style:background-image={`url(${grunge})`} aria-hidden="true"></div>
	<div class="texture grain" style:background-image={`url(${grain})`} aria-hidden="true"></div>
</section>

<style>
	section {
		--design-width: 1512;
		position: relative;
		isolation: isolate;
		container-type: inline-size;
		overflow: clip;
		min-height: 86.25vw;
		padding-block: 48.214vw 24.074vw;
		background: var(--color-blue);
		scroll-margin-top: 2rem;
	}

	.artwork {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.mobile {
		display: none;
	}

	.layer {
		position: absolute;
		transform-origin: 0 0;
		left: calc(var(--x) / var(--design-width) * 100%);
		top: calc(var(--y) / var(--design-width) * 100cqw);
		width: calc(var(--size) / var(--design-width) * 100%);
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

	.grain {
		background-size: 1517px 853px;
	}

	.texture {
		position: absolute;
		inset: 0;
		z-index: 2;
		pointer-events: none;
		mix-blend-mode: overlay;
		background-repeat: repeat;
	}

	.grunge {
		background-size: 1920px 1280px;
		opacity: 0.2;
	}

	@media (max-width: 767px) {
		section {
			--design-width: 402;
			min-height: 152.49vw;
			padding-block: 102.239vw 16vw;
		}
		.desktop {
			display: none;
		}
		.mobile {
			display: block;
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
