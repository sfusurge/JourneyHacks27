<script lang="ts">
	import { gsap } from 'gsap';
	import { onMount } from 'svelte';
	import leftConstellation from '#lib/assets/space/constellations/faq-left-constellation.svg';
	import upperConstellation from '#lib/assets/space/constellations/faq-upper-constellation.svg';
	import orbit from '#lib/assets/space/orbits/tilted-dashed-faq-orbit.svg';
	import bluePlanet from '#lib/assets/space/planets/blue-rimmed-planet.webp';
	import goldPlanet from '#lib/assets/space/planets/gold-rimmed-planet.webp';
	import orangePlanet from '#lib/assets/space/planets/orange-rimmed-planet.webp';
	import smallBluePlanet from '#lib/assets/space/planets/small-white-to-blue-planet.webp';
	import smallOrangePlanet from '#lib/assets/space/planets/small-white-to-orange-planet.webp';
	import outlineStar from '#lib/assets/space/stars/blue-outline-star.svg';
	import largeStar from '#lib/assets/space/stars/large-translucent-star.svg';
	import smallStar from '#lib/assets/space/stars/small-translucent-star.svg';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import blueGoldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import cornerSprite from '#lib/assets/sprites/iridescent-angle-sprite.svg';
	import crescentSprite from '#lib/assets/sprites/iridescent-crescent-sprite.webp';
	import orangeChevron from '#lib/assets/sprites/orange-white-chevron-sprite.svg';
	import orangeZigzag from '#lib/assets/sprites/orange-white-zigzag-sprite.svg';
	import mobileCorner from '#lib/assets/sprites/angle-mobile.webp';
	import mobileZigzag from '#lib/assets/sprites/zigzag-mobile.webp';
	import { faqItems } from '#lib/faq.ts';

	const planetSlots = [
		{ name: 'gold', image: goldPlanet },
		{ name: 'blue', image: bluePlanet },
		{ name: 'orange', image: orangePlanet }
	] as const;
	const planetImages: HTMLImageElement[] = [];
	let featuredIndex = $state(0);
	let expandedIndex = $state<number | null>(null);
	let announcement = $state('');
	let animatePlanet: ((index: number, direction: number, xPercent?: number) => void) | undefined;

	onMount(() => {
		const motion = gsap.matchMedia();

		motion.add('(prefers-reduced-motion: no-preference)', () => {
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

			return () => {
				animatePlanet = undefined;
			};
		});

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

<section id="faq" aria-labelledby="faq-heading">
	<div class="section-art" aria-hidden="true">
		<div class="constellation constellation-left">
			<img class="constellation-lines" src={leftConstellation} alt="" />
			<img class="constellation-star star-left" src={largeStar} alt="" />
			<img class="constellation-star star-middle" src={largeStar} alt="" />
		</div>
		<div class="constellation constellation-upper">
			<img class="constellation-lines" src={upperConstellation} alt="" />
			<img class="constellation-star star-upper-start" src={smallStar} alt="" />
			<img class="constellation-star star-upper-end" src={smallStar} alt="" />
		</div>
		<img class="star-top" src={smallStar} alt="" />
		<img class="outline-star" src={outlineStar} alt="" />
		<img class="sprite-blue" src={blueSprite} alt="" />
		<img class="sprite-blue-gold" src={blueGoldSprite} alt="" />
		<img class="sprite-crescent" src={crescentSprite} alt="" />
		<picture>
			<source media="(width < 48rem)" srcset={mobileCorner} />
			<img class="sprite-corner" src={cornerSprite} alt="" />
		</picture>
		<img class="chevron-top" src={orangeChevron} alt="" />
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
			<div class="orbit-track">
				<img class="small-planet-orange" src={smallOrangePlanet} alt="" />
				<img class="orbit" src={orbit} alt="" />
			</div>
			<img class="small-planet small-planet-blue" src={smallBluePlanet} alt="" />
			<img class="small-planet mobile-planet-blue" src={bluePlanet} alt="" />
			<img class="small-planet mobile-planet-orange" src={orangePlanet} alt="" />
		</div>

		{#each planetSlots as slot, index (slot.name)}
			{@const item = faqItems[slot.name]}
			<div
				class="planet-card"
				data-planet={slot.name}
				class:featured={index === featuredIndex}
				class:expanded={index === expandedIndex}
			>
				<div class="planet-art" aria-hidden="true">
					<img bind:this={planetImages[index]} src={slot.image} alt="" />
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
					<span>{item.question}</span>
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
							<p>{item.answer}</p>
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

	.mobile-planet-blue,
	.mobile-planet-orange {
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

	.constellation-upper {
		display: none;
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

	.zigzag-bottom {
		inset: auto 5% -8% auto;
		width: clamp(4.25rem, 9%, 8.2rem);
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

	@media (width >= 48rem) {
		.outline-star,
		.sprite-corner,
		.sprite-blue-gold,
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

	.answer p {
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

	.expanded .answer p {
		opacity: 1;
		transform: translateY(0);
		transition-delay: 90ms;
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
		header p {
			max-width: 26ch;
		}

		.scene {
			--orbit-stage: clamp(13rem, 53vw, 22rem);
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto;
			width: min(100%, 34rem);
			min-height: var(--orbit-stage);
			margin-top: 0.25rem;
		}

		.orbit-art {
			height: var(--orbit-stage);
		}

		.orbit-track {
			inset-inline: -7% auto;
			width: 114%;
		}

		.small-planet-orange {
			inset: 98% auto auto 13%;
		}

		.small-planet-blue {
			inset: 74% auto auto 23%;
		}

		.mobile-planet-blue,
		.mobile-planet-orange {
			display: block;
			width: clamp(1.75rem, 9vw, 3.5rem);
		}

		.mobile-planet-blue {
			inset: 39% auto auto 27%;
		}

		.mobile-planet-orange {
			inset: 64% auto auto 49%;
		}

		.section-art {
			width: min(100%, 34rem);
		}

		.constellation-left {
			inset-block-start: clamp(7.2rem, 25vw, 8.5rem);
			width: 57%;
		}

		.constellation-upper {
			display: block;
			inset: -0.3rem auto auto 43%;
			width: 35%;
			aspect-ratio: 220 / 100;
		}

		.star-upper-start {
			inset: 20% auto auto 6.4%;
			width: 9%;
		}

		.star-upper-end {
			inset: 85% auto auto 91.4%;
			width: 10%;
		}

		.star-top {
			display: none;
		}

		.outline-star {
			inset: auto auto -4.25rem 2.5%;
			width: clamp(3.25rem, 17%, 5rem);
		}

		.sprite-blue {
			inset: clamp(9.5rem, 34vw, 11rem) auto auto 10%;
		}

		.sprite-blue-gold {
			inset: auto 17% -6.75rem auto;
			width: clamp(3.25rem, 15.5%, 5.5rem);
		}

		.sprite-crescent {
			display: block;
			inset: 4% auto auto 4%;
			width: clamp(1.8rem, 8%, 3rem);
			transform: rotate(-30deg);
		}

		.sprite-corner {
			inset: auto auto -9.625rem 2.75%;
			width: clamp(6rem, 31.7%, 10rem);
		}

		.chevron-top {
			inset: clamp(7.1rem, 27vw, 8.4rem) 2.5% auto auto;
			width: clamp(2.6rem, 13%, 5rem);
		}

		.zigzag-bottom {
			inset: auto 6% calc(-1 * clamp(15rem, 70vw, 21.5rem)) auto;
			width: clamp(4.5rem, 23.7%, 7.5rem);
		}

		.planet-card {
			--planet-size: clamp(8.75rem, 33vw, 13rem);
			--featured-planet-offset: clamp(0.75rem, calc(10vw - 1.5rem), 3rem);
			display: none;
			align-content: start;
			justify-items: end;
			width: 100%;
			min-height: var(--orbit-stage);
			padding: 0 5% 0.5rem;
		}

		.planet-card.featured {
			display: grid;
			grid-area: 1 / 1;
		}

		.planet-art {
			inset: var(--featured-planet-offset) 5% auto auto;
			transform: scale(0.93);
		}

		.expanded .planet-art {
			transform: scale(1);
		}

		.question {
			inset-block-start: var(--featured-planet-offset);
			align-content: center;
			width: var(--planet-size);
			min-height: var(--planet-size);
			padding-inline: calc(var(--planet-size) * 0.17);
			border-radius: 50%;
		}

		.question:focus-visible {
			outline-color: var(--color-gold);
		}

		.answer {
			justify-self: center;
			width: min(100%, 34ch);
		}

		.answer p {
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
			margin-top: 0.25rem;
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

	@media (prefers-reduced-motion: reduce) {
		.planet-art,
		.question-label span,
		.answer,
		.expanded .answer,
		.answer p {
			transition: none;
		}
	}
</style>
