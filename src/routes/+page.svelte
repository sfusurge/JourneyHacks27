<script lang="ts">
	import AboutSection from '#lib/components/AboutSection.svelte';
	import { event } from '#lib/event.ts';
	import Navigation from '#lib/components/sections/Navigation.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import PlanetFaq from '#lib/components/PlanetFaq.svelte';
</script>

<svelte:head>
	<title>{event.name} | {event.organizer}</title>
	<meta name="description" content="JourneyHacks 2027, a hackathon by SFU Surge." />
</svelte:head>

<div class="page">
	<Navigation />
	<main>
		<Hero />
		<AboutSection />
		<PlanetFaq />
	</main>
</div>

<style>
	.page {
		overflow-x: clip;
	}
</style>
