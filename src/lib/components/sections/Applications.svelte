<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { event, figmaEventDraft } from '#lib/event.ts';
	import horizon from '#lib/assets/space/application-horizon.svg';
	import mobileHorizon from '#lib/assets/space/application-horizon-mobile.svg';
	import leftBracket from '#lib/assets/brackets/left-bracket-orange-gradient.webp';
	import rightBracket from '#lib/assets/brackets/right-bracket-blue-gradient.webp';
	import mobileLeftBracket from '#lib/assets/brackets/left-bracket-mobile.webp';
	import mobileRightBracket from '#lib/assets/brackets/right-bracket-mobile.webp';
	import largeOtter from '#lib/assets/otters/peeking-otter-large.svg';
	import smallOtter from '#lib/assets/otters/peeking-otter.svg';
	import whiteStar from '#lib/assets/space/stars/white-glowing-outline-star.webp';
	import goldStar from '#lib/assets/space/stars/gold-glowing-outline-star.webp';
	import blueStar from '#lib/assets/space/stars/blue-glowing-outline-diamond.webp';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import goldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import crescent from '#lib/assets/sprites/iridescent-crescent-sprite.webp';

	const applications = [
		{ kind: 'mentor', label: 'Mentor apps', url: event.applicationLinks.mentor.trim() },
		{ kind: 'hacker', label: 'Hacker apps', url: event.applicationLinks.hacker.trim() }
	] as const;

	function formatDate(value: string) {
		const date = new Date(`${value}T00:00:00Z`);
		const day = date.getUTCDate();
		const suffix = day >= 11 && day <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][day % 10] ?? 'th');
		const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date);
		return `${month} ${day}${suffix} ${date.getUTCFullYear()}`;
	}

	let section: HTMLElement;
	let scene: HTMLDivElement;
	let applicationLinks: HTMLDivElement;
	let revealArtwork: (() => void) | undefined;

	onMount(() => {
		const motion = gsap.matchMedia();
		motion.add(
			{
				compact: '(width < 48rem)',
				allowMotion: '(prefers-reduced-motion: no-preference)'
			},
			(context) => {
				if (!context.conditions?.allowMotion) return;
				const otters = section.querySelectorAll('.otter img');
				if (!('IntersectionObserver' in window)) {
					gsap.set(otters, { '--otter-peek-offset': '0%' });
					return;
				}

				const compact = context.conditions.compact;
				const brackets = section.querySelectorAll<HTMLElement>('.bracket');
				const reveal = gsap.timeline({ paused: true });
				brackets.forEach((bracket, index) => {
					reveal.fromTo(
						bracket,
						{
							x: () =>
								scene.clientWidth / 2 -
								bracket.offsetLeft -
								bracket.clientWidth / 2 +
								(index === 0 ? -1 : 1) * bracket.clientWidth * (compact ? 0.12 : 0.44),
							y: () =>
								(compact
									? scene.clientHeight / 2
									: applicationLinks.offsetTop + applicationLinks.clientHeight / 2) -
								bracket.offsetTop -
								bracket.clientHeight / 2
						},
						{ x: 0, y: 0, duration: 1.25, ease: 'power3.out' },
						0
					);
				});
				if (!compact) {
					reveal.fromTo(applicationLinks, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.2);
				}
				const peek = gsap.to(otters, {
					'--otter-peek-offset': '0%',
					duration: 1.1,
					stagger: 0.18,
					ease: 'power2.out',
					paused: true
				});

				const mobileRevealThreshold = 0.25;
				const observer = new IntersectionObserver(
					(entries) => {
						for (const entry of entries) {
							if (!entry.isIntersecting) continue;
							if (entry.target === scene) {
								if (compact && entry.intersectionRatio < mobileRevealThreshold) continue;
								reveal.play();
							} else {
								peek.play();
							}
							observer.unobserve(entry.target);
						}
					},
					{ threshold: compact ? [0.15, mobileRevealThreshold] : 0.15 }
				);
				observer.observe(scene);
				observer.observe(section.querySelector('.otters')!);

				// Keyboard navigation must never wait for the decorative reveal.
				revealArtwork = () => reveal.progress(1).pause();
				if (scene.contains(document.activeElement)) revealArtwork();

				return () => {
					observer.disconnect();
					revealArtwork = undefined;
				};
			},
			section
		);
		return () => motion.revert();
	});
