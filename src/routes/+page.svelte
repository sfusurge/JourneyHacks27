<script lang="ts">
	import { event } from '#lib/event.ts';
	import Navigation from '#lib/components/sections/Navigation.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import Schedule from '#lib/components/sections/Schedule.svelte';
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
		<Schedule />
		<PlanetFaq />
	</main>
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

	.page {
		overflow-x: clip;
	}
</style>
