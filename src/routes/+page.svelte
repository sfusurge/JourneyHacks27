<script lang="ts">
	import AboutSection from '#lib/components/sections/AboutSection.svelte';
	import grunge from '#lib/assets/space/clouds/about-grunge.webp';
	import grain from '#lib/assets/space/clouds/about-grain.webp';
	import { event } from '#lib/event.ts';
	import Navigation from '#lib/components/sections/Navigation.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import Schedule from '#lib/components/sections/Schedule.svelte';
	import PlanetFaq from '#lib/components/sections/PlanetFaq.svelte';
	import Applications from '#lib/components/sections/Applications.svelte';
	import Sponsors from '#lib/components/sections/Sponsors.svelte';
	import Footer from '#lib/components/sections/Footer.svelte';
	import { onMount } from 'svelte';
	import { watchViewport } from '#lib/viewport.ts';

	onMount(() => {
		if (!location.hash) window.scrollTo(0, 0);
		return watchViewport();
	});
</script>

<svelte:head>
	<title>{event.name} | {event.organizer}</title>
	<meta name="description" content="JourneyHacks 2027, a hackathon by SFU Surge." />
</svelte:head>

<div class="page">
	<Navigation />
	<main>
		<div class="intro-and-schedule" style={`--grunge: url(${grunge}); --grain: url(${grain})`}>
			<div class="desktop-sky" aria-hidden="true">
				<div class="desktop-sky-image"></div>
			</div>
			<div class="intro-scene">
				<Hero />
				<AboutSection />
			</div>
			<Schedule />
		</div>
		<div class="faq-and-apply">
			<div class="faq-sky">
				<PlanetFaq />
			</div>
			<Applications />
		</div>
		<Sponsors />
	</main>
	<Footer />
</div>

