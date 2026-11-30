<script lang="ts">
	import { event } from '#lib/event.ts';
	import Navigation from '#lib/components/sections/Navigation.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import PlanetFaq from '#lib/components/PlanetFaq.svelte';
	import Applications from '#lib/components/sections/Applications.svelte';
	import Footer from '#lib/components/sections/Footer.svelte';
</script>

<svelte:head>
	<title>{event.name} | {event.organizer}</title>
	<meta name="description" content="JourneyHacks 2027, a hackathon by SFU Surge." />
</svelte:head>

<div class="page">
	<Navigation />
	<main>
		<Hero />
		<div class="faq-and-apply">
			<div class="faq-sky">
				<PlanetFaq />
			</div>
			<Applications />
		</div>
	</main>
	<Footer />
</div>

<style>
	.page {
		overflow-x: clip;
	}

	.faq-and-apply {
		--application-sky-depth: 28vw;
		isolation: isolate;
	}

	.faq-sky {
		position: relative;
		/* Keep the FAQ sprites above the hill instead of moving them with the transition. */
		padding-bottom: clamp(8rem, 20vw, 19rem);
	}

	.faq-sky::before {
		position: absolute;
		inset: 0 0 calc(-1 * var(--application-sky-depth));
		z-index: -1;
		pointer-events: none;
		/* One sun spans the FAQ boundary and continues behind the application horizon. */
		background:
			radial-gradient(
				ellipse at 8% calc(100% - var(--application-sky-depth) - clamp(3rem, 9vw, 8rem)),
				var(--color-amber) 12%,
				var(--color-gold) 27%,
				transparent 64%
			),
			radial-gradient(ellipse at 96% 0%, var(--color-indigo) 15%, transparent 74%),
			var(--color-blue);
		content: '';
	}

	@media (width < 48rem) {
		.faq-sky {
			padding-bottom: clamp(9rem, 42vw, 15rem);
		}
	}
</style>
