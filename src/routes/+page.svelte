<script lang="ts">
	import AboutSection from '#lib/components/AboutSection.svelte';
	import { event } from '#lib/event.ts';
	import Navigation from '#lib/components/sections/Navigation.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import PlanetFaq from '#lib/components/PlanetFaq.svelte';
	import grunge from '#lib/assets/space/clouds/about-grunge.webp';
	import grain from '#lib/assets/space/clouds/about-grain.webp';
</script>

<svelte:head>
	<title>{event.name} | {event.organizer}</title>
	<meta name="description" content="JourneyHacks 2027, a hackathon by SFU Surge." />
</svelte:head>

<div class="page">
	<Navigation />
	<main>
		<div class="intro-scene" style={`--grunge: url(${grunge}); --grain: url(${grain})`}>
			<Hero />
			<AboutSection />
		</div>
		<PlanetFaq />
	</main>
</div>

<style>
	.page {
		overflow-x: clip;
	}

	.intro-scene {
		--intro-section-background: transparent;
		--about-overflow: visible;
		position: relative;
		isolation: isolate;
		overflow: clip;
		background: var(--color-blue);
	}

	/* One texture plane keeps section boundaries out of the background artwork. */
	.intro-scene::before,
	.intro-scene::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 10;
		pointer-events: none;
		mix-blend-mode: overlay;
	}

	.intro-scene::before {
		background: var(--grunge) repeat 0 0 / 1920px 1280px;
		opacity: 0.2;
	}

	.intro-scene::after {
		background: var(--grain) repeat 0 0 / 1517px 853px;
	}
</style>