<style>
	main {
		--schedule-faq-edge: linear-gradient(90deg, #0758d1, var(--color-indigo) 65%);
		--mobile-schedule-faq-edge: linear-gradient(
			90deg,
			#065ad3 0%,
			#0a48ba 25%,
			#0c359f 50%,
			#0e2488 75%,
			#0f2185 100%
		);
	}

	@media (48rem <= width < 60rem) {
		main {
			--schedule-faq-edge: var(--color-indigo);
		}
	}

	.page {
		--desktop-scene-width: 108rem;
		--scene-vw: 1vw;
		overflow-x: clip;
	}

	@media (width > 108rem) {
		.page {
			--scene-vw: calc(var(--desktop-scene-width) / 100);
		}

		/* Scale the desktop composition as a whole, without adding gutters. */
		.faq-and-apply,
		.page > :global(footer) {
			/* 100vw / 108rem (--desktop-scene-width), from the sizes viewport.ts publishes. */
			zoom: calc(var(--screen-width, 1728) / (108 * var(--rem, 16)));
		}
	}

	.faq-and-apply {
		--application-sky-depth: calc(28 * var(--scene-vw));
		/* Above the footer, so the lower Apply bracket can hang over its matching indigo edge. */
		position: relative;
		z-index: 1;
		isolation: isolate;
	}

	@media (width >= 60rem) {
		.intro-and-schedule:has(> :global(#schedule.desktop-map)) + .faq-and-apply {
			--faq-top-art-display: none;
		}
	}

	.faq-sky {
		position: relative;
		/* Keep the FAQ sprites above the hill instead of moving them with the transition. */
		--transition-gap: clamp(9rem, 25vw, 24rem);
		padding-bottom: var(--transition-gap);
	}

	.faq-sky::before {
		position: absolute;
		inset: 0 0 calc(-1 * var(--application-sky-depth));
		z-index: -1;
		pointer-events: none;
		/* Anchor the sun to the hill and size its upper reach from the transition gap. */
		--hill-top: calc(100% - var(--application-sky-depth));
		--sun-drop: calc(4 * var(--scene-vw));
		--sun-radius: calc(var(--transition-gap) + clamp(7rem, 17vw, 13.5rem) + var(--sun-drop));
		background:
			radial-gradient(
				ellipse 49% clamp(11rem, 19vw, 20rem) at 4% calc(var(--hill-top) - 18 * var(--scene-vw)),
				var(--color-amber) 42%,
				#ffca36 65%,
				transparent 100%
			),
			radial-gradient(
				ellipse 57% var(--sun-radius) at 5% calc(var(--hill-top) + var(--sun-drop)),
				#fde78e 54%,
				transparent 100%
			),
			radial-gradient(ellipse at 96% 0%, var(--color-indigo) 15%, transparent 66%),
			var(--color-blue);
		content: '';
	}

	@media (width >= 60rem) {
		.faq-sky::before {
			/* The overlapping Figma glows extend behind the Apply horizon. */
			background: var(--color-blue) url('../lib/assets/space/faq-desktop-backdrop.webp') center /
				100% 100% no-repeat;
		}
	}

	@media (width < 48rem) {
		.faq-and-apply {
			--application-sky-depth: 16vw;
		}

		.faq-sky {
			--transition-gap: clamp(24rem, 131.6vw, 35rem);
		}

		.faq-sky::before {
			background: var(--color-blue) url('../lib/assets/space/faq-mobile-backdrop.webp') center /
				100% 100% no-repeat;
		}
	}
	.intro-scene {
		--intro-section-background: transparent;
		--about-overflow: visible;
		/* Figma frame 25 starts About 320 units before the end of the 982-tall hero. Short, wide
		   windows keep the same share of the hero's height, so About never reaches its copy. */
		--intro-section-overlap: min(320 / 1512 * 100vw, (982 - 662) / 982 * 100svh);
		position: relative;
		isolation: isolate;
		overflow: clip;
		background: var(--color-blue);
	}

	.desktop-sky {
		display: none;
	}

	.intro-scene::before,
	.intro-scene::after,
	.desktop-sky::before,
	.desktop-sky::after,
	.intro-and-schedule::before,
	.intro-and-schedule::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 10;
		pointer-events: none;
		mix-blend-mode: overlay;
		mask-image: linear-gradient(#000 calc(100% - clamp(2.5rem, 6vw, 6rem)), transparent);
	}

	.intro-scene::before,
	.desktop-sky::before,
	.intro-and-schedule::before {
		background: var(--grunge) repeat 0 0 / 1920px 1280px;
		opacity: 0.2;
	}

	.intro-scene::after,
	.desktop-sky::after,
	.intro-and-schedule::after {
		background: var(--grain) repeat 0 0 / 1517px 853px;
	}

	.intro-and-schedule::before,
	.intro-and-schedule::after {
		display: none;
	}

	@media (width >= 48rem) {
		.intro-and-schedule {
			position: relative;
			isolation: isolate;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			background: var(--schedule-faq-edge);
		}

		.intro-scene {
			background: transparent;
		}

		.intro-scene::before,
		.intro-scene::after {
			display: none;
		}

		.desktop-sky {
			--schedule-sky-height: min(calc(1640 / 1512 * 100vw), 1640px);
			--sky-fade: clamp(8rem, 17vw, 16rem);
			position: absolute;
			grid-area: 1 / 1 / 2 / 2;
			inset: 0;
			z-index: -1;
			display: block;
			background: var(--color-blue);
			pointer-events: none;
		}

		/* Y=1964 in the Figma frame is the start of Schedule. Align it to the section boundary. */
		.desktop-sky-image {
			position: absolute;
			inset: auto 0 calc(-1 * var(--schedule-sky-height));
			height: calc(1964 / 1512 * 100vw + var(--schedule-sky-height));
			background: url('../lib/assets/space/clouds/about-schedule-desktop-atmosphere.webp') center /
				100% 100% no-repeat;
			mask-image: linear-gradient(#000 calc(100% - var(--sky-fade)), transparent);
		}

		.desktop-sky::before,
		.desktop-sky::after {
			inset-block-end: calc(-1 * var(--schedule-sky-height));
			mask-image: linear-gradient(#000 calc(100% - var(--sky-fade)), transparent);
		}
	}

	@media (48rem <= width < 60rem) {
		.intro-and-schedule {
			overflow: clip;
		}
	}

	@media (width < 48rem) {
		.intro-and-schedule {
			--mobile-grain-reach: clamp(6rem, 36vw, 11rem);
			position: relative;
			isolation: isolate;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}

		.intro-and-schedule::before,
		.intro-and-schedule::after {
			grid-area: 1 / 1 / 2 / 2;
			inset-block-end: calc(-1 * var(--mobile-grain-reach));
			display: block;
			mask-image: linear-gradient(
				#000 calc(100% - var(--mobile-grain-reach) - 1.75rem),
				transparent
			);
		}

		.intro-scene::before,
		.intro-scene::after {
			display: none;
		}

		.intro-scene {
			/* Figma overlaps About with Hero: its origin is 287px at a 402px width. */
			--intro-section-overlap: 58.607vw;
		}
	}
</style>
