<script lang="ts">
	import { floatSprites, gsap } from '#lib/gsap.ts';
	import { onMount } from 'svelte';
	import leftConstellation from '#lib/assets/space/constellations/faq-left-constellation.svg';
	import desktopConstellation from '#lib/assets/space/constellations/faq-desktop-left.svg';
	import upperDesktopConstellation from '#lib/assets/space/constellations/schedule/desktop-faq-constellation.svg';
	import mobileConstellation from '#lib/assets/space/constellations/faq-mobile-left.svg';
	import orbit from '#lib/assets/space/orbits/tilted-dashed-faq-orbit.svg';
	import desktopOrbit from '#lib/assets/space/orbits/faq-desktop-orbit.svg';
	import mobileOrbit from '#lib/assets/space/orbits/faq-mobile-orbit.svg';
	import bluePlanet from '#lib/assets/space/planets/blue-rimmed-planet.webp';
	import goldPlanet from '#lib/assets/space/planets/gold-rimmed-planet.webp';
	import orangePlanet from '#lib/assets/space/planets/orange-rimmed-planet.webp';
	import mobileGoldPlanet from '#lib/assets/space/planets/faq-mobile-gold.svg';
	import smallBluePlanet from '#lib/assets/space/planets/small-white-to-blue-planet.webp';
	import desktopSmallBluePlanet from '#lib/assets/space/planets/faq-small-blue.svg';
	import smallOrangePlanet from '#lib/assets/space/planets/small-white-to-orange-planet.webp';
	import mobileMoonBlue from '#lib/assets/space/planets/faq-mobile-moon-blue.svg';
	import mobileMoonBlueRim from '#lib/assets/space/planets/faq-mobile-moon-blue-rim.svg';
	import mobileMoonGold from '#lib/assets/space/planets/faq-mobile-moon-gold.svg';
	import mobileMoonOrange from '#lib/assets/space/planets/faq-mobile-moon-orange.svg';
	import outlineStar from '#lib/assets/space/stars/blue-outline-star.svg';
	import mobileOutlineStar from '#lib/assets/space/stars/faq-mobile-outline-star.svg';
	import largeStar from '#lib/assets/space/stars/large-translucent-star.svg';
	import smallStar from '#lib/assets/space/stars/small-translucent-star.svg';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import blueGoldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import cornerSprite from '#lib/assets/sprites/iridescent-angle-sprite.svg';
	import desktopCrescent from '#lib/assets/sprites/faq-desktop-crescent.svg';
	import mobileCrescent from '#lib/assets/sprites/faq-mobile-crescent.svg';
	import mobileRibbon from '#lib/assets/sprites/faq-mobile-ribbon.svg';
	import orangeChevron from '#lib/assets/sprites/orange-white-chevron-sprite.svg';
	import mobileChevron from '#lib/assets/sprites/faq-mobile-chevron.svg';
	import orangeZigzag from '#lib/assets/sprites/orange-white-zigzag-sprite.svg';
	import mobileZigzag from '#lib/assets/sprites/zigzag-mobile.webp';
	import { faqItems } from '#lib/faq.ts';

	const planetSlots = [
		{ name: 'gold', image: goldPlanet, x: 1184.5, y: 366.5, diameter: 243 },
		{ name: 'blue', image: bluePlanet, x: 507, y: 407, diameter: 274 },
		{ name: 'orange', image: orangePlanet, x: 927, y: 604, diameter: 308 }
	] as const;
	const planetImages: HTMLImageElement[] = [];
	let featuredIndex = $state(0);
	let expandedIndex = $state<number | null>(null);
	let announcement = $state('');
	let animatePlanet: ((index: number, direction: number, xPercent?: number) => void) | undefined;
	let section: HTMLElement;

	onMount(() => {
		const motion = gsap.matchMedia(section);

		motion.add(
			{
				motion: '(prefers-reduced-motion: no-preference)',
				compact: '(width < 48rem)',
				// Re-run at the desktop breakpoint, where some sprites gain or lose a CSS translate.
				wide: '(width >= 60rem)'
			},
			({ conditions }) => {
				if (!conditions?.motion) return;
				const tweenOptions = { duration: 0.42, ease: 'power2.out' };
				const artworkTweens = planetImages.map((image) => ({
					rotate: gsap.quickTo(image, 'rotation', tweenOptions),
					shift: gsap.quickTo(image, 'xPercent', tweenOptions)
				}));

				animatePlanet = (index, direction, xPercent = direction * 7) => {
					const { rotate, shift } = artworkTweens[index];
					rotate(0, direction * 24);
					shift(0, xPercent);
				};

				const distance = () =>
					Math.min(
						1.2,
						section.clientWidth / (conditions.compact ? 402 : 1512),
						window.innerHeight / 600
					);
				const travel = (desktop: number, mobile: number) => () =>
					(conditions.compact ? mobile : desktop) * distance();

				gsap
					.timeline({
						defaults: { ease: 'none' },
						scrollTrigger: {
							trigger: section,
							start: 'top bottom',
							end: 'bottom top',
							scrub: true,
							invalidateOnRefresh: true
						}
					})
					.fromTo('.section-art', { y: travel(-120, -40) }, { y: travel(120, 40) }, 0)
					.fromTo('.scene', { y: travel(110, 36) }, { y: travel(-110, -36) }, 0)
					.fromTo('.orbit-art', { y: travel(-60, -20) }, { y: travel(60, 20) }, 0)
					.fromTo('header', { y: travel(24, 8) }, { y: travel(-24, -8) }, 0);

				const sprites = section.querySelectorAll<HTMLElement>(
					'.star-top, .outline-star, .sprite-blue, .sprite-blue-gold, .desktop-crescent, .sprite-crescent, .sprite-corner, .chevron-top, .chevron-bottom, .zigzag-bottom, .desktop-moon, .mobile-moon'
				);
				floatSprites(
					section,
					[...sprites].filter((sprite) => getComputedStyle(sprite).translate === 'none'),
					conditions.compact ?? false
				);
				return () => {
					animatePlanet = undefined;
				};
			}
		);

		return () => motion.revert();
	});

	function toggleAnswer(index: number) {
		const previousIndex = expandedIndex;
		featuredIndex = index;
		expandedIndex = previousIndex === index ? null : index;

		if (previousIndex !== null) animatePlanet?.(previousIndex, 1);
		if (expandedIndex !== null) animatePlanet?.(expandedIndex, -1);
	}

	function changeQuestion(direction: number) {
		featuredIndex = (featuredIndex + direction + planetSlots.length) % planetSlots.length;
		expandedIndex = null;
		announcement = faqItems[planetSlots[featuredIndex].name].question;
		animatePlanet?.(featuredIndex, direction, 0);
	}