</script>

<section id="apply" aria-labelledby="apply-heading" bind:this={section}>
	<div class="otters" aria-hidden="true">
		<div class="otter otter-large"><img src={largeOtter} alt="" /></div>
		<div class="otter otter-small"><img src={smallOtter} alt="" /></div>
	</div>
	<div class="ground" aria-hidden="true">
		<picture>
			<source media="(width < 48rem)" srcset={mobileHorizon} />
			<img class="horizon" src={horizon} alt="" />
		</picture>
	</div>
	<div class="decoration" aria-hidden="true">
		<div class="stars">
			<img class="star-white" src={whiteStar} alt="" />
			<img class="star-gold" src={goldStar} alt="" />
			<img class="star-blue" src={blueStar} alt="" />
		</div>
		<div class="sprites">
			<img class="sprite-blue" src={blueSprite} alt="" />
			<img class="sprite-gold" src={goldSprite} alt="" />
			<img class="sprite-crescent" src={crescent} alt="" />
		</div>
	</div>

	<h2 id="apply-heading">Reach for the stars,<br />Apply now!</h2>
	<div class="scene" bind:this={scene}>
		<div class="application-links" bind:this={applicationLinks} onfocusin={() => revealArtwork?.()}>
			{#each applications as application (application.kind)}
				{@const date = figmaEventDraft.applicationLabelDates[application.kind]}
				{#snippet applicationCopy()}
					<time datetime={date}>{formatDate(date)}</time>
					<span class="label">{application.label}</span>
				{/snippet}
				{#if application.url}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- These configured URLs are external, not SvelteKit routes. -->
					<a
						class="application-link {application.kind}"
						href={application.url}
						target="_blank"
						rel="noopener noreferrer"
					>
						{@render applicationCopy()}
						<span class="visually-hidden"> (opens in a new tab)</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{:else}
					<div class="application-link {application.kind}">
						{@render applicationCopy()}
					</div>
				{/if}
			{/each}
		</div>
		<picture aria-hidden="true">
			<source media="(width < 48rem)" srcset={mobileLeftBracket} />
			<img class="bracket bracket-left" src={leftBracket} alt="" />
		</picture>
		<picture aria-hidden="true">
			<source media="(width < 48rem)" srcset={mobileRightBracket} />
			<img class="bracket bracket-right" src={rightBracket} alt="" />
		</picture>
	</div>
</section>

<style>
	section {
		position: relative;
		isolation: isolate;
		padding-top: clamp(11rem, 14.3vw, 16rem);
		color: var(--color-white);
	}

	.ground,
	.otters,
	.decoration {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.otters {
		z-index: -2;
	}

	.otter {
		position: absolute;
		overflow: hidden;
	}

	.otter img {
		display: block;
		width: 100%;
		height: auto;
	}

	@media (prefers-reduced-motion: no-preference) {
		.otter img {
			--otter-peek-offset: 105%;
			transform: translateY(var(--otter-peek-offset));
		}
	}

	.otter-large {
		top: clamp(-10.625rem, -11.24vw, -5rem);
		right: 16%;
		width: 16.2%;
		max-width: 17rem;
	}

	.otter-small {
		top: 4.25rem;
		right: 10%;
		width: 7.95%;
		max-width: 8.25rem;
	}

	.ground {
		z-index: -1;
		overflow: hidden;
	}

	.ground::after {
		position: absolute;
		inset: var(--application-sky-depth, 28vw) 0 0;
		z-index: -1;
		background: var(--color-indigo);
		content: '';
	}

	.horizon {
		display: block;
		width: 102%;
		max-width: none;
		height: auto;
		margin-left: -1%;
	}

	h2 {
		position: relative;
		margin: 0;
		padding-inline: 1rem;
		font-family: var(--font-heading);
		font-size: clamp(2rem, 2.78vw, 3rem);
		font-weight: 700;
		line-height: 1.24;
		text-align: center;
	}

	.scene {
		position: relative;
		width: min(100%, 108rem);
		height: clamp(26rem, calc(29.17 * var(--scene-vw, 1vw)), 32rem);
		margin: clamp(5rem, 7.6vw, 8rem) auto 0;
	}

	.application-links {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(1.5rem, 6.8vw, 7rem);
	}

	.application-link {
		--accent: #ffca61;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.375rem clamp(0.5rem, 1.4vw, 2rem) 1rem;
		border-bottom: 0.5rem solid var(--accent);
		border-radius: 0.2rem;
		font-family: var(--font-heading);
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
	}

	.hacker {
		--accent: #44a3ff;
	}

	time {
		color: var(--accent);
		font-size: clamp(1.25rem, 2.38vw, 2.5rem);
	}

	.label {
		font-size: clamp(1.5rem, 2.78vw, 3rem);
		font-weight: 900;
	}

	a.application-link:is(:hover, :focus-visible) {
		background: #ffffff12;
	}

	.bracket {
		position: absolute;
		z-index: 1;
		top: 15%;
		width: 22.4%;
		height: auto;
		pointer-events: none;
	}

	.bracket-left {
		left: 5.36%;
	}

	.bracket-right {
		right: 5%;
	}

	.decoration img {
		position: absolute;
		height: auto;
	}

	.stars {
		position: absolute;
		top: calc(20% + clamp(1.25rem, 4vw, 4rem));
		left: 1.5%;
		width: 17.5%;
		aspect-ratio: 1;
	}

	.star-white {
		top: 25%;
		left: 24%;
		width: 49%;
	}

	.star-gold {
		top: 3%;
		left: 42%;
		width: 58%;
	}

	.star-blue {
		top: 25%;
		left: 0;
		width: 80%;
	}

	.sprites {
		position: absolute;
		top: 25%;
		right: 9%;
		width: 18%;
		aspect-ratio: 1;
	}

	.sprite-blue {
		top: 0;
		left: 0;
		width: 49%;
		rotate: 12deg;
	}

	.sprite-gold {
		top: 26%;
		left: 15%;
		width: 65%;
		rotate: -20deg;
	}

	.sprite-crescent {
		top: 0;
		right: 0;
		width: 43%;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (width >= 48rem) {
		.application-links {
			/* Center the row between the two staggered brackets. */
			inset-block: 16% auto;
			width: 100%;
			aspect-ratio: 100 / 21;
			gap: clamp(2rem, 7.7vw, 7.25rem);
		}

		.application-link {
			width: 19.2%;
			padding-inline: 0;
			padding-bottom: 0.5rem;
		}

		.bracket-left {
			top: 20%;
			left: 1.6%;
		}

		.bracket-right {
			top: 11%;
			right: 1.25%;
		}
	}

	@media (width < 48rem) {
		section {
			padding-top: clamp(4.75rem, 22.9vw, 6.5rem);
		}

		.horizon {
			width: 248%;
			margin-left: -74%;
		}

		h2 {
			font-size: 1.5rem;
		}

		.otter-large {
			top: calc(-1 * clamp(7.5rem, 35.6vw, 9.5rem));
			right: 19%;
			width: 28.3%;
			max-width: 9rem;
		}

		.otter-small {
			top: -2.125rem;
			right: 7.5%;
			width: 13.9%;
			max-width: 4.5rem;
		}

		.scene {
			height: 36rem;
			margin-top: 5.75rem;
		}

		.application-links {
			flex-direction: column;
			justify-content: flex-start;
			gap: 4.3125rem;
			padding-top: 8.5625rem;
		}

		.application-link {
			min-width: 7.5625rem;
			padding: 0 0.25rem 0.875rem;
			line-height: 1.25;
		}

		.hacker {
			min-width: 8rem;
		}

		time,
		.label {
			font-size: 1rem;
		}

		.bracket {
			top: 0;
			width: 47.5%;
			max-width: 12rem;
		}

		.bracket-left {
			left: 2%;
		}

		.bracket-right {
			top: 18.5rem;
			right: 5%;
		}

		.stars {
			top: 9.875rem;
			right: 9%;
			left: auto;
			width: 29%;
			max-width: 12rem;
		}

		.sprites {
			top: auto;
			right: auto;
			bottom: 4rem;
			left: 5%;
			width: 28%;
			max-width: 9rem;
		}
	}
</style>
