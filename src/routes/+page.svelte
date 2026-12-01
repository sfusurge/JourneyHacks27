<script lang="ts">
	import { event } from '#lib/event.ts';
	import Navigation from '#lib/components/sections/Navigation.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import Schedule from '#lib/components/sections/Schedule.svelte';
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
		<Schedule />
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
			zoom: tan(atan2(100vw, var(--desktop-scene-width)));
		}
	}

	.faq-and-apply {
		--application-sky-depth: calc(28 * var(--scene-vw));
		isolation: isolate;
	}

	@media (width >= 60rem) {
		:global(#schedule.desktop-map) + .faq-and-apply {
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

	@media (width < 48rem) {
		.faq-and-apply {
			--application-sky-depth: 16vw;
		}

		.faq-sky {
			--transition-gap: clamp(24rem, 131.6vw, 35rem);
		}

		.faq-sky::before {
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
