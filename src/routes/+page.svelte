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
		.faq-and-apply {
			--application-sky-depth: 16vw;
		}

		.faq-sky {
			--transition-gap: clamp(24rem, 131.6vw, 35rem);
		}

		.faq-sky::before {
			--hill-top: calc(100% - var(--application-sky-depth));
			background:
				radial-gradient(
					ellipse 104% clamp(16rem, 96vw, 29rem) at -51%
						calc(var(--hill-top) - var(--transition-gap) + 2rem),
					var(--color-amber) 67%,
					transparent 100%
				),
				radial-gradient(
					ellipse 100% clamp(26rem, 150vw, 44rem) at -37% calc(var(--hill-top) - 27vw),
					#fde78e 63%,
					transparent 100%
				),
				radial-gradient(ellipse at 96% 0%, var(--color-indigo) 10%, transparent 58%),
				var(--color-blue);
		}
	}
</style>
