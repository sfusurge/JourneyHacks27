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
		--transition-gap: clamp(8rem, 20vw, 19rem);
		padding-bottom: var(--transition-gap);
	}

	.faq-sky::before {
		position: absolute;
		inset: 0 0 calc(-1 * var(--application-sky-depth));
		z-index: -1;
		pointer-events: none;
		/* Anchor the sun to the hill and size its upper reach from the transition gap. */
		--sun-drop: 4vw;
		--sun-radius: calc(var(--transition-gap) + clamp(5rem, 14vw, 10rem) + var(--sun-drop));
		background:
			radial-gradient(
				ellipse 57% var(--sun-radius) at 5%
					calc(100% - var(--application-sky-depth) + var(--sun-drop)),
				var(--color-amber) 48%,
				var(--color-gold) 76%,
				transparent 100%
			),
			radial-gradient(ellipse at 96% 0%, var(--color-indigo) 15%, transparent 74%),
			var(--color-blue);
		content: '';
	}

	@media (width < 48rem) {
		.faq-sky {
			--transition-gap: clamp(9rem, 42vw, 15rem);
		}
	}
</style>