</script>

<section id="faq" aria-labelledby="faq-heading" bind:this={section}>
	<div class="section-art" aria-hidden="true">
		<img class="desktop-upper-constellation" src={upperDesktopConstellation} alt="" />
		<img class="desktop-constellation" src={desktopConstellation} alt="" />
		<img class="mobile-constellation" src={mobileConstellation} alt="" loading="lazy" />
		<div class="constellation constellation-left">
			<img class="constellation-lines" src={leftConstellation} alt="" />
			<img class="constellation-star star-left" src={largeStar} alt="" />
			<img class="constellation-star star-middle" src={largeStar} alt="" />
		</div>
		<img class="star-top" src={smallStar} alt="" />
		<picture>
			<source media="(width < 48rem)" srcset={mobileOutlineStar} />
			<img class="outline-star" src={outlineStar} alt="" />
		</picture>
		<img class="sprite-blue" src={blueSprite} alt="" />
		<img class="sprite-blue-gold" src={blueGoldSprite} alt="" />
		<img class="desktop-crescent" src={desktopCrescent} alt="" />
		<img class="sprite-crescent" src={mobileCrescent} alt="" loading="lazy" />
		<picture>
			<source media="(width < 48rem)" srcset={mobileRibbon} />
			<img class="sprite-corner" src={cornerSprite} alt="" />
		</picture>
		<picture>
			<source media="(width < 48rem)" srcset={mobileChevron} />
			<img class="chevron-top" src={orangeChevron} alt="" />
		</picture>
		<img class="chevron-bottom" src={orangeChevron} alt="" />
		<picture>
			<source media="(width < 48rem)" srcset={mobileZigzag} />
			<img class="zigzag-bottom" src={orangeZigzag} alt="" />
		</picture>
	</div>

	<header>
		<h2 id="faq-heading">Frequently Asked Questions</h2>
		<p>Still confused? Take a gander at the all-knowing planet.</p>
	</header>

	<div class="scene">
		<div class="orbit-art" aria-hidden="true">
			<img class="desktop-orbit" src={desktopOrbit} alt="" />
			<img class="desktop-moon desktop-moon-orange" src={smallOrangePlanet} alt="" />
			<img class="desktop-moon desktop-moon-blue" src={desktopSmallBluePlanet} alt="" />
			<div class="orbit-track">
				<img class="small-planet-orange" src={smallOrangePlanet} alt="" />
				<img class="orbit" src={orbit} alt="" />
			</div>
			<img class="small-planet small-planet-blue" src={smallBluePlanet} alt="" />
			<img class="mobile-orbit" src={mobileOrbit} alt="" loading="lazy" />
			<img class="mobile-moon moon-blue" src={mobileMoonBlue} alt="" loading="lazy" />
			<img class="mobile-moon moon-blue-rim" src={mobileMoonBlueRim} alt="" loading="lazy" />
			<img class="mobile-moon moon-gold" src={mobileMoonGold} alt="" loading="lazy" />
			<img class="mobile-moon moon-orange" src={mobileMoonOrange} alt="" loading="lazy" />
		</div>

		{#each planetSlots as slot, index (slot.name)}
			{@const item = faqItems[slot.name]}
			<div
				class="planet-card"
				data-planet={slot.name}
				style:--planet-x={slot.x}
				style:--planet-y={slot.y}
				style:--planet-diameter={slot.diameter}
				class:featured={index === featuredIndex}
				class:expanded={index === expandedIndex}
			>
				<div class="planet-art" aria-hidden="true">
					<picture>
						{#if slot.name === 'gold'}
							<source media="(width < 48rem)" srcset={mobileGoldPlanet} />
						{/if}
						<img bind:this={planetImages[index]} src={slot.image} alt="" />
					</picture>
				</div>
				<button
					class="question"
					type="button"
					aria-expanded={index === expandedIndex}
					id={`faq-question-${slot.name}`}
					aria-controls={`faq-answer-${slot.name}`}
					onclick={() => toggleAnswer(index)}
				>
					<span class="question-label" aria-hidden="true">
						<span class="label-open">Question →</span>
						<span class="label-close">Close ×</span>
					</span>
					<span class="question-title">{item.question}</span>
				</button>
				<div class="answer" id={`faq-answer-${slot.name}`} inert={index !== expandedIndex}>
					<div class="answer-clip">
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users need to focus and scroll long answers.) -->
						<div
							class="answer-content"
							role="region"
							aria-labelledby={`faq-question-${slot.name}`}
							tabindex="0"
						>
							<div class="answer-copy">
								{#if 'checklist' in item}
									<p>We recommend bringing</p>
									<ul>
										{#each item.checklist as entry (entry)}
											<li>{entry}</li>
										{/each}
									</ul>
								{/if}
								<p>{item.answer}</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<div class="question-navigation" role="group" aria-label="Browse FAQ questions">
		<button type="button" onclick={() => changeQuestion(-1)}>
			<span aria-hidden="true">‹</span> Previous
		</button>
		<p class="visually-hidden" role="status">{announcement}</p>
		<button type="button" onclick={() => changeQuestion(1)}>
			Next <span aria-hidden="true">›</span>
		</button>
	</div>
</section>

<style>
	section {
		position: relative;
		padding-block: clamp(3rem, 7vw, 6rem) clamp(3rem, 6vw, 5rem);
	}

	header {
		position: relative;
		z-index: 1;
		margin-inline: auto;
		padding-inline: 1rem;
		text-align: center;
	}

	h2 {
		margin: 0;
		font-family: var(--font-heading);
		font-size: clamp(1.65rem, 4vw, 3.25rem);
		line-height: 1.1;
	}

	header p {
		max-width: 36ch;
		margin: 0.65rem auto 0;
		font-size: clamp(0.95rem, 2.2vw, 1.2rem);
		text-wrap: balance;
	}

	.scene {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		grid-template-rows: repeat(12, minmax(0, 1fr));
		width: min(100% - 2rem, 75rem);
		min-height: clamp(27rem, 46vw, 38rem);
		margin: clamp(-2.5rem, calc(1rem - 4vw), -1rem) auto 0;
	}

	.orbit-art {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.orbit-art img,
	.section-art img {
		position: absolute;
	}

	.orbit-track {
		position: absolute;
		inset: 58.5% 0 auto;
		aspect-ratio: 1436 / 247;
		transform: translateY(-50%);
	}

	.orbit {
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.small-planet {
		width: clamp(1.5rem, 5vw, 4rem);
	}

	.small-planet-orange {
		/* Center on the lower arc in the orbit image. */
		inset: 95% auto auto 7%;
		width: clamp(1.15rem, 3vw, 2.75rem);
		transform: translate(-50%, -50%);
	}

	.small-planet-blue {
		inset: 67% auto auto 25%;
	}

	.desktop-upper-constellation,
	.desktop-crescent,
	.desktop-orbit,
	.desktop-constellation,
	.mobile-constellation,
	.mobile-orbit,
	.mobile-moon,
	.desktop-moon {
		display: none;
	}

	.section-art {
		position: absolute;
		inset: 0;
		width: min(100%, 90rem);
		margin-inline: auto;
		pointer-events: none;
	}

	.constellation {
		position: absolute;
	}

	.constellation-left {
		inset: max(5%, calc(5.5rem - 4vw)) auto auto 0;
		width: 50%;
		aspect-ratio: 720 / 520;
	}

	.constellation-lines {
		inset: 0;
		width: 100%;
	}

	.constellation-star {
		transform: translate(-50%, -50%);
	}

	.star-left {
		inset: 7.7% auto auto 6.7%;
		width: 10%;
	}

	.star-middle {
		inset: 42% auto auto 92.9%;
		width: 8%;
	}

	.star-top {
		inset: -2% 26% auto auto;
		width: clamp(1rem, 3.2%, 2.9rem);
	}

	.outline-star {
		inset: auto auto 8% 5%;
		width: clamp(2.5rem, 6%, 5.5rem);
	}

	.sprite-blue {
		inset: 10% auto auto 15%;
		width: clamp(3rem, 8%, 7rem);
	}

	.sprite-blue-gold {
		inset: auto 13% 12% auto;
		width: clamp(3.5rem, 8%, 7rem);
		transform: rotate(-12deg);
	}

	.sprite-crescent {
		display: none;
	}

	.sprite-corner {
		inset: auto auto -4% 5%;
		width: clamp(5.5rem, 11%, 10rem);
	}

	.chevron-top {
		width: clamp(4.25rem, 9%, 8.2rem);
	}

	.chevron-top {
		inset: 8% 6% auto auto;
	}

	.chevron-bottom {
		display: none;
	}

	.zigzag-bottom {
		inset: auto 5% -8% auto;
		width: clamp(4.25rem, 9%, 8.2rem);
	}

	@media (width >= 60rem) {
		section::before {
			position: absolute;
			inset: 0 0 auto;
			z-index: -1;
			block-size: clamp(8rem, 22vw, 19rem);
			background: var(--schedule-faq-edge, transparent);
			mask-image: linear-gradient(#000, transparent);
			pointer-events: none;
			content: '';
		}

		.chevron-top,
		.star-top {
			display: var(--faq-top-art-display, block);
		}
	}

	.planet-card {
		--planet-size: clamp(13rem, 26vw, 20rem);
		--planet-motion-duration: 420ms;
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		width: var(--planet-size);
		min-height: var(--planet-size);
		place-self: center;
		padding: 1.5rem 2.15rem;
		color: var(--color-space);
		text-align: center;
	}

	@media (48rem <= width < 60rem) {
		.outline-star,
		.sprite-corner,
		.sprite-blue-gold {
			translate: 0 calc(clamp(2rem, 5vw, 4rem) + 1rem);
		}
	}

	@media (width >= 48rem) {
		.zigzag-bottom {
			translate: 0 calc(clamp(2rem, 5vw, 4rem) + 1rem);
		}

		.planet-card[data-planet='gold'] {
			grid-area: 3 / 3 / 9 / 4;
			inset-inline-start: -14%;
		}

		.planet-card[data-planet='blue'] {
			grid-area: 2 / 1 / 11 / 2;
			inset-inline-start: 46%;
		}

		.planet-card[data-planet='orange'] {
			grid-area: 5 / 2 / 13 / 3;
			inset-inline-start: 33%;
		}
	}

	.planet-card.expanded {
		z-index: 1;
	}

	.planet-art {
		position: absolute;
		inset: 50% auto auto 50%;
		width: var(--planet-size);
		transform: translate(-50%, -50%) scale(0.72);
		transition: transform var(--planet-motion-duration) ease-out;
		pointer-events: none;
	}

	.expanded .planet-art {
		transform: translate(-50%, -50%);
	}

	.planet-art img {
		display: block;
		width: 100%;
	}

	.question {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.25rem;
		width: min(100%, calc(var(--planet-size) * 0.52));
		padding: 0.25rem;
		border: 0;
		border-radius: 0.3rem;
		background: transparent;
		color: inherit;
		font: 700 clamp(0.95rem, 1.7vw, 1.3rem) / 1.15 var(--font-heading);
		overflow-wrap: anywhere;
		cursor: pointer;
	}

	.question:focus-visible {
		outline-color: var(--color-space);
	}

	.question-label {
		display: grid;
		padding: 0.3rem 0.45rem;
		border-radius: 0.2rem;
		background: var(--color-gold);
		font-size: 0.8em;
	}

	.question-label span {
		grid-area: 1 / 1;
		transition:
			opacity 160ms ease,
			transform 220ms ease;
	}

	.label-close {
		opacity: 0;
		transform: translateY(0.2rem);
	}

	.expanded .label-open {
		opacity: 0;
		transform: translateY(-0.2rem);
	}

	.expanded .label-close {
		opacity: 1;
		transform: translateY(0);
	}

	.answer {
		position: relative;
		display: grid;
		grid-template-rows: 0fr;
		width: min(100%, calc(var(--planet-size) * 0.64));
		visibility: hidden;
		transition:
			grid-template-rows 260ms ease 45ms,
			visibility 0s linear 305ms;
	}

	.expanded .answer {
		grid-template-rows: 1fr;
		visibility: visible;
		transition:
			grid-template-rows 320ms ease,
			visibility 0s;
	}

	.answer-clip {
		min-height: 0;
		overflow: hidden;
	}

	.answer-content:focus-visible {
		outline-offset: -2px;
	}

	@media (width >= 48rem) {
		.answer-content {
			max-height: calc(var(--planet-size) * 0.42);
			overflow-y: hidden;
			scrollbar-gutter: stable both-edges;
			scrollbar-width: thin;
		}

		.expanded .answer-content {
			overflow-y: auto;
		}

		.answer-content:focus-visible {
			outline-color: var(--color-space);
		}
	}

	@media (width >= 48rem) and (prefers-reduced-motion: no-preference) {
		.expanded .answer-content {
			transition: overflow-y 0s var(--planet-motion-duration) allow-discrete;
		}
	}

	.answer-copy {
		margin: 0.45rem 0 0;
		font-size: clamp(0.875rem, 1.4vw, 1rem);
		line-height: 1.3;
		overflow-wrap: anywhere;
		opacity: 0;
		transform: translateY(0.3rem);
		transition:
			opacity 140ms ease,
			transform 200ms ease;
	}

	.expanded .answer-copy {
		opacity: 1;
		transform: translateY(0);
		transition-delay: 90ms;
	}

	.answer-copy p {
		margin: 0;
	}

	.answer-copy ul {
		margin: 0.45em 0 0.65em;
		padding-inline-start: 1.25em;
		text-align: start;
	}

	.question-navigation {
		display: none;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (width < 48rem) {
		section {
			--mobile-faq-unit: min(calc(100vw / 402), calc(34rem / 402));
			isolation: isolate;
			min-height: calc(614 * var(--mobile-faq-unit));
			padding-block: calc(67 * var(--mobile-faq-unit)) calc(232 * var(--mobile-faq-unit));
		}

		section::before {
			position: absolute;
			inset: 0 0 auto;
			z-index: -1;
			height: calc(48 * var(--mobile-faq-unit));
			background: var(--mobile-schedule-faq-edge, transparent);
			mask-image: linear-gradient(#000, transparent);
			pointer-events: none;
			content: '';
		}

		header {
			width: calc(370 * var(--mobile-faq-unit));
			padding-inline: 0;
		}

		h2 {
			font-size: calc(28 * var(--mobile-faq-unit));
			letter-spacing: -0.05em;
			line-height: calc(32 * var(--mobile-faq-unit));
		}

		header p {
			max-width: calc(264 * var(--mobile-faq-unit));
			margin-top: calc(8 * var(--mobile-faq-unit));
			font-family: var(--font-heading);
			font-size: max(0.875rem, calc(16 * var(--mobile-faq-unit)));
			font-weight: 700;
			line-height: max(1.125rem, calc(20 * var(--mobile-faq-unit)));
		}

		.scene {
			--orbit-stage: calc(185 * var(--mobile-faq-unit));
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto;
			width: min(100%, 34rem);
			min-height: var(--orbit-stage);
			margin-top: 0;
		}

		.orbit-art {
			height: var(--orbit-stage);
		}

		.constellation-left,
		.orbit-track,
		.small-planet-blue {
			display: none;
		}

		.mobile-orbit,
		.mobile-moon {
			display: block;
		}

		.mobile-orbit {
			inset: calc(128 * var(--mobile-faq-unit)) auto auto 50.66%;
			width: 102.9%;
			transform: translate(-50%, -50%) rotate(-6.15deg);
		}

		.mobile-moon {
			inset: calc(var(--moon-y) * var(--mobile-faq-unit)) auto auto
				calc(var(--moon-x) * var(--mobile-faq-unit));
			width: calc(var(--moon-width) * var(--mobile-faq-unit));
			transform: translate(-50%, -50%);
		}

		.moon-blue {
			--moon-x: 125;
			--moon-y: 105;
			--moon-width: 39.5;
		}

		.moon-blue-rim {
			--moon-x: 106.5;
			--moon-y: 160.5;
			--moon-width: 42.6;
		}

		.moon-gold {
			--moon-x: 29.5;
			--moon-y: 160.5;
			--moon-width: 23.1;
		}

		.moon-orange {
			--moon-x: 224.3;
			--moon-y: 154.3;
			--moon-width: 44.2;
		}

		.section-art {
			width: min(100%, 34rem);
		}

		.mobile-constellation {
			inset: calc(211 * var(--mobile-faq-unit)) auto auto calc(33.7 * var(--mobile-faq-unit));
			display: block;
			width: calc(379.5 * var(--mobile-faq-unit));
			transform: translate(-50%, -50%) rotate(-18.5deg);
		}

		.star-top {
			display: none;
		}

		.outline-star {
			inset: auto auto calc(142 * var(--mobile-faq-unit)) calc(51.8 * var(--mobile-faq-unit));
			width: calc(83.9 * var(--mobile-faq-unit));
			transform: translate(-50%, 50%) rotate(-104.97deg);
		}

		.sprite-blue {
			inset: calc(127 * var(--mobile-faq-unit)) auto auto calc(61 * var(--mobile-faq-unit));
			width: calc(41 * var(--mobile-faq-unit));
			transform: translate(-50%, -50%);
		}

		.sprite-blue-gold {
			inset: auto auto calc(93 * var(--mobile-faq-unit)) calc(301 * var(--mobile-faq-unit));
			width: calc(59 * var(--mobile-faq-unit));
			transform: translate(-50%, 50%);
		}

		.sprite-crescent {
			inset: calc(30 * var(--mobile-faq-unit)) auto auto calc(29.5 * var(--mobile-faq-unit));
			display: block;
			width: calc(35.4 * var(--mobile-faq-unit));
			transform: translate(-50%, -50%) rotate(148.93deg);
		}

		.sprite-corner {
			inset: auto auto calc(58 * var(--mobile-faq-unit)) calc(74.7 * var(--mobile-faq-unit));
			width: calc(144.9 * var(--mobile-faq-unit));
			transform: translate(-50%, 50%) rotate(18.14deg);
		}

		.chevron-top {
			inset: calc(126.4 * var(--mobile-faq-unit)) auto auto calc(365.1 * var(--mobile-faq-unit));
			width: calc(47.4 * var(--mobile-faq-unit));
			transform: translate(-50%, -50%) rotate(-17.8deg);
		}

		.zigzag-bottom {
			inset: auto 6% calc(-1 * clamp(15rem, 70vw, 21.5rem)) auto;
			width: clamp(4.5rem, 23.7%, 7.5rem);
		}

		.planet-card {
			--planet-size: calc(127.7 * var(--mobile-faq-unit));
			--featured-planet-offset: calc(21 * var(--mobile-faq-unit));
			display: none;
			align-content: start;
			justify-items: end;
			width: 100%;
			min-height: var(--orbit-stage);
			padding: 0 calc(23.2 * var(--mobile-faq-unit)) 0.5rem;
		}

		.planet-card.featured {
			display: grid;
			grid-area: 1 / 1;
		}

		.planet-art {
			inset: var(--featured-planet-offset) calc(23.2 * var(--mobile-faq-unit)) auto auto;
			transform: scale(1);
		}

		.expanded .planet-art {
			transform: scale(calc(1 / 0.93));
		}

		.question {
			inset-block-start: var(--featured-planet-offset);
			align-content: center;
			gap: calc(4 * var(--mobile-faq-unit));
			width: var(--planet-size);
			min-height: var(--planet-size);
			padding-inline: calc(14 * var(--mobile-faq-unit));
			border-radius: 50%;
			font-size: max(0.875rem, calc(16 * var(--mobile-faq-unit)));
			letter-spacing: -0.05em;
		}

		.question-label {
			padding: calc(3.4 * var(--mobile-faq-unit)) calc(5.2 * var(--mobile-faq-unit));
			border-radius: calc(2.3 * var(--mobile-faq-unit));
			background: #f9bd03;
			font-size: inherit;
			letter-spacing: normal;
			white-space: nowrap;
		}

		.question:focus-visible {
			outline-color: var(--color-gold);
		}

		.answer {
			justify-self: center;
			width: min(100%, 34ch);
		}

		.answer-copy {
			margin-top: max(0.75rem, calc(var(--orbit-stage) - var(--planet-size)));
			padding: 0.75rem 1rem;
			border-radius: 0.65rem;
			background: var(--color-space);
			color: var(--color-white);
			line-height: 1.5;
		}

		.question-navigation {
			display: flex;
			justify-content: center;
			gap: 0.5rem;
			margin-top: 0;
		}

		.question-navigation button {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: 0.25rem;
			min-width: 44px;
			min-height: 44px;
			padding: 0 0.45rem;
			border: 0;
			border-radius: 0.25rem;
			background: transparent;
			color: var(--color-white);
			font: 600 0.75rem / 1 var(--font-body);
			text-shadow: 0 1px 3px var(--color-space);
			cursor: pointer;
		}

		.question-navigation button span {
			font-size: 1rem;
		}

		.question-navigation button:is(:hover, :focus-visible) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	@media (width >= 60rem) {
		section {
			--faq-unit: min(calc(100vw / 1512), 1px);
			isolation: isolate;
			padding-block: 0;
		}

		header {
			position: absolute;
			inset: calc(21 * var(--faq-unit)) 0 auto;
		}

		h2 {
			font-size: calc(42 * var(--faq-unit));
			letter-spacing: -0.05em;
		}

		header p {
			max-width: calc(390 * var(--faq-unit));
			margin-top: calc(12 * var(--faq-unit));
			font-family: var(--font-heading);
			font-size: max(1rem, calc(24 * var(--faq-unit)));
			font-weight: 700;
			line-height: 1.24;
		}

		.scene {
			display: block;
			width: min(100%, 1512px);
			min-height: 0;
			aspect-ratio: 1512 / 982;
			margin: 0 auto;
		}

		.section-art {
			width: min(100%, 1512px);
		}

		.constellation-left,
		.orbit-track,
		.small-planet-blue {
			display: none;
		}

		.desktop-constellation,
		.desktop-orbit,
		.desktop-moon {
			display: block;
		}

		.desktop-constellation {
			inset: 37.4% auto auto 7.4%;
			width: 87.6%;
			transform: translate(-50%, -50%) rotate(-18.5deg);
		}

		.desktop-upper-constellation {
			inset: calc(-18.25 * var(--faq-unit)) auto auto 72.7%;
			display: block;
			width: calc(856.17 * var(--faq-unit));
			transform: translate(-50%, -50%) rotate(174.08deg);
		}

		.desktop-crescent {
			inset: calc(-84 * var(--faq-unit)) auto auto calc(156.85 * var(--faq-unit));
			display: block;
			width: calc(123.66 * var(--faq-unit));
			transform: translate(-50%, -50%) rotate(148.93deg);
		}

		.desktop-orbit {
			inset: 54.2% auto auto 50%;
			width: 95.5%;
			transform: translate(-50%, -50%) rotate(-6.15deg);
		}

		.desktop-moon {
			transform: translate(-50%, -50%);
		}

		.desktop-moon-orange {
			inset: 65% auto auto 7.4%;
			width: 6.2%;
		}

		.desktop-moon-blue {
			inset: 65.9% auto auto 30.6%;
			width: 9.1%;
		}

		.sprite-blue {
			inset: 11.5% auto auto 16%;
			width: 6%;
		}

		.sprite-blue-gold {
			inset: 77.7% auto auto 80%;
			width: 6%;
		}

		.outline-star {
			inset: 80% auto auto 4.3%;
			width: 6.7%;
		}

		.sprite-corner {
			inset: 91% auto auto 5.3%;
			width: 11.6%;
		}

		.chevron-bottom {
			inset: 90% 3.5% auto auto;
			display: block;
			width: clamp(4.25rem, 9%, 8.2rem);
			transform: scaleX(-1) rotate(-18deg);
		}

		.planet-card[data-planet] {
			--planet-size: calc(var(--planet-diameter) * var(--faq-unit));
			position: absolute;
			inset: calc(var(--planet-y) * var(--faq-unit)) auto auto
				calc(var(--planet-x) * var(--faq-unit));
			width: var(--planet-size);
			min-height: 0;
			aspect-ratio: 1;
			padding: 0;
			transform: translate(-50%, -50%);
		}

		.planet-art {
			transform: translate(-50%, -50%);
		}

		.expanded .planet-art {
			transform: translate(-50%, -50%) scale(calc(1 / 0.72));
		}

		.question {
			position: absolute;
			inset: 0;
			align-content: center;
			gap: calc(16 * var(--faq-unit));
			width: auto;
			padding-inline: 14%;
			border-radius: 50%;
			font-size: max(1rem, calc(30 * var(--faq-unit)));
			letter-spacing: -0.045em;
		}

		.question-title {
			max-width: calc(202 * var(--faq-unit));
			text-wrap: balance;
		}

		.question-label {
			padding: calc(12 * var(--faq-unit)) calc(18 * var(--faq-unit));
			border-radius: calc(8 * var(--faq-unit));
			background: var(--color-amber);
			letter-spacing: normal;
		}

		.expanded .question {
			inset: -17%;
			align-content: start;
			padding-block-start: 15%;
		}

		.expanded .question-title {
			position: absolute;
			opacity: 0;
		}

		.expanded .question-label {
			padding: 0.2em 0.45em;
			background: transparent;
			font-size: 0.55em;
		}

		.answer {
			position: absolute;
			inset: 50% auto auto 50%;
			width: 84%;
			text-align: start;
			transform: translate(-50%, -50%);
		}

		.answer-content {
			max-height: calc(var(--planet-size) * 0.66);
			scrollbar-gutter: auto;
		}

		.answer-copy {
			margin: 0;
			font-size: max(0.875rem, calc(16 * var(--faq-unit)));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.planet-art,
		.question-label span,
		.answer,
		.expanded .answer,
		.answer-copy {
			transition: none;
		}
	}
</style>
