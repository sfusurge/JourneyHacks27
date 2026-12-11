<script lang="ts">
	import { floatSprites, gsap, ScrollTrigger } from '#lib/gsap.ts';
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import upperDesktopConstellation from '#lib/assets/space/constellations/schedule/desktop-faq-constellation.svg';
	import mobileConstellation from '#lib/assets/space/constellations/faq-mobile-left.svg';
	import bluePlanet from '#lib/assets/space/planets/blue-rimmed-planet.webp';
	import goldPlanet from '#lib/assets/space/planets/gold-rimmed-planet.webp';
	import orangePlanet from '#lib/assets/space/planets/orange-rimmed-planet.webp';
	import blueMoon from '#lib/assets/space/planets/small-white-to-blue-planet.webp';
	import orangeMoon from '#lib/assets/space/planets/small-white-to-orange-planet.webp';
	import outlineStar from '#lib/assets/space/stars/blue-outline-star.svg';
	import mobileOutlineStar from '#lib/assets/space/stars/faq-mobile-outline-star.svg';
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

	type PlanetName = keyof typeof faqItems;

	/*
	 * Positions are Figma frame units. Desktop values come from frames 39–41 (1512 × 982): `x`/`y` are
	 * centres and `d` is the ellipse diameter. The planet artwork includes its grainy rim, so it is
	 * drawn `rim` times wider than the ellipse. Phone values use a 402-wide frame.
	 *
	 * `title` (desktop) and `phoneTitle` (phones) resize one planet's question text without touching
	 * its "Question" tag: 1 is the Figma size, 0.75 is a quarter smaller, 1.2 is a fifth bigger. Lower
	 * them when a long question spills past its planet. `label` resizes the tag and question together.
	 */
	const planets = [
		{
			name: 'gold',
			image: goldPlanet,
			rim: 1.047,
			question: {
				x: 952.5,
				y: 184.5,
				d: 243,
				label: 1,
				title: 0.75,
				phoneX: 67,
				phoneY: 70,
				phoneD: 124,
				phoneTitle: 0.85
			},
			answer: { y: 703.5, d: 331 }
		},
		{
			name: 'orange',
			image: orangePlanet,
			rim: 1.022,
			question: {
				x: 1174,
				y: 422,
				d: 308,
				label: 1,
				title: 0.75,
				phoneX: 201,
				phoneY: 98,
				phoneD: 124,
				phoneTitle: 0.8
			},
			answer: { y: 707, d: 358 }
		},
		{
			name: 'blue',
			image: bluePlanet,
			rim: 1.042,
			question: {
				x: 1179,
				y: 803,
				d: 362,
				label: 1.321,
				title: 1,
				phoneX: 335,
				phoneY: 70,
				phoneD: 124,
				phoneTitle: 1
			},
			answer: { y: 697.5, d: 379 }
		}
	] as const;

	/*
	 * The three swirl arms from Figma frame 1423:4979, in the coordinates of its first stage, where the
	 * planet is 43.5 units wide and centred on the origin. The arms SVG spans the 223-unit planet of
	 * the last stage, so scaling the whole SVG to the answer planet keeps every stage in proportion.
	 */
	const armPath =
		'M0 0.123C39.99-2.699 45.823 43.763 46.043 55.522L22.159 35.772C17.13 29.269 30.521 16.537 0 0.123Z';
	const armTransforms = [
		'matrix(-0.971 0.24 -0.24 -0.971 39.518 48.794)',
		'matrix(0.729 0.684 -0.684 0.729 21.605 -57.74)',
		'matrix(0.305 -0.952 0.952 0.305 -58.81 5.987)'
	];

	let active = $state<PlanetName>('blue');
	// Hold the first grow until the planet scrolls into view; without JavaScript it plays on load.
	let waiting = $state(false);
	let section: HTMLElement;
	let system: HTMLElement;

	onMount(() => {
		waiting = true;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				waiting = false;
				observer.disconnect();
			},
			{ threshold: 0.35 }
		);
		observer.observe(system);

		const motion = gsap.matchMedia(section);
		motion.add(
			{ motion: '(prefers-reduced-motion: no-preference)', compact: '(width < 60rem)' },
			({ conditions }) => {
				if (!conditions?.motion) return;
				const travel = conditions.compact ? 16 : 40;
				gsap.fromTo(
					section.querySelector('.section-art'),
					{ y: -travel },
					{
						y: travel,
						ease: 'none',
						scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
					}
				);
				floatSprites(
					section,
					section.querySelectorAll('.section-art .float'),
					conditions.compact ?? false
				);

				// The orbits turn so slowly that 15 steps a second move a dash about a pixel at a time.
				// A CSS animation would redraw their large, masked layers every frame, which is slow
				// where the browser composites in software, as Firefox does on many PCs.
				const orbits = [...section.querySelectorAll<SVGElement>('.ring')];
				const start = performance.now();
				const turn = () => {
					const seconds = (performance.now() - start) / 1000;
					for (const orbit of orbits) {
						const period = Number(orbit.dataset.period);
						orbit.style.rotate = `${(ringAngle + (360 * seconds) / period) % 360}deg`;
					}
				};
				let timer: ReturnType<typeof setInterval> | undefined;
				ScrollTrigger.create({
					trigger: section,
					start: 'top bottom',
					end: 'bottom top',
					onToggle: ({ isActive }) => {
						clearInterval(timer);
						if (isActive) timer = setInterval(turn, 1000 / 15);
					}
				});
				return () => {
					clearInterval(timer);
					orbits.forEach((orbit) => (orbit.style.rotate = `${ringAngle}deg`));
				};
			}
		);

		return () => {
			observer.disconnect();
			motion.revert();
		};
	});

	// Fade the bottom of a long answer while more of it is below, as in Figma frame 39.
	const fadeOverflow: Attachment<HTMLElement> = (box) => {
		const update = () => {
			const more = box.scrollTop + box.clientHeight < box.scrollHeight - 2;
			box.classList.toggle('has-more', more);
		};
		const resize = new ResizeObserver(update);
		resize.observe(box);
		box.addEventListener('scroll', update, { passive: true });
		update();
		return () => {
			resize.disconnect();
			box.removeEventListener('scroll', update);
		};
	};

	// The dashed orbits, in Figma units: the desktop group starts 300 units above the system. Each
	// turns once every `period` seconds, starting from Figma's `ringAngle`.
	const ringAngle = 6.15;
	const rings = {
		desktop: [
			{ name: 'inner', cx: 509.1, cy: 698.1, r: 208.06, period: 90 },
			{ name: 'middle', cx: 509.2, cy: 698.4, r: 383.5, period: 150 },
			{ name: 'outer', cx: 540.7, cy: 633.7, r: 897.67, period: 240 }
		],
		phone: [
			{ name: 'inner', cx: 201, cy: 365, r: 137, period: 90 },
			{ name: 'middle', cx: 201, cy: 365, r: 190, period: 150 }
		]
	};
</script>

<section id="faq" aria-labelledby="faq-heading" bind:this={section}>
	<div class="section-art" aria-hidden="true">
		<img class="desktop-upper-constellation" src={upperDesktopConstellation} alt="" />
		<svg class="desktop-sky-lines" viewBox="1150 -60 320 240">
			<path class="sky-line" d="M1442.73-34.39 1217.4 139.79" />
			<path
				class="sky-star"
				transform="matrix(-0.823 0.568 0.568 0.823 1201.811 116.178)"
				d="M25.884 8.005C26.825 5.338 30.596 5.338 31.538 8.005L34.45 16.252C34.874 17.45 36.007 18.252 37.278 18.252H46.135C49.1 18.252 50.266 22.095 47.802 23.742L41.077 28.237C39.938 28.999 39.46 30.436 39.916 31.728L42.584 39.282C43.544 42.001 40.488 44.375 38.091 42.773L30.377 37.617C29.368 36.943 28.053 36.943 27.045 37.617L19.331 42.773C16.933 44.375 13.877 42.001 14.838 39.282L17.505 31.728C17.962 30.436 17.484 28.999 16.344 28.237L9.62 23.742C7.155 22.095 8.322 18.252 11.286 18.252H20.144C21.415 18.252 22.548 17.45 22.971 16.252L25.884 8.005Z"
			/>
		</svg>
		<img class="mobile-constellation" src={mobileConstellation} alt="" loading="lazy" />
		<img class="float star-top" src={smallStar} alt="" />
		<picture>
			<source media="(width < 60rem)" srcset={mobileOutlineStar} />
			<img class="float outline-star" src={outlineStar} alt="" />
		</picture>
		<img class="float sprite-blue" src={blueSprite} alt="" />
		<img class="float sprite-blue-gold" src={blueGoldSprite} alt="" />
		<img class="float desktop-crescent" src={desktopCrescent} alt="" />
		<img class="float sprite-crescent" src={mobileCrescent} alt="" loading="lazy" />
		<picture>
			<source media="(width < 60rem)" srcset={mobileRibbon} />
			<img class="float sprite-corner" src={cornerSprite} alt="" />
		</picture>
		<img class="float chevron-top" src={mobileChevron} alt="" loading="lazy" />
		<img class="float chevron-bottom" src={orangeChevron} alt="" />
		<picture>
			<source media="(width < 60rem)" srcset={mobileZigzag} />
			<img class="float zigzag-bottom" src={orangeZigzag} alt="" />
		</picture>
	</div>

	<header>
		<h2 id="faq-heading">Frequently Asked Questions</h2>
		<p>Still confused? Take a gander at the all-knowing planet.</p>
	</header>

	<div class="system" class:waiting data-active={active} bind:this={system}>
		{#each Object.entries(rings) as [layout, layoutRings] (layout)}
			<div class="rings {layout}-rings" aria-hidden="true">
				{#each layoutRings as { name, cx, cy, r, period } (name)}
					<!-- Each ring is its own box, so turning it moves a finished layer instead of
					     repainting the whole drawing every frame. -->
					<svg
						class="ring ring-{name}"
						viewBox="{-r} {-r} {2 * r} {2 * r}"
						style="--cx: {cx}; --cy: {cy}; --r: {r}; rotate: {ringAngle}deg"
						data-period={period}
					>
						<circle {r} />
					</svg>
				{/each}
			</div>
		{/each}

		<svg class="filters" aria-hidden="true" width="0" height="0">
			<!-- Roughens the swirl arms' edges like Figma's texture effect. -->
			<filter id="faq-rough-edge" x="-20%" y="-20%" width="140%" height="140%">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
				<feDisplacementMap
					in="SourceGraphic"
					scale="2.5"
					xChannelSelector="R"
					yChannelSelector="G"
				/>
			</filter>
		</svg>

		{#each planets as planet (planet.name)}
			<div
				class="answer-planet"
				class:active={active === planet.name}
				data-planet={planet.name}
				style:--answer-y={planet.answer.y}
				style:--answer-d={planet.answer.d}
				style:--rim={planet.rim}
				aria-hidden="true"
			>
				<svg class="arms" viewBox="-111.5 -111.5 223 223">
					{#each armTransforms as transform (transform)}
						<path d={armPath} {transform} />
					{/each}
				</svg>
				<img class="answer-art" src={planet.image} alt="" />
			</div>
		{/each}

		<div class="moon-orbit" aria-hidden="true">
			<div class="moon">
				<img class="moon-blue" src={blueMoon} alt="" />
				<img class="moon-orange" src={orangeMoon} alt="" />
				<span class="moon-gold" style:--moon-shape={`url(${orangeMoon})`}></span>
			</div>
		</div>

		{#each planets as planet (planet.name)}
			{@const item = faqItems[planet.name]}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users need to focus and scroll long answers.) -->
			<div
				class="answer"
				class:active={active === planet.name}
				data-planet={planet.name}
				id={`faq-answer-${planet.name}`}
				role="region"
				aria-labelledby={`faq-question-${planet.name}`}
				tabindex="0"
				{@attach fadeOverflow}
			>
				<div class="answer-copy">
					{#if 'checklist' in item}
						<p>{item.intro}</p>
						<ul>
							{#each item.checklist as entry (entry)}
								<li>{entry}</li>
							{/each}
						</ul>
					{/if}
					<p>{item.answer}</p>
				</div>
			</div>
		{/each}

		{#each planets as planet (planet.name)}
			{@const { question } = planet}
			<button
				class="question"
				type="button"
				data-planet={planet.name}
				id={`faq-question-${planet.name}`}
				aria-expanded={active === planet.name}
				aria-controls={`faq-answer-${planet.name}`}
				style:--question-x={question.x}
				style:--question-y={question.y}
				style:--question-d={question.d}
				style:--phone-x={question.phoneX}
				style:--phone-y={question.phoneY}
				style:--phone-d={question.phoneD}
				style:--label-scale={question.label}
				style:--title-scale={question.title}
				style:--phone-title-scale={question.phoneTitle}
				style:--rim={planet.rim}
				onclick={() => (active = planet.name)}
			>
				<img class="question-art" src={planet.image} alt="" />
				<span class="question-label">
					<span class="question-pill" aria-hidden="true">
						<span class="arrow">←</span> Question
					</span>
					<span class="question-title">{faqItems[planet.name].question}</span>
				</span>
			</button>
		{/each}
	</div>
</section>

<style>
	/* Lets the moon's angle animate, so it travels along its ring instead of jumping. */
	@property --moon-angle {
		syntax: '<angle>';
		inherits: true;
		initial-value: 0deg;
	}

	section {
		/* One Figma unit. Phones and tablets use a 402-wide frame, capped at 34rem. */
		--u: min(calc(100vw / 402), calc(34rem / 402));
		position: relative;
		isolation: isolate;
		padding-block: calc(67 * var(--u)) calc(120 * var(--u));
	}

	section::before {
		position: absolute;
		inset: 0 0 auto;
		z-index: -1;
		height: calc(48 * var(--u));
		background: var(--mobile-schedule-faq-edge, transparent);
		mask-image: linear-gradient(#000, transparent);
		pointer-events: none;
		content: '';
	}

	@media (48rem <= width < 60rem) {
		section::before {
			height: clamp(8rem, 22vw, 19rem);
			background: var(--schedule-faq-edge, transparent);
		}
	}

	header {
		position: relative;
		z-index: 1;
		width: calc(370 * var(--u));
		margin-inline: auto;
		text-align: center;
	}

	h2 {
		margin: 0;
		font-family: var(--font-heading);
		font-size: calc(28 * var(--u));
		letter-spacing: -0.05em;
		line-height: calc(32 * var(--u));
	}

	header p {
		max-width: calc(264 * var(--u));
		margin: calc(8 * var(--u)) auto 0;
		font-family: var(--font-heading);
		font-size: max(0.875rem, calc(16 * var(--u)));
		font-weight: 700;
		line-height: 1.25;
		text-wrap: balance;
	}

	/* Section art */

	.section-art {
		position: absolute;
		inset: 0;
		width: calc(402 * var(--u));
		margin-inline: auto;
		pointer-events: none;
	}

	.section-art > svg,
	.section-art img {
		position: absolute;
	}

	.desktop-upper-constellation,
	.desktop-sky-lines,
	.desktop-crescent,
	.chevron-bottom,
	.star-top {
		display: none;
	}

	.mobile-constellation {
		inset: calc(211 * var(--u)) auto auto calc(33.7 * var(--u));
		width: calc(379.5 * var(--u));
		transform: translate(-50%, -50%) rotate(-18.5deg);
	}

	.outline-star {
		inset: auto auto calc(52 * var(--u)) calc(40 * var(--u));
		width: calc(70 * var(--u));
		transform: translate(-50%, 50%) rotate(-104.97deg);
	}

	.sprite-blue {
		inset: calc(150 * var(--u)) auto auto calc(24 * var(--u));
		width: calc(41 * var(--u));
		transform: translate(-50%, -50%);
	}

	.sprite-blue-gold {
		inset: auto auto calc(170 * var(--u)) calc(380 * var(--u));
		width: calc(48 * var(--u));
		transform: translate(-50%, 50%);
	}

	.sprite-crescent {
		inset: calc(30 * var(--u)) auto auto calc(29.5 * var(--u));
		width: calc(35.4 * var(--u));
		transform: translate(-50%, -50%) rotate(148.93deg);
	}

	.sprite-corner {
		inset: auto auto calc(-10 * var(--u)) calc(74.7 * var(--u));
		width: calc(120 * var(--u));
		transform: translate(-50%, 50%) rotate(18.14deg);
	}

	.chevron-top {
		inset: calc(40 * var(--u)) auto auto calc(372 * var(--u));
		width: calc(40 * var(--u));
		transform: translate(-50%, -50%) rotate(-17.8deg);
	}

	.zigzag-bottom {
		inset: auto calc(14 * var(--u)) calc(-40 * var(--u)) auto;
		width: calc(80 * var(--u));
	}

	/* Solar system */

	.system {
		/* Phone frame: the questions run across the top and the answer planet sits below them. */
		--ring-x: 201;
		--ring-y: 365;
		--moon-radius: 190;
		--answer-x: 201;
		--answer-scale: 0.66;
		--answer-shift: 365 - 697.5 * var(--answer-scale);
		--copy-x: 201;
		--copy-top: 300;
		--copy-width: 160;
		--copy-height: 140;
		--copy-size: max(0.8125rem, calc(14 * var(--u)));
		position: relative;
		width: calc(402 * var(--u));
		height: calc(575 * var(--u));
		margin: calc(20 * var(--u)) auto 0;
	}

	.rings {
		position: absolute;
		pointer-events: none;
	}

	.desktop-rings {
		display: none;
	}

	.phone-rings {
		inset: 0 auto auto 0;
		width: calc(402 * var(--u));
		height: calc(600 * var(--u));
	}

	.filters {
		position: absolute;
	}

	/* Placed in Figma units, from the top left of its group of rings. */
	.ring {
		position: absolute;
		top: calc((var(--cy) - var(--r) - var(--rings-top, 0)) * var(--u));
		left: calc((var(--cx) - var(--r)) * var(--u));
		width: calc(2 * var(--r) * var(--u));
		height: calc(2 * var(--r) * var(--u));
		overflow: visible;
		fill: none;
		stroke: rgb(169 193 255 / 0.45);
		stroke-linecap: round;
	}

	.ring-inner {
		stroke-width: 5.45;
		stroke-dasharray: 10.9;
	}

	.ring-middle {
		stroke-width: 3.97;
		stroke-dasharray: 20.1;
	}

	.ring-outer {
		stroke-width: 5;
		stroke-dasharray: 47.05;
	}

	.phone-rings .ring-inner {
		stroke-width: 3.6;
		stroke-dasharray: 7.2;
	}

	.phone-rings .ring-middle {
		stroke-width: 2.6;
		stroke-dasharray: 13;
	}

	/* The answer planet */

	.answer-planet {
		--d: calc(var(--answer-d) * var(--answer-scale) * var(--u));
		position: absolute;
		top: calc((var(--answer-y) * var(--answer-scale) + var(--answer-shift)) * var(--u));
		left: calc(var(--answer-x) * var(--u));
		width: var(--d);
		height: var(--d);
		translate: -50% -50%;
		opacity: 0;
		scale: 0.6;
		visibility: hidden;
		transition:
			opacity 250ms ease,
			scale 250ms ease,
			visibility 0s 250ms;
	}

	.answer-planet.active {
		opacity: 1;
		scale: 1;
		visibility: visible;
		transition: none;
	}

	.answer-art {
		position: absolute;
		inset: 50% auto auto 50%;
		width: calc(var(--rim) * 100%);
		max-width: none;
		translate: -50% -50%;
	}

	.arms {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		opacity: 0;
		filter: url('#faq-rough-edge');
	}

	.answer-planet[data-planet='gold'] .arms {
		fill: #ffc531;
	}

	.answer-planet[data-planet='orange'] .arms {
		fill: #fe5a25;
	}

	.answer-planet[data-planet='blue'] .arms {
		fill: var(--color-indigo);
	}

	/*
	 * Figma frame 1423:4979: a small planet with three arms grows until the arms tuck behind it. The
	 * planet and its arms also spin clockwise as they grow, slowing to rest as the circle fills out.
	 * Change the spin's turns in `planet-spin` and its speed in the second duration below.
	 */
	.active .answer-art {
		animation:
			planet-grow 1.15s both,
			planet-spin 1s both cubic-bezier(0.25, 0.55, 0.35, 1);
	}

	.active .arms {
		animation:
			arms-grow 1.15s both,
			planet-spin 1s both cubic-bezier(0.25, 0.55, 0.35, 1);
	}

	@keyframes planet-spin {
		from {
			rotate: -450deg;
		}

		to {
			rotate: 0deg;
		}
	}

	@keyframes planet-grow {
		0% {
			scale: 0;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}

		15% {
			scale: 0.195;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		50% {
			scale: 0.554;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		85%,
		100% {
			scale: 1;
		}
	}

	@keyframes arms-grow {
		0% {
			opacity: 1;
			scale: 0;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}

		15% {
			scale: 1;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		50% {
			scale: 1.526;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		85% {
			opacity: 1;
			scale: 1.7;
		}

		100% {
			opacity: 0;
			scale: 1.7;
		}
	}

	/* The answer text */

	.answer {
		position: absolute;
		top: calc(var(--copy-top) * var(--u));
		left: calc(var(--copy-x) * var(--u));
		display: flex;
		flex-direction: column;
		justify-content: safe center;
		width: calc(var(--copy-width) * var(--u));
		height: calc(var(--copy-height) * var(--u));
		overflow-y: auto;
		translate: -50% 0;
		color: var(--color-indigo);
		font-size: var(--copy-size);
		line-height: 1.2;
		opacity: 0;
		scrollbar-width: none;
		visibility: hidden;
		overscroll-behavior: contain;
		transition:
			opacity 200ms ease,
			visibility 0s 200ms;
	}

	.answer::-webkit-scrollbar {
		display: none;
	}

	.answer[data-planet='orange'] {
		color: #8b2900;
	}

	.answer:global(.has-more) {
		mask-image: linear-gradient(#000 calc(100% - 2.6em), transparent calc(100% - 0.2em));
	}

	.answer:focus-visible {
		outline-color: var(--color-indigo);
		outline-offset: 0.25rem;
	}

	.answer.active {
		opacity: 1;
		visibility: visible;
		animation: answer-in 400ms 850ms both ease-out;
		transition: none;
	}

	@keyframes answer-in {
		from {
			opacity: 0;
			translate: -50% 0.4em;
		}
	}

	.answer-copy > * {
		margin: 0;
	}

	/* Figma leaves one blank line between the paragraphs and the list. */
	.answer-copy > * + * {
		margin-top: 1.2em;
	}

	.answer-copy ul {
		padding-inline-start: 1.5em;
	}

	/* The moon travels along the ring to sit between the answer and the chosen question. */

	.moon-orbit {
		position: absolute;
		top: calc(var(--ring-y) * var(--u));
		left: calc(var(--ring-x) * var(--u));
		rotate: var(--moon-angle);
		transition: --moon-angle 1.1s cubic-bezier(0.55, 0, 0.3, 1);
	}

	.system[data-active='gold'] {
		--moon-angle: -114.4deg;
		--moon-size: 23;
	}

	.system[data-active='orange'] {
		--moon-angle: -90deg;
		--moon-size: 23;
	}

	.system[data-active='blue'] {
		--moon-angle: -65.6deg;
		--moon-size: 25;
	}

	.moon {
		position: absolute;
		top: 0;
		left: calc(var(--moon-radius) * var(--u));
		width: calc(var(--moon-size) * 2 * var(--u));
		aspect-ratio: 413 / 405;
		translate: -50% -50%;
		rotate: calc(-1 * var(--moon-angle));
		transition: width 600ms ease;
	}

	.moon > * {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 600ms ease 250ms;
	}

	.moon-gold {
		background: linear-gradient(#cee5ff, #fff 25.5%, #f9b200 73.1%, #fec947);
		mask: var(--moon-shape) center / 100% 100% no-repeat;
	}

	[data-active='gold'] .moon-gold,
	[data-active='orange'] .moon-orange,
	[data-active='blue'] .moon-blue {
		opacity: 1;
	}

	/* The question planets */

	.question {
		--d: calc(var(--phone-d) * var(--u));
		position: absolute;
		top: calc(var(--phone-y) * var(--u));
		left: calc(var(--phone-x) * var(--u));
		display: grid;
		place-items: center;
		width: var(--d);
		height: var(--d);
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--color-indigo);
		font-family: var(--font-heading);
		font-weight: 700;
		translate: -50% -50%;
		cursor: pointer;
	}

	.question-art {
		position: absolute;
		inset: 50% auto auto 50%;
		width: calc(var(--rim) * 100%);
		max-width: none;
		translate: -50% -50%;
		transition: scale 300ms cubic-bezier(0.3, 0, 0.2, 1.4);
	}

	.question:hover .question-art,
	.question[aria-expanded='true'] .question-art {
		scale: 1.04;
	}

	.question:focus-visible {
		outline-color: var(--color-gold);
		outline-offset: 0.3rem;
	}

	.question-label {
		position: relative;
		display: grid;
		justify-items: center;
		gap: calc(6 * var(--u));
	}

	.question-pill {
		display: flex;
		gap: calc(4 * var(--u));
		align-items: center;
		padding: calc(4 * var(--u)) calc(7 * var(--u));
		border-radius: calc(4 * var(--u));
		background: #f9bd03;
		font-size: max(0.6875rem, calc(12 * var(--u)));
		line-height: 1.2;
		white-space: nowrap;
	}

	.arrow {
		color: #000;
	}

	.question-title {
		max-width: calc(var(--phone-d) * 0.78 * var(--u));
		/* The planet's phoneTitle scales the 13px floor too, so a smaller setting shows on every phone. */
		font-size: calc(max(0.8125rem, calc(14 * var(--u))) * var(--phone-title-scale, 1));
		letter-spacing: -0.05em;
		line-height: 1.15;
		text-align: center;
		text-wrap: balance;
	}

	/* Desktop: Figma frames 39–41 */

	@media (width >= 60rem) {
		section {
			--u: min(calc(100vw / 1512), 1px);
			height: calc(982 * var(--u));
			padding: 0;
		}

		section::before {
			height: clamp(8rem, 22vw, 19rem);
			background: var(--schedule-faq-edge, transparent);
		}

		.section-art,
		.system {
			width: calc(1512 * var(--u));
		}

		header {
			position: absolute;
			inset: calc(99 * var(--u)) auto auto calc(50% - 654 * var(--u));
			width: calc(490 * var(--u));
			text-align: start;
		}

		h2 {
			font-size: calc(42 * var(--u));
			line-height: calc(52 * var(--u));
			/* Figma sets it on one line; the web build of Gilroy runs a little wider. */
			white-space: nowrap;
		}

		header p {
			width: calc(390 * var(--u));
			max-width: none;
			margin: calc(10 * var(--u)) 0 0 calc(50 * var(--u));
			font-size: max(1rem, calc(24 * var(--u)));
			line-height: calc(30 * var(--u));
			text-align: center;
		}

		/* Desktop art, centred on the Figma positions */

		.mobile-constellation,
		.sprite-crescent,
		.chevron-top,
		.zigzag-bottom,
		.phone-rings {
			display: none;
		}

		.desktop-upper-constellation {
			inset: calc(-142.25 * var(--u)) auto auto calc(1099.29 * var(--u));
			display: block;
			width: calc(856.17 * var(--u));
			transform: translate(-50%, -50%) rotate(174.08deg);
		}

		.desktop-sky-lines {
			inset: calc(-60 * var(--u)) auto auto calc(1150 * var(--u));
			display: block;
			width: calc(320 * var(--u));
			overflow: visible;
		}

		.sky-line {
			fill: none;
			stroke: rgb(255 255 255 / 0.45);
			stroke-width: 2.09;
			stroke-dasharray: 12 30;
			stroke-linecap: round;
		}

		.sky-star {
			fill: rgb(169 193 255 / 0.45);
			stroke: rgb(114 156 255 / 0.45);
			stroke-width: 2.09;
		}

		.desktop-crescent {
			inset: calc(-84 * var(--u)) auto auto calc(156.85 * var(--u));
			display: block;
			width: calc(123.66 * var(--u));
			transform: translate(-50%, -50%) rotate(148.93deg);
		}

		.sprite-blue {
			inset: calc(422.5 * var(--u)) auto auto calc(102.1 * var(--u));
			width: calc(142.2 * var(--u));
			transform: translate(-50%, -50%);
		}

		.sprite-blue-gold {
			inset: calc(820.2 * var(--u)) auto auto calc(1415.6 * var(--u));
			width: calc(90.5 * var(--u));
			transform: translate(-50%, -50%) rotate(-90deg);
		}

		.outline-star {
			inset: calc(853.2 * var(--u)) auto auto calc(124.2 * var(--u));
			width: calc(99.1 * var(--u));
			transform: translate(-50%, -50%);
		}

		.sprite-corner {
			inset: calc(893.6 * var(--u)) auto auto calc(80 * var(--u));
			width: calc(175 * var(--u));
			transform: none;
		}

		.chevron-bottom {
			inset: calc(884 * var(--u)) calc(53 * var(--u)) auto auto;
			display: block;
			width: calc(136 * var(--u));
			transform: scaleX(-1) rotate(-18deg);
		}

		/* Desktop system */

		.system {
			--ring-x: 509.2;
			--ring-y: 698.4;
			--moon-radius: 378;
			--answer-x: 509.5;
			--answer-scale: 1;
			--answer-shift: 0;
			--copy-x: 509.5;
			--copy-top: 619;
			--copy-width: 234;
			--copy-height: 190;
			--copy-size: max(0.8125rem, calc(16 * var(--u)));
			position: absolute;
			inset: 0 auto auto 50%;
			height: calc(982 * var(--u));
			margin: 0;
			translate: -50% 0;
		}

		.desktop-rings {
			--rings-top: -300;
			inset: calc(-300 * var(--u)) auto auto 0;
			display: block;
			width: calc(1512 * var(--u));
			height: calc(1600 * var(--u));
			/* The outer arc runs past the frame; fade it out beyond the section edges. */
			mask-image: linear-gradient(transparent 15%, #000 18.75%, #000 80.1%, transparent 92%);
		}

		.system[data-active='gold'] {
			--moon-angle: -51.7deg;
			--moon-size: 47;
		}

		.system[data-active='orange'] {
			--moon-angle: -24.9deg;
			--moon-size: 47;
		}

		.system[data-active='blue'] {
			--moon-angle: 18.34deg;
			--moon-size: 49.7;
		}

		.question {
			--d: calc(var(--question-d) * var(--u));
			top: calc(var(--question-y) * var(--u));
			left: calc(var(--question-x) * var(--u));
		}

		.question-label {
			gap: calc(16 * var(--label-scale) * var(--u));
		}

		.question-pill {
			gap: calc(8 * var(--label-scale) * var(--u));
			padding: calc(12 * var(--label-scale) * var(--u)) calc(18 * var(--label-scale) * var(--u));
			border-radius: calc(8 * var(--label-scale) * var(--u));
			font-size: max(0.875rem, calc(24 * var(--label-scale) * var(--u)));
		}

		.question-title {
			max-width: calc(200 * var(--label-scale) * var(--u));
			font-size: calc(max(1rem, calc(32 * var(--label-scale) * var(--u))) * var(--title-scale, 1));
			line-height: 1.22;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.waiting .active :is(.answer-art, .arms),
		.waiting .answer.active {
			animation-play-state: paused;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active :is(.answer-art, .arms),
		.answer.active {
			animation: none;
		}

		.answer-planet,
		.answer,
		.moon-orbit,
		.moon,
		.moon > *,
		.question-art {
			transition: none;
		}
	}
</style>
